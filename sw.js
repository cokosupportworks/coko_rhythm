/* sw.js は scripts/make-release.mjs が作る。直接編集せず、scripts/sw-template.js を直す。 */
const RELEASE = {"id":"kokorhythm","version":"1.1.45","build":"1.1.45-8271d66cd37efaba","files":[{"path":"app.css","sha256":"7139d180002563c4caa13b853f59fb535fb6f4bc2287693870df1bbe3e1ec0b3"},{"path":"app.js","sha256":"12482e2105224242706cc0cb72530ca3531c3b7216d9939804a9ae0d71277ad1"},{"path":"apple-touch-icon.png","sha256":"c64bdfb37a4a52f81af77529685323838cfe11bb4958232435eae4b5cdd3b3a0"},{"path":"assets/01_new_record-kHh47doi.mp3","sha256":"1d4a7a61cf8b468ae8f356f6199571f601cd5563e771b8f6340d05f29d191b88"},{"path":"assets/02_star3-BHfIpXlz.mp3","sha256":"42d6ed99dfbc893e24b40a56a388c88af99426aea7b3554ebf5a3bf6d479d261"},{"path":"assets/03_star2-BWXsPRZK.mp3","sha256":"ed7f1ad0f39542509513959ddec8199be277304bdb1c3d5eb20399da1fbdd3b0"},{"path":"assets/04_star1-Clg0Bxhv.mp3","sha256":"ab2747bec3eea873301ac966a9bdd6b0b9c7b05600875a28dee14174a04f670c"},{"path":"assets/app-icon-64-C2MX2YfV.png","sha256":"534ae2f265ed7c67b353f1426fe4fbfb5bf9bc74e3a0c01ae44a04368edd30d0"},{"path":"assets/inst_agogo_high-CTB_fbi1.png","sha256":"5dcea159fd3a9b5f401c1437934d487b4295e5a739874c62fb07a990d9540b57"},{"path":"assets/inst_agogo_low-CUNq9xnx.png","sha256":"dfbdd7de56774a20206bbc5e5bb9a16f2f65cec4205d4498abe98be8674b1d09"},{"path":"assets/inst_bass_drum_kick-BPwX9bwc.png","sha256":"e654e5dd3b5dbab7e97fceca5c72b57577dbbbff23bc66241606098bd66fc2eb"},{"path":"assets/inst_bongo-vb7PidLW.png","sha256":"756b1bfab5908b7627e25e3525543051c4c7e12c0d98faf312da9c96c28b00af"},{"path":"assets/inst_cabasa-BTbG6XB5.png","sha256":"9e41010e44b038b081bc661844cf746fcb05a53ce04d1575d4f8abf771ec19c4"},{"path":"assets/inst_clap-B1CZSZWI.png","sha256":"1447c23a24cd8ab861a5084023cb540ce228131ddee28c353c008a281ee2024b"},{"path":"assets/inst_cowbell-2WH8ePk_.png","sha256":"40504d976139c7120a0fc0f861b26f6c02519e9989bf8ea917996e12989c79bf"},{"path":"assets/inst_cymbal_crash-7GaDK_CY.png","sha256":"ba0ce3fe91ac5633b36a6b8b01561f2b982e72b1f9a60bec7205668d6392ed33"},{"path":"assets/inst_cymbal_ride-CbpL1633.png","sha256":"10914134a23ae1d8891adeacd2863202254279d5e9f92505f3a2a8637715ce4a"},{"path":"assets/inst_epiano-CQO-feLO.png","sha256":"d3aa74f179a4d1898088985197ed33c77732110d28dbec34db2814b0ec797826"},{"path":"assets/inst_flute-CmAlgzsR.png","sha256":"3c2b8f95b8f1f60d3013756f8e078ae1613e090ad74be11616e3eb6552da4a87"},{"path":"assets/inst_grand_piano-jIm0y6U1.png","sha256":"b27143ac626f2507a34f23b6fa46694adeba3e9383dbffe380d048361d26daf6"},{"path":"assets/inst_harp-XEuiImkb.png","sha256":"0dfc7a0d8147f5a51e72b540c829320bff568f7781465dc8ccc93467372a0207"},{"path":"assets/inst_hihat_closed-BuvxjkpY.png","sha256":"52d9a8e7d885f4de1e3e11459d0d71ddea186fce071645338d22aa10ec860a39"},{"path":"assets/inst_hihat_open-up1Q3LZW.png","sha256":"1ce22c657387f8c26ff4d76970360f812ce1debe1a15a431dc212cdfafd6898a"},{"path":"assets/inst_koto-_4336oZk.png","sha256":"4c4da13e10338d88f63ce57999936465bce4743a86fdd8c0e945fcca30bed0c2"},{"path":"assets/inst_marimba-BEpQy-RL.png","sha256":"3149954e13292092075cd76e8de0b91dc952f14e71d42644ffa1ee52855edfe5"},{"path":"assets/inst_pipe_organ-LsB4EDqR.png","sha256":"d275c263df0ac5d26d0b2346e38755ae7d34688dfbe0ba3d485a96719d3573ab"},{"path":"assets/inst_rimshot-DMyesgjt.png","sha256":"58c98bb160bf2c3e8ed7785e0fad388fb6ae66d96ff000f27c6a61eb85a45edc"},{"path":"assets/inst_taiko_don-C5Qft0Mx.png","sha256":"67c0019a2c08cc154de10250ace9df4fc3cd53d2fd5fc423c1d8a9d9bb6c2d2f"},{"path":"assets/inst_taiko_ka-CDXUmnL0.png","sha256":"c46a5cb9650c1bbaf2bc317637decaf1a93ef466c9757021e105a2967b88f08e"},{"path":"assets/inst_timpani-DYBxI38-.png","sha256":"32ae6b9d5e8af23ef3fff9dca2bae516ec156dc650d9837239339da60c76579e"},{"path":"assets/inst_tom_floor-CknvHlyb.png","sha256":"daf5ae439291a6f5d64d08893e75d3f1be350267eb3306178459ce28782bceef"},{"path":"assets/inst_tom_high-Bnn7XJg_.png","sha256":"e0830e6c9e55f845a34be20e0cfd4e2fe0dd6866e49fd0e41a1396e886bdbfaa"},{"path":"assets/inst_tom_mid-BDrA3hPH.png","sha256":"763d3033f1169b81fb991f5956e7fda4096dd9811245a66b4ed5922cb543dcad"},{"path":"assets/inst_triangle_close-DFV2y_93.png","sha256":"4b1d2b6465ea2263da04626486ee866dfd4cab7518c06282c809920c78e068f9"},{"path":"assets/inst_tubular_bells-MxPW9OGn.png","sha256":"a81283e98540067ba3e4b634455a3251dfdabe52d23a1a3bfc573ba3ba02bd8c"},{"path":"assets/inst_vibraphone-klWadqN-.png","sha256":"f719e2c06ab445b488c4f6698c7d2b2c9f548e76e6f6d9972c4b2a6ef23cc07a"},{"path":"assets/inst_violin-aJzQvvCS.png","sha256":"7b40bae6c199e2f5bfdff6fc981ed882190db172a9631c62b5ffa13513c52008"},{"path":"assets/inst_woodblock_high-B4eqmVW-.png","sha256":"440f21ee6e6c6197dcd715742192d3f5a26dc64bc42d9da56e344386abba7626"},{"path":"assets/inst_woodblock_low-zqBVCxki.png","sha256":"6de6e448896f15a80aaf424356da38ecd68204616a01a79dbfac41895f8741d8"},{"path":"assets/kokorhythm-logo-5vex4nzP.png","sha256":"627636d068f6bafba43d8e4762f602cee8085d5d410d76709d8de03f10921da6"},{"path":"assets/preset_01-CKnnP5hB.png","sha256":"d164d10f9eb81e6b2c3f5ec17447a200582caff07b09bcf96c69004466b71b50"},{"path":"assets/preset_02-C4zf0KIE.png","sha256":"227120ca3d445359930276a1b5f207af4db33b68c1b7709aae1ccb46c0e53cf1"},{"path":"assets/preset_03-CuV6Jb2N.png","sha256":"2051129cdf6d230b028cf67db670bb3845ac08879426e3ee79e97d58dd4caa3b"},{"path":"assets/preset_04-C9XOLoOP.png","sha256":"89961b37f879bbb8c1390eba4cd40152b934fadd6ec0044694d6903a7580783d"},{"path":"assets/preset_05-CFhINddc.png","sha256":"945f314c52b0951483e96dcf3e65c0a8f8ebf4c124c1d7ce6e365e5ddb708a75"},{"path":"assets/preset_06-Dnj8VsV2.png","sha256":"785ff182a94fd7dad08c987a005145b49df1157e563d622e39bdad9691bbec2a"},{"path":"assets/preset_07-BRhq8-zv.png","sha256":"1ea02f0c8107d0d2c8152927fb0f38da0433ddb4d117e6a3727a397216f40e8b"},{"path":"assets/preset_08-BPjrGo5p.png","sha256":"5daaf53e5364c21abad0f4cc81595b3d8a132809062f17029547a26c30d4a7f3"},{"path":"assets/preset_09-n1HN85xy.png","sha256":"3c3093fad7f3dc09880012cdecba84ccfe6fecb9af7d6a1c2ca847c1e9f74ebe"},{"path":"assets/preset_11-BgsgzaP-.png","sha256":"5ab4dcf8b90f4484ba36c18980122aa9037de7b92a88fcfcf3bb738d94ce3ce4"},{"path":"assets/preset_12-BocOhhe0.png","sha256":"009603872eb6076bfc5d2dab4fd13f70f0655926641c714719bff0d23afdaf41"},{"path":"assets/preset_13-BnsiyY12.png","sha256":"a88aa54d2f710c1456927956a0299c8ef69ecfd4a04f32399da3d6d87b06b334"},{"path":"assets/preset_14-BMPyRkqK.png","sha256":"58edf4a0ed9ba45144efacebeb1f958898555e02e4714a92f0b278226b3871c3"},{"path":"assets/preset_16-3yzV5o24.png","sha256":"234462e141226fc82ab5a8968164303ecb4ee0e999c5db123a21924738d08f19"},{"path":"assets/preset_17-DvPSnbWJ.png","sha256":"58dbfabf4bfd1263c90cd8f6d99406f14587cd612cf59ad48e4ead9982070501"},{"path":"assets/preset_18-B_EIBNHF.png","sha256":"f2a60694adef740d92ba3c95b4bf2c572a92e6864588b07f0bd711809c564cfb"},{"path":"assets/preset_19-BI6a5bcJ.png","sha256":"a05dc648b0fc3b0d0ade74024f392a5e8c7f300df3f11fcefdd9b570c6f0704f"},{"path":"assets/preset_20-CpkcVvh_.png","sha256":"ea338b3ff4c701f69374d2967d8e2b8c41703a4e48b777835f86630bba3f0792"},{"path":"assets/preset_21-DEicxkf7.png","sha256":"07b34fe2f96bd3285b588087278d845bd8b9461cb18f9559e85268e1fb3dda4b"},{"path":"favicon-16x16.png","sha256":"6e12a5f0b8c033b6d4e1967cd828d3b4be338138a72b84487bad1fe6c7454ea2"},{"path":"favicon-32x32.png","sha256":"aa0d6aeb9f03174cba381258001ec2c593cc3c8c9e2a35db9c033d1fcdfb3446"},{"path":"favicon-64x64.png","sha256":"534ae2f265ed7c67b353f1426fe4fbfb5bf9bc74e3a0c01ae44a04368edd30d0"},{"path":"favicon.ico","sha256":"b28574c95e13f7151d5d61447f8a4175466b8ee0b1648f59ff35aa3bfacf0364"},{"path":"icon-192.png","sha256":"a3e7767f3e53466c5f987cfe90a882997f4ef1f27855c965fdcea21627a15ab8"},{"path":"icon-512.png","sha256":"a1308773a8ea9dfc178ee8f5c316f69a41023d025a958d1b2d39a972b12b046b"},{"path":"index.html","sha256":"b85af5001a43950086dff495ac1cbdcf54dffec0b49337133de3b7d1972535f1"},{"path":"manifest.webmanifest","sha256":"3cce98caa3f9184fd2cd590bc3e80a0ad48a24ef9812671b716185c111833b82"},{"path":"manual.html","sha256":"f96424a7bacaffa8e82effdae0dd1d965a3c8a23e39fab99030c94d4c09b3b8f"},{"path":"midi-manual.html","sha256":"e939efaed856526af89630fe98e83eb4ca5fc1c61d5cb9fb138f53386b0e0d6a"},{"path":"midi-worker.js","sha256":"1f27674cbd09bc1c0165934592f9bd215d79675cea5f43e3e5452d761bcc8b64"},{"path":"pitch-stretch-worklet.js","sha256":"438efe5eeb03212cd3bdc3fde5bed1213963dc1ef2fb1b03114b2dd8b592c138"},{"path":"quick-guide.html","sha256":"2033b9ea08ddc728f704b10e3cf3de11f7ec28280c8b2b51e72d8b55efc2f828"},{"path":"soundfonts/FluidR3Mono_GM.sf3","sha256":"cfcd66d89e8386823400eca64934b14fbea7bf48ba1f00d21189af1262794ec2"}]};
const BASE = self.registration.scope;
// 同じ github.io に置いた別アプリの保存分を消さないよう、id と公開先の場所で分ける。
const PREFIX = `${RELEASE.id}-${encodeURIComponent(new URL(BASE).pathname)}-`;
const CACHE = PREFIX + RELEASE.build;
// v1.1.41 までの自動更新版（Workbox）が、このアプリの公開先用に作った保存分。
const LEGACY_CACHE = `workbox-precache-v2-${BASE}`;
const ASSETS = new Map(RELEASE.files.map(file => [new URL(encodeURI(file.path), BASE).href, file]));

const report = async (done, total) => {
  const clients = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
  clients.forEach(client => client.postMessage({ type: 'CACHE_PROGRESS', done, total }));
};

// 1ファイルを取得し、一覧の SHA-256 と一致したものだけを保存する。
async function download(cache, url, file) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error(`Download failed: ${file.path}`);
    const bytes = await response.arrayBuffer();
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
    if (hash !== file.sha256) throw new Error(`Integrity mismatch: ${file.path}`);
    const type = response.headers.get('Content-Type');
    await cache.put(url, new Response(bytes, { headers: type ? { 'Content-Type': type } : {} }));
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const entries = [...ASSETS];
  let next = 0, done = 0, failed = false;
  const jobs = Array.from({ length: 4 }, async () => {
    while (!failed && next < entries.length) {
      const [url, file] = entries[next++];
      try { await download(cache, url, file); } catch (error) { failed = true; throw error; }
      done++;
      if (done % 5 === 0 || done === entries.length) await report(done, entries.length);
    }
  });
  // 全部の作業が止まってから、途中まで保存した分を消す。1つでも欠けたら新しい版は使わない。
  const failure = (await Promise.allSettled(jobs)).find(result => result.status === 'rejected');
  if (failure) {
    await caches.delete(CACHE);
    throw failure.reason;
  }
  // 反映は、利用者がボタンを押したときだけ。ただし v1.1.41 以前の画面には更新ボタンが
  // ないので、そこからの切り替えだけは、これまでどおり自動で行う（次に開いたとき新しい画面になる）。
  const names = await caches.keys();
  const firstOfThisKind = !names.some(name => name.startsWith(PREFIX) && name !== CACHE);
  if (self.registration.active && firstOfThisKind && names.includes(LEGACY_CACHE)) await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  // 直前の版を1つ残す。IndexedDB・localStorage には触れない。
  const names = (await caches.keys()).filter(name => name.startsWith(PREFIX) && name !== CACHE);
  await Promise.all(names.slice(0, -1).map(name => caches.delete(name)));
  await caches.delete(LEGACY_CACHE);
  await self.clients.claim();
})()));

self.addEventListener('message', event => {
  if (event.data?.type === 'APPLY_UPDATE') event.waitUntil(self.skipWaiting());
});

// iPhone・iPad の <audio>/<video> は部分取得（Range）に 206 で応えないと再生できない。
async function ranged(request, response) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  if (!match || (!match[1] && !match[2])) return response;
  const blob = await response.blob();
  const start = match[1] ? Number(match[1]) : Math.max(0, blob.size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), blob.size - 1) : blob.size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${blob.size}` } });
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${start}-${end}/${blob.size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!url.href.startsWith(BASE)) return;
  // 更新の確認は、必ず公開先へ取りに行く。
  if (url.href.split(/[?#]/)[0] === BASE + 'version.json' || url.pathname.endsWith('/sw.js')) return;
  url.search = '';
  url.hash = '';
  if (event.request.mode === 'navigate' && url.pathname.endsWith('/')) url.pathname += 'index.html';
  const file = ASSETS.get(url.href);
  if (!file) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let response = await cache.match(url.href);
    if (!response) {
      // 保存分が消えていたら取り直す。照合するので、別の版のファイルは混ざらない。
      try {
        await download(cache, url.href, file);
        response = await cache.match(url.href);
      } catch {}
    }
    if (!response) return new Response('保存データがありません。通信できる場所で開き直してください。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    return ranged(event.request, response);
  })());
});
