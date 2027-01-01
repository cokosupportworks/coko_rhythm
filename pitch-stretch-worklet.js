class PitchStretchProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.active = false;
    this.endedSent = false;
    this.state = null;
    this.port.onmessage = (ev) => {
      const msg = ev.data;
      if (!msg) return;
      if (msg.type === 'init') {
        this.initState(msg);
      } else if (msg.type === 'setRate' && this.state) {
        this.state.playbackRate = Math.max(0.25, Math.min(2.0, msg.playbackRate || 1.0));
        this.state.anchorPending = true;
      } else if (msg.type === 'data' && this.state) {
        this.state.chunks.set(msg.index, msg.channels);
      } else if (msg.type === 'stop') {
        this.active = false;
        this.state = null;
      }
    };
  }

  initState(msg) {
    if (!(msg.totalSamples > 0) || !(msg.numCh > 0) || !(msg.chunkSamples > 0)) {
      this.active = false;
      this.state = null;
      return;
    }
    const sr = msg.sampleRate || sampleRate || 48000;
    const N = sr < 32000 ? 1024 : 2048;
    const half = N >> 1;
    const hopS = N >> 2;
    const win = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
    }
    const bitRev = new Uint32Array(N);
    let bits = 0;
    while ((1 << bits) < N) bits++;
    for (let i = 0; i < N; i++) {
      let x = i, r = 0;
      for (let b = 0; b < bits; b++) {
        r = (r << 1) | (x & 1);
        x >>= 1;
      }
      bitRev[i] = r;
    }
    const twCos = new Float32Array(half);
    const twSin = new Float32Array(half);
    for (let k = 0; k < half; k++) {
      const ang = (-2 * Math.PI * k) / N;
      twCos[k] = Math.cos(ang);
      twSin[k] = Math.sin(ang);
    }
    const numCh = Math.min(2, msg.numCh);
    const outCap = N * 4;
    const mkArr = (len) => Array.from({ length: numCh }, () => new Float32Array(len));
    this.state = {
      N, half, hopS,
      window: win,
      bitRev,
      twiddleCos: twCos,
      twiddleSin: twSin,
      // Hann^2 with 75% overlap (hop = N/4) sums to 1.5
      olaNorm: 1 / 1.5,
      re: new Float32Array(N),
      im: new Float32Array(N),
      mag: new Float32Array(half + 1),
      peaks: new Int32Array(half + 1),
      prevRe: mkArr(half + 1),
      prevIm: mkArr(half + 1),
      synthRe: mkArr(half + 1),
      synthIm: mkArr(half + 1),
      prevMag: mkArr(half + 1),
      prevFluxAvg: new Float32Array(numCh),
      olaBuf: mkArr(N),
      outQueue: mkArr(outCap),
      outQueueRead: 0,
      outQueueLen: 0,
      outQueueCap: outCap,
      // 曲のデータは必要な分だけ順に受け取る（一度に全部送ると、始まりが遅れメモリも倍使う）
      chunks: new Map(),
      chunkSamples: msg.chunkSamples,
      requestedIndex: msg.sentIndex || 0,
      numCh,
      startSample: Math.max(0, msg.startSample || 0),
      readPos: 0,
      endSample: Math.min(msg.totalSamples, msg.endSample > 0 ? msg.endSample : msg.totalSamples),
      lastStartIdx: 0,
      started: false,
      anchorPending: false,
      playbackRate: Math.max(0.25, Math.min(2.0, msg.playbackRate || 1.0)),
      firstFrame: true,
      ended: false,
    };
    this.endedSent = false;
    this.active = true;
  }

  fft(re, im, inverse, st) {
    const N = st.N;
    const bitRev = st.bitRev;
    for (let i = 0; i < N; i++) {
      const j = bitRev[i];
      if (j > i) {
        let t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    const sign = inverse ? -1 : 1;
    const twCos = st.twiddleCos;
    const twSin = st.twiddleSin;
    for (let size = 2; size <= N; size <<= 1) {
      const halfSize = size >> 1;
      const step = N / size;
      for (let i = 0; i < N; i += size) {
        let twIdx = 0;
        for (let k = 0; k < halfSize; k++) {
          const wr = twCos[twIdx];
          const wi = sign * twSin[twIdx];
          const e = i + k;
          const o = e + halfSize;
          const tr = wr * re[o] - wi * im[o];
          const ti = wr * im[o] + wi * re[o];
          re[o] = re[e] - tr;
          im[o] = im[e] - ti;
          re[e] += tr;
          im[e] += ti;
          twIdx += step;
        }
      }
    }
    if (inverse) {
      const invN = 1 / N;
      for (let i = 0; i < N; i++) {
        re[i] *= invN;
        im[i] *= invN;
      }
    }
  }

  // 指定位置からNサンプル分のデータが届いているか。足りなくなる前に続きも頼む
  hasData(st) {
    const from = Math.floor(st.readPos);
    const last = Math.floor((st.endSample - 1) / st.chunkSamples);
    const lo = Math.max(0, Math.floor(from / st.chunkSamples));
    const hi = Math.min(last, Math.floor((from + st.N - 1) / st.chunkSamples));
    while (st.requestedIndex < Math.min(last, hi + 2)) {
      st.requestedIndex++;
      this.port.postMessage({ type: 'need', index: st.requestedIndex });
    }
    for (const key of st.chunks.keys()) {
      if (key < lo) st.chunks.delete(key);
    }
    for (let c = lo; c <= hi; c++) {
      if (!st.chunks.has(c)) return false;
    }
    return true;
  }

  readWindow(st, ch, startIdx) {
    const { N, re, im, window, chunkSamples, endSample } = st;
    im.fill(0);
    let index = -1;
    let data = null;
    for (let i = 0; i < N; i++) {
      const si = startIdx + i;
      if (si < 0 || si >= endSample) {
        re[i] = 0;
        continue;
      }
      const c = Math.floor(si / chunkSamples);
      if (c !== index) {
        index = c;
        const chunk = st.chunks.get(c);
        data = chunk ? chunk[ch] : null;
      }
      re[i] = data ? data[si - c * chunkSamples] * window[i] : 0;
    }
  }

  // 曲のどの位置が、いつ鳴るかを知らせる。画面と判定の時計はこれだけを基準に進む
  postAnchor(frame, samplePos, rate) {
    this.port.postMessage({
      type: 'anchor',
      time: frame / sampleRate,
      trackSec: samplePos / sampleRate,
      rate,
    });
  }

  synthesizeOneHop(st) {
    const { N, half, hopS, window, re, im, mag, peaks } = st;
    const hopA = hopS * st.playbackRate;
    const startIdx = Math.floor(st.readPos);
    const twoPi = 2 * Math.PI;
    // 読み出しは整数位置なので、前回から実際に進んだサンプル数で位相を計算する（音程の揺れを防ぐ）
    const hop = st.firstFrame ? hopS : Math.max(1, startIdx - st.lastStartIdx);
    const stretch = hopS / hop;

    for (let ch = 0; ch < st.numCh; ch++) {
      this.readWindow(st, ch, startIdx);
      this.fft(re, im, false, st);

      const prevRe = st.prevRe[ch];
      const prevIm = st.prevIm[ch];
      const synthRe = st.synthRe[ch];
      const synthIm = st.synthIm[ch];
      const prevM = st.prevMag[ch];
      let flux = 0;
      let total = 0;
      for (let k = 0; k <= half; k++) {
        const mg = Math.sqrt(re[k] * re[k] + im[k] * im[k]);
        mag[k] = mg;
        total += mg;
        const diffM = mg - prevM[k];
        if (diffM > 0) flux += diffM;
        prevM[k] = mg;
      }

      // トランジェント（ピアノ打鍵・打楽器アタック）検出
      const avgFlux = st.prevFluxAvg[ch];
      // 和音のうなり程度の変化を打鍵と取り違えないよう、全体の大きさに対する増え方も見る
      const isTransient =
        !st.firstFrame &&
        avgFlux > 0.001 &&
        flux > avgFlux * 2.8 &&
        flux > 2.0 &&
        flux > total * 0.15;
      st.prevFluxAvg[ch] = avgFlux * 0.85 + flux * 0.15;

      // Identity Phase Locking: ピーク検出 -> ピークの真の周波数で位相進行 -> 近傍ビンを同じだけ回す
      let peakCount = 0;
      if (!st.firstFrame && !isTransient) {
        for (let k = 1; k < half; k++) {
          if (mag[k] > mag[k - 1] && mag[k] >= mag[k + 1] && mag[k] > 1e-6) {
            peaks[peakCount++] = k;
          }
        }
      }
      let pi = -1;
      let cr = 1;
      let ci = 0;
      for (let k = 0; k <= half; k++) {
        const r = re[k];
        const m = im[k];
        if (peakCount > 0 && k > 0 && k < half) {
          let moved = pi < 0;
          if (moved) pi = 0;
          while (pi + 1 < peakCount && Math.abs(peaks[pi + 1] - k) <= Math.abs(peaks[pi] - k)) {
            pi++;
            moved = true;
          }
          if (moved) {
            const p = peaks[pi];
            // p < k のビンはすでに今回の値へ書き換わっているが、ピークは必ず k 以上にある
            const ph = Math.atan2(im[p], re[p]);
            const expA = (twoPi * p * hop) / N;
            let dp = ph - Math.atan2(prevIm[p], prevRe[p]) - expA;
            dp -= twoPi * Math.round(dp / twoPi);
            const rot = Math.atan2(synthIm[p], synthRe[p]) + (expA + dp) * stretch - ph;
            cr = Math.cos(rot);
            ci = Math.sin(rot);
          }
        } else {
          cr = 1;
          ci = 0;
        }
        prevRe[k] = r;
        prevIm[k] = m;
        const or = r * cr - m * ci;
        const oi = r * ci + m * cr;
        synthRe[k] = or;
        synthIm[k] = oi;
        re[k] = or;
        im[k] = oi;
      }
      // 逆FFT用スペクトル復元（共役対称）
      for (let k = 1; k < half; k++) {
        re[N - k] = re[k];
        im[N - k] = -im[k];
      }
      im[0] = 0;
      im[half] = 0;

      this.fft(re, im, true, st);

      const ola = st.olaBuf[ch];
      const norm = st.olaNorm;
      for (let i = 0; i < N; i++) {
        ola[i] += re[i] * window[i] * norm;
      }

      // 先頭 hopS サンプルを出力リングへ移送
      const q = st.outQueue[ch];
      const cap = st.outQueueCap;
      let writeIdx = (st.outQueueRead + st.outQueueLen) % cap;
      for (let i = 0; i < hopS; i++) {
        q[writeIdx] = ola[i];
        writeIdx++;
        if (writeIdx === cap) writeIdx = 0;
      }
      // 残りシフト
      ola.copyWithin(0, hopS);
      ola.fill(0, N - hopS);
    }

    st.outQueueLen += hopS;
    st.firstFrame = false;
    st.lastStartIdx = startIdx;
    st.readPos += hopA;
    if (st.readPos >= st.endSample) {
      st.ended = true;
    }
  }

  process(_inputs, outputs) {
    const out = outputs[0];
    if (!out || !out.length) return true;
    const outL = out[0];
    const outR = out[1] || null;
    const frames = outL.length;

    if (!this.active || !this.state) {
      outL.fill(0);
      if (outR) outR.fill(0);
      return true;
    }

    const st = this.state;
    const center = st.N / 2;
    if (!st.started) {
      // 出力の先頭がちょうど startSample になるよう位置を決め、重ね合わせがそろうまでの3回分は捨てる
      const rate = st.playbackRate;
      st.readPos = st.startSample - center * (1 - rate) - 3 * st.hopS * rate;
      if (this.hasData(st)) {
        for (let i = 0; i < 3; i++) this.synthesizeOneHop(st);
        st.outQueueRead = (st.outQueueRead + st.outQueueLen) % st.outQueueCap;
        st.outQueueLen = 0;
        st.ended = false;
        st.started = true;
        st.anchorPending = false;
        this.postAnchor(currentFrame, st.startSample, rate);
      }
    }
    while (st.started && st.outQueueLen < frames && !st.ended) {
      if (!this.hasData(st)) {
        // データ待ちで音が空いたら、再開した位置から時計を合わせ直す
        st.anchorPending = true;
        break;
      }
      if (st.anchorPending) {
        st.anchorPending = false;
        this.postAnchor(
          currentFrame + st.outQueueLen + center,
          st.readPos + center,
          st.playbackRate
        );
      }
      this.synthesizeOneHop(st);
    }

    const cap = st.outQueueCap;
    const avail = Math.min(frames, st.outQueueLen);
    const q0 = st.outQueue[0];
    const q1 = st.numCh > 1 ? st.outQueue[1] : q0;
    let r = st.outQueueRead;
    for (let i = 0; i < avail; i++) {
      outL[i] = q0[r];
      if (outR) outR[i] = q1[r];
      r++;
      if (r === cap) r = 0;
    }
    for (let i = avail; i < frames; i++) {
      outL[i] = 0;
      if (outR) outR[i] = 0;
    }
    st.outQueueRead = r;
    st.outQueueLen -= avail;

    if (st.ended && st.outQueueLen <= 0 && !this.endedSent) {
      this.endedSent = true;
      this.active = false;
      this.port.postMessage({ type: 'ended' });
    }
    return true;
  }
}

registerProcessor('kokorhythm-pitch-stretch', PitchStretchProcessor);

