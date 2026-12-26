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
      } else if (msg.type === 'stop') {
        this.active = false;
        this.state = null;
      }
    };
  }

  initState(msg) {
    const channels = msg.channels || [];
    if (!channels.length || !channels[0] || !channels[0].length) {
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
    const expectedAdv = new Float32Array(half + 1);
    for (let k = 0; k <= half; k++) {
      expectedAdv[k] = (2 * Math.PI * k * hopS) / N;
    }
    const numCh = Math.min(2, channels.length);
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
      expectedAdv,
      re: new Float32Array(N),
      im: new Float32Array(N),
      mag: new Float32Array(half + 1),
      phase: new Float32Array(half + 1),
      outPhase: new Float32Array(half + 1),
      peaks: new Int32Array(half + 1),
      prevPhase: mkArr(half + 1),
      synthPhase: mkArr(half + 1),
      prevMag: mkArr(half + 1),
      prevFluxAvg: new Float32Array(numCh),
      olaBuf: mkArr(N),
      outQueue: mkArr(outCap),
      outQueueRead: 0,
      outQueueLen: 0,
      outQueueCap: outCap,
      channels,
      numCh,
      readPos: Math.max(0, msg.startSample || 0),
      endSample: Math.min(channels[0].length, msg.endSample > 0 ? msg.endSample : channels[0].length),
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

  synthesizeOneHop(st) {
    const { N, half, hopS, window, re, im, mag, phase, outPhase, peaks, expectedAdv } = st;
    const hopA = hopS * st.playbackRate;
    const startIdx = Math.floor(st.readPos);
    const twoPi = 2 * Math.PI;
    const invRate = 1 / Math.max(0.25, st.playbackRate);

    for (let ch = 0; ch < st.numCh; ch++) {
      const src = st.channels[ch];
      const srcLen = src.length;
      for (let i = 0; i < N; i++) {
        const si = startIdx + i;
        re[i] = si >= 0 && si < srcLen && si < st.endSample ? src[si] * window[i] : 0;
        im[i] = 0;
      }
      this.fft(re, im, false, st);

      const prevP = st.prevPhase[ch];
      const synthP = st.synthPhase[ch];
      const prevM = st.prevMag[ch];
      let flux = 0;
      for (let k = 0; k <= half; k++) {
        const r = re[k];
        const m = im[k];
        const mg = Math.hypot(r, m);
        mag[k] = mg;
        phase[k] = Math.atan2(m, r);
        const diffM = mg - prevM[k];
        if (diffM > 0) flux += diffM;
        prevM[k] = mg;
      }

      // トランジェント（ピアノ打鍵・打楽器アタック）検出
      const avgFlux = st.prevFluxAvg[ch];
      const isTransient = !st.firstFrame && avgFlux > 0.001 && flux > avgFlux * 2.8 && flux > 2.0;
      st.prevFluxAvg[ch] = avgFlux * 0.85 + flux * 0.15;

      if (st.firstFrame || isTransient) {
        for (let k = 0; k <= half; k++) {
          synthP[k] = phase[k];
          outPhase[k] = phase[k];
          prevP[k] = phase[k];
        }
      } else {
        // Identity Phase Locking: ピーク検出 -> ピークの真の周波数で位相進行 -> 近傍ビンをピークに追従
        let peakCount = 0;
        for (let k = 1; k < half; k++) {
          if (mag[k] > mag[k - 1] && mag[k] >= mag[k + 1] && mag[k] > 1e-6) {
            peaks[peakCount++] = k;
          }
        }
        if (peakCount === 0) {
          for (let k = 0; k <= half; k++) {
            const expA = expectedAdv[k] * st.playbackRate;
            let dp = phase[k] - prevP[k] - expA;
            dp -= twoPi * Math.round(dp / twoPi);
            const omega = (expA + dp) * invRate;
            synthP[k] += omega;
            outPhase[k] = synthP[k];
            prevP[k] = phase[k];
          }
        } else {
          // 各ピークの合成位相を更新
          for (let i = 0; i < peakCount; i++) {
            const p = peaks[i];
            const expA = expectedAdv[p] * st.playbackRate;
            let dp = phase[p] - prevP[p] - expA;
            dp -= twoPi * Math.round(dp / twoPi);
            const omega = (expA + dp) * invRate;
            synthP[p] += omega;
          }
          // 近傍ビンへ位相回転量をロック
          let pi = 0;
          for (let k = 0; k <= half; k++) {
            while (pi + 1 < peakCount && Math.abs(peaks[pi + 1] - k) <= Math.abs(peaks[pi] - k)) {
              pi++;
            }
            const p = peaks[pi];
            const rot = synthP[p] - phase[p];
            outPhase[k] = phase[k] + rot;
            prevP[k] = phase[k];
          }
          // DC / Nyquist はゼロ虚部
          outPhase[0] = phase[0];
          outPhase[half] = phase[half];
        }
      }

      // 逆FFT用スペクトル復元（共役対称）
      for (let k = 0; k <= half; k++) {
        const mg = mag[k];
        const op = outPhase[k];
        const r = mg * Math.cos(op);
        const imv = mg * Math.sin(op);
        re[k] = r;
        im[k] = imv;
        if (k > 0 && k < half) {
          re[N - k] = r;
          im[N - k] = -imv;
        }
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
    while (st.outQueueLen < frames && !st.ended) {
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

