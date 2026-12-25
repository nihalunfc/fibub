// Video file size maths. Plain TypeScript, no DOM. Sizes are decimal (1 MB = 1,000,000 bytes), as file sizes and upload limits usually are.
export const MB = 1e6, GB = 1e9;

/** File size in bytes from video + audio bitrate (kilobits per second), length in seconds and container overhead (a fraction, 0.02 = 2 %). */
export const sizeBytes = (videoKbps: number, audioKbps: number, seconds: number, overhead = 0) => ((videoKbps + audioKbps) * 1000 * seconds / 8) * (1 + overhead);

/** Video bitrate (kbps) that makes a file exactly `bytes` long for `seconds`, after audio and overhead. Negative means the audio alone is too big. */
export const videoKbpsFor = (bytes: number, audioKbps: number, seconds: number, overhead = 0) => (bytes / (1 + overhead)) * 8 / seconds / 1000 - audioKbps;

/** Seconds of video at these bitrates that fit in `bytes`. */
export const secondsFor = (bytes: number, videoKbps: number, audioKbps: number, overhead = 0) => (bytes / (1 + overhead)) * 8 / ((videoKbps + audioKbps) * 1000);

export const toSeconds = (h: number, m: number, s: number) => h * 3600 + m * 60 + s;

export function fmtBytes(b: number) {
  const a = Math.abs(b);
  if (a >= GB) return `${+(b / GB).toPrecision(4)} GB`;
  if (a >= MB) return `${+(b / MB).toPrecision(4)} MB`;
  return `${+(b / 1000).toPrecision(4)} KB`;
}

export function fmtTime(sec: number) {
  const s = Math.round(sec), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return (h ? `${h} h ` : '') + (h || m ? `${m} min ` : '') + `${r} s`;
}
