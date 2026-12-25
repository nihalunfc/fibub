// One microphone for all the speaking figures on a page. Recordings are kept in memory in this tab only: nothing is
// saved or sent. The microphone turns itself off 20 seconds after the last recording, and when you leave the page.
let stream = null, idle = 0;
const off = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };
if (typeof window !== 'undefined') window.addEventListener('pagehide', off);
export const canRecord = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

/** Start recording. Resolves to { stop() → Promise<object URL of the recording> }. Throws if the microphone is refused. */
export async function record() {
  clearTimeout(idle);
  if (!stream || stream.getTracks().some((t) => t.readyState === 'ended')) stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const chunks = [], rec = new MediaRecorder(stream);
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const ended = new Promise((res) => { rec.onstop = () => res(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }))); });
  rec.start();
  return { stop() { if (rec.state !== 'inactive') rec.stop(); clearTimeout(idle); idle = setTimeout(off, 20000); return ended; } };
}
export const REFUSED = 'The microphone is off or was not allowed. You can still listen and say each line aloud. To record, allow the microphone for this page in your browser settings.';
