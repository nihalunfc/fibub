// #T2331 Prompter recorder (headless Chromium has no camera, so the test swaps in a canvas + tone stream)
export const path = '/everyday/teleprompter-recorder/';
const fakeCam = () => {
  navigator.mediaDevices.getUserMedia = async () => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d'); let n = 0;
    setInterval(() => { g.fillStyle = '#246'; g.fillRect(0, 0, 640, 360); g.fillStyle = '#fff'; g.font = '40px sans-serif'; g.fillText('frame ' + n++, 200, 190); }, 40);
    const s = c.captureStream(25), ac = new AudioContext(), o = ac.createOscillator(), d = ac.createMediaStreamDestination(); o.frequency.value = 440; o.connect(d); o.start();
    d.stream.getAudioTracks().forEach((t) => s.addTrack(t)); return s;
  };
};
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/teleprompter-recorder/`); await page.waitForTimeout(500);
  const R = '.tpr ';
  await page.evaluate(fakeCam);
  await page.click(R + '.rec-start');
  await page.waitForSelector(R + '.rec-controls:not([hidden])', { timeout: 10000 });
  check((await page.textContent(R + '.rec-pt-in')).includes('Hi, I am recording this with fibub'), 'prompter-recorder: script shows over the preview');
  const box = await page.locator(R + '.rec-pt').boundingBox(), view = await page.locator(R + '.rec-view').boundingBox();
  check(Math.abs(box.y - view.y) < 2 && box.height < view.height * 0.5, 'prompter-recorder: script sits at the top, less than half the picture');
  await page.fill(R + '.rec-script', 'One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen');
  check((await page.textContent(R + '.rec-pt-in')).startsWith('One two three'), 'prompter-recorder: typing updates the script');
  await page.fill(R + '.rec-wpm', '200'); await page.dispatchEvent(R + '.rec-wpm', 'input');
  check((await page.textContent(R + '.rec-wv')) === '200 words a minute', 'prompter-recorder: speed label');
  await page.selectOption(R + '.rec-count', '3');
  await page.click(R + '.rec-rec');
  const before = await page.getAttribute(R + '.rec-pt-in', 'style');
  await page.waitForSelector(R + '.rec-live:not([hidden])', { timeout: 8000 });
  await page.waitForTimeout(1200);
  const after = await page.getAttribute(R + '.rec-pt-in', 'style');
  check(before !== after, 'prompter-recorder: script starts moving once recording starts (after the countdown)');
  await page.waitForTimeout(500);
  await page.click(R + '.rec-stop');
  await page.waitForSelector(R + '.rec-out:not([hidden])', { timeout: 10000 });
  check(/^fibub-recording\.(mp4|webm)$/.test(await page.getAttribute(R + '.rec-dl', 'download')), 'prompter-recorder: recording saved');
  check(!(await page.textContent(R)).includes('NaN'), 'prompter-recorder: no NaN');
};
