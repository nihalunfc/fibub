// #T2330 Webcam recorder (headless Chromium has no camera, so the test swaps in a canvas + tone stream)
export const path = '/everyday/webcam-recorder/';
const fakeCam = () => {
  navigator.mediaDevices.getUserMedia = async () => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d'); let n = 0;
    setInterval(() => { g.fillStyle = '#246'; g.fillRect(0, 0, 640, 360); g.fillStyle = '#fff'; g.font = '40px sans-serif'; g.fillText('frame ' + n++, 200, 190); }, 40);
    const s = c.captureStream(25), ac = new AudioContext(), o = ac.createOscillator(), d = ac.createMediaStreamDestination(); o.frequency.value = 440; o.connect(d); o.start();
    d.stream.getAudioTracks().forEach((t) => s.addTrack(t)); return s;
  };
};
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/webcam-recorder/`); await page.waitForTimeout(500);
  const R = '.wcr ';
  check(await page.locator(R + '.rec-controls').isHidden(), 'webcam-recorder: controls wait for the camera');
  check((await page.textContent(R + '.rec-status')).includes('permission'), 'webcam-recorder: says the browser will ask for permission');
  await page.evaluate(fakeCam);
  await page.click(R + '.rec-start');
  await page.waitForSelector(R + '.rec-controls:not([hidden])', { timeout: 10000 });
  check((await page.textContent(R + '.rec-status')).startsWith('Camera ready'), 'webcam-recorder: camera ready');
  check((await page.locator(R + '.rec-video').getAttribute('style')).includes('scaleX(-1)'), 'webcam-recorder: preview is mirrored by default');
  await page.uncheck(R + '.rec-mirror');
  check(!((await page.locator(R + '.rec-video').getAttribute('style')) || '').includes('scaleX'), 'webcam-recorder: mirror off removes the flip');
  await page.check(R + '.rec-showgrid');
  check(await page.locator(R + '.rec-grid').isVisible(), 'webcam-recorder: grid shows');
  await page.waitForTimeout(600);
  const db = await page.getAttribute(R + '.rec-meter-bar', 'data-db');
  check(db !== null && +db > -60, `webcam-recorder: mic meter moves (${db} dB)`);
  await page.selectOption(R + '.rec-count', '3'); // countdown shows 3 then records
  await page.click(R + '.rec-rec');
  await page.waitForSelector(R + '.rec-cd:not([hidden])', { timeout: 3000 });
  check((await page.textContent(R + '.rec-cd')) === '3', 'webcam-recorder: countdown starts at 3');
  await page.waitForSelector(R + '.rec-live:not([hidden])', { timeout: 8000 });
  await page.waitForTimeout(2200);
  await page.click(R + '.rec-stop');
  await page.waitForSelector(R + '.rec-out:not([hidden])', { timeout: 10000 });
  const name = await page.getAttribute(R + '.rec-dl', 'download');
  check(/^fibub-recording\.(mp4|webm)$/.test(name), `webcam-recorder: saves ${name}`);
  check(/^0\d:0[1-9]/.test(await page.textContent(R + '.rec-res-info')) || (await page.textContent(R + '.rec-res-info')).includes('long'), 'webcam-recorder: shows length and size');
  const [d] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), page.click(R + '.rec-dl')]);
  const s = await d.createReadStream(); let n = 0; for await (const c of s) n += c.length;
  check(n > 5000, `webcam-recorder: downloaded file has ${n} bytes`);
  await page.click(R + '.rec-off');
  check(await page.locator(R + '.rec-start').isVisible(), 'webcam-recorder: camera can be turned off');
};
