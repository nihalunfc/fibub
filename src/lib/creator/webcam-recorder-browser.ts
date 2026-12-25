// Page side of Webcam recorder (#T2330) and Prompter recorder (#T2331): camera and mic, countdown, meter, recording.
// The recording is made and kept by this browser on this device. Nothing is uploaded.
import { RESOLUTIONS, constraintSize, pickMime, level, clock, scrollSpeed } from './webcam-recorder.ts';

export function initRecorder(root: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const q = <T extends HTMLElement>(s: string) => root.querySelector(s) as T | null;
  const video = $<HTMLVideoElement>('.rec-video'), err = $('.rec-err'), status = $('.rec-status'), cd = $('.rec-cd');
  const camSel = $<HTMLSelectElement>('.rec-cam'), micSel = $<HTMLSelectElement>('.rec-mic'), resSel = $<HTMLSelectElement>('.rec-res'), countSel = $<HTMLSelectElement>('.rec-count');
  const mirror = $<HTMLInputElement>('.rec-mirror'), mirrorSaved = $<HTMLInputElement>('.rec-mirror-saved'), grid = $<HTMLInputElement>('.rec-showgrid');
  const startB = $<HTMLButtonElement>('.rec-start'), recB = $<HTMLButtonElement>('.rec-rec'), stopB = $<HTMLButtonElement>('.rec-stop'), offB = $<HTMLButtonElement>('.rec-off');
  const timer = $('.rec-timer'), bar = $('.rec-meter-bar'), out = $('.rec-out'), result = $<HTMLVideoElement>('.rec-result'), dl = $<HTMLAnchorElement>('.rec-dl'), res = $('.rec-res-info');
  const pt = q('.rec-pt'), ptIn = q('.rec-pt-in'), script = q<HTMLTextAreaElement>('.rec-script'), wpm = q<HTMLInputElement>('.rec-wpm'), font = q<HTMLInputElement>('.rec-font');
  let stream: MediaStream | null = null, rec: MediaRecorder | null = null, chunks: Blob[] = [], url = '', t0 = 0, tick = 0, raf = 0, ac: AudioContext | null = null, meterRaf = 0, cancelCd = false, drawStop: (() => void) | null = null;
  let scrollY = 0, scrolling = false, lastT = 0, ptRaf = 0;
  const mime = typeof MediaRecorder !== 'undefined' ? pickMime((t) => MediaRecorder.isTypeSupported(t)) : null;
  const fail = (m: string) => { err.textContent = m; err.hidden = false; };

  if (!navigator.mediaDevices?.getUserMedia || !mime) { $('.rec-none').hidden = false; startB.disabled = true; }

  const fillDevices = async () => {
    const list = await navigator.mediaDevices.enumerateDevices();
    const fill = (sel: HTMLSelectElement, kind: string, word: string) => {
      const keep = sel.value; sel.replaceChildren(new Option(`Default ${word}`, ''));
      list.filter((d) => d.kind === kind).forEach((d, i) => sel.append(new Option(d.label || `${word} ${i + 1}`, d.deviceId)));
      sel.value = [...sel.options].some((o) => o.value === keep) ? keep : '';
    };
    fill(camSel, 'videoinput', 'camera'); fill(micSel, 'audioinput', 'microphone');
  };
  const portrait = () => matchMedia('(orientation: portrait)').matches && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const open = async () => {
    err.hidden = true; stopStream();
    const r = RESOLUTIONS.find((x) => x.id === resSel.value) ?? RESOLUTIONS[0];
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { ...constraintSize(r, portrait()), ...(camSel.value ? { deviceId: { exact: camSel.value } } : { facingMode: 'user' }) },
        audio: { echoCancellation: true, noiseSuppression: true, ...(micSel.value ? { deviceId: { exact: micSel.value } } : {}) },
      });
    } catch (e) {
      const n = (e as DOMException).name;
      fail(n === 'NotAllowedError' ? 'The camera or microphone was blocked. Allow them in your browser\'s address bar, then try again.' : n === 'NotFoundError' ? 'No camera or microphone was found.' : n === 'NotReadableError' ? 'The camera is being used by another app. Close it and try again.' : 'The camera could not be started.');
      return;
    }
    video.srcObject = stream; video.muted = true; await video.play().catch(() => {});
    $('.rec-stage').hidden = false; $('.rec-controls').hidden = false; startB.hidden = true;
    const s = stream.getVideoTracks()[0]?.getSettings(); status.textContent = s?.width ? `Camera ready: ${s.width} × ${s.height}.` : 'Camera ready.';
    meter(); fillDevices().catch(() => {}); applyMirror();
  };
  const stopStream = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; cancelAnimationFrame(meterRaf); ac?.close().catch(() => {}); ac = null; bar.style.width = '0%'; };
  const meter = () => {
    if (!stream || !stream.getAudioTracks().length) return;
    ac = new AudioContext(); const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(new MediaStream(stream.getAudioTracks())).connect(an);
    const buf = new Float32Array(an.fftSize);
    const loop = () => { an.getFloatTimeDomainData(buf); const l = level(buf); bar.style.width = Math.round(l.frac * 100) + '%'; bar.dataset.db = l.db.toFixed(0); meterRaf = requestAnimationFrame(loop); };
    loop();
  };
  const applyMirror = () => { video.style.transform = mirror.checked ? 'scaleX(-1)' : ''; $('.rec-grid').hidden = !grid.checked; };

  // recording
  const recordStream = (): MediaStream => {
    if (!mirrorSaved.checked || !stream) return stream!;
    // Draw the picture flipped onto a canvas and record that, with the microphone's sound.
    const c = document.createElement('canvas'), s = stream.getVideoTracks()[0].getSettings(); c.width = s.width || video.videoWidth || 1280; c.height = s.height || video.videoHeight || 720;
    const g = c.getContext('2d')!; let on = true;
    const paint = () => { if (!on) return; g.save(); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(video, 0, 0, c.width, c.height); g.restore(); raf = requestAnimationFrame(paint); };
    paint(); drawStop = () => { on = false; cancelAnimationFrame(raf); };
    const out = c.captureStream(30); stream.getAudioTracks().forEach((t) => out.addTrack(t)); return out;
  };
  const begin = () => {
    chunks = []; const s = recordStream();
    rec = new MediaRecorder(s, { mimeType: mime!.mime, videoBitsPerSecond: resSel.value === '2160' ? 20e6 : resSel.value === '1080' ? 8e6 : 4e6 });
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = finish; rec.start(1000); t0 = performance.now();
    timer.hidden = false; stopB.hidden = false; recB.hidden = true; $('.rec-live').hidden = false;
    tick = window.setInterval(() => (timer.textContent = clock(performance.now() - t0)), 250); timer.textContent = '00:00';
    status.textContent = 'Recording…';
  };
  const finish = () => {
    clearInterval(tick); drawStop?.(); drawStop = null; $('.rec-live').hidden = true; timer.hidden = true; stopB.hidden = true; recB.hidden = false; stopScroll();
    const blob = new Blob(chunks, { type: mime!.mime.split(';')[0] });
    if (!blob.size) { fail('Nothing was recorded. Try again.'); return; }
    if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
    result.src = url; dl.href = url; dl.download = `fibub-recording.${mime!.ext}`; dl.textContent = `Download the recording (${mime!.ext.toUpperCase()})`;
    res.textContent = `${clock(performance.now() - t0)} long, ${blob.size >= 1e6 ? (blob.size / 1e6).toFixed(1) + ' MB' : Math.round(blob.size / 1e3) + ' KB'}, saved as ${mime!.ext.toUpperCase()}${mime!.ext === 'webm' ? ' (this browser cannot make MP4; WebM plays in Chrome, Firefox and most editors)' : ''}.`;
    out.hidden = false; status.textContent = 'Done. Watch it, then download.'; out.scrollIntoView({ block: 'nearest' });
  };
  const countdown = async (n: number) => {
    cancelCd = false;
    for (let i = n; i > 0; i--) { if (cancelCd) { cd.hidden = true; return false; } cd.textContent = String(i); cd.hidden = false; await new Promise((r) => setTimeout(r, 1000)); }
    cd.hidden = true; return !cancelCd;
  };
  recB.addEventListener('click', async () => {
    if (!stream) return; err.hidden = true; out.hidden = true; recB.disabled = true;
    const n = +countSel.value; $('.rec-cancel').hidden = n === 0;
    if (pt) { setupPrompter(); }
    if (n) { status.textContent = 'Get ready…'; $('.rec-cancel').hidden = false; if (!(await countdown(n))) { recB.disabled = false; $('.rec-cancel').hidden = true; status.textContent = 'Cancelled.'; return; } $('.rec-cancel').hidden = true; }
    recB.disabled = false; begin(); if (pt) startScroll();
  });
  $('.rec-cancel').addEventListener('click', () => { cancelCd = true; });
  stopB.addEventListener('click', () => { if (rec && rec.state !== 'inactive') rec.stop(); });
  $('.rec-again').addEventListener('click', () => { out.hidden = true; result.removeAttribute('src'); status.textContent = 'Ready.'; });
  offB.addEventListener('click', () => { if (rec && rec.state === 'recording') rec.stop(); stopStream(); video.srcObject = null; $('.rec-stage').hidden = true; $('.rec-controls').hidden = true; startB.hidden = false; status.textContent = 'Camera off.'; });
  startB.addEventListener('click', open);
  for (const s of [camSel, micSel, resSel]) s.addEventListener('change', () => { if (stream && (!rec || rec.state === 'inactive')) open(); });
  mirror.addEventListener('change', applyMirror); grid.addEventListener('change', applyMirror);

  // prompter (only on the Prompter recorder)
  const fontPx = () => +(font?.value || 32);
  const setupPrompter = () => { if (!pt || !ptIn || !script) return; ptIn.style.fontSize = fontPx() + 'px'; ptIn.textContent = script.value.trim() || 'Type or paste your script in the box below the camera.'; scrollY = 0; ptIn.style.transform = `translateY(${pt.clientHeight * 0.4}px)`; };
  const startScroll = () => { scrolling = true; lastT = performance.now(); const step = (now: number) => {
      if (!scrolling || !pt || !ptIn) return;
      const dt = (now - lastT) / 1000; lastT = now;
      scrollY += scrollSpeed(+(wpm?.value || 150), fontPx(), pt.clientWidth - 24) * dt;
      ptIn.style.transform = `translateY(${pt.clientHeight * 0.4 - scrollY}px)`;
      if (scrollY > ptIn.scrollHeight + pt.clientHeight * 0.4) { scrolling = false; return; }
      ptRaf = requestAnimationFrame(step);
    }; ptRaf = requestAnimationFrame(step); };
  const stopScroll = () => { scrolling = false; cancelAnimationFrame(ptRaf); };
  pt?.addEventListener('click', () => { if (scrolling) stopScroll(); else if (rec?.state === 'recording') startScroll(); });
  script?.addEventListener('input', () => { if (!scrolling) setupPrompter(); });
  font?.addEventListener('input', () => { setupPrompter(); $('.rec-fv').textContent = font.value + ' px'; });
  wpm?.addEventListener('input', () => { $('.rec-wv').textContent = wpm.value + ' words a minute'; });
  if (pt) { setupPrompter(); $('.rec-fv').textContent = fontPx() + ' px'; $('.rec-wv').textContent = (wpm?.value || 150) + ' words a minute'; }
  window.addEventListener('pagehide', () => { stopStream(); });
}
