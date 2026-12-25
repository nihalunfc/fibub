// A small made-up picture (sky, sun, hills, a skin-tone circle, text-like bars) so people can try a tool without a photo of their own.
export function sampleScene(w = 960, h = 640): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d')!;
  const sky = x.createLinearGradient(0, 0, 0, h * 0.7); sky.addColorStop(0, '#3a74c9'); sky.addColorStop(0.7, '#f3c98b'); sky.addColorStop(1, '#f08a5d');
  x.fillStyle = sky; x.fillRect(0, 0, w, h);
  x.fillStyle = '#fff4c2'; x.beginPath(); x.arc(w * 0.72, h * 0.38, h * 0.09, 0, 7); x.fill();
  x.fillStyle = '#4f7d4a'; x.beginPath(); x.moveTo(0, h * 0.72); x.quadraticCurveTo(w * 0.25, h * 0.52, w * 0.5, h * 0.7); x.quadraticCurveTo(w * 0.75, h * 0.55, w, h * 0.68); x.lineTo(w, h); x.lineTo(0, h); x.fill();
  x.fillStyle = '#2f5a3a'; x.beginPath(); x.moveTo(0, h * 0.85); x.quadraticCurveTo(w * 0.4, h * 0.7, w, h * 0.88); x.lineTo(w, h); x.lineTo(0, h); x.fill();
  x.fillStyle = '#d9a07c'; x.beginPath(); x.arc(w * 0.3, h * 0.55, h * 0.12, 0, 7); x.fill();
  x.fillStyle = '#c2453b'; x.fillRect(w * 0.3 - h * 0.14, h * 0.67, h * 0.28, h * 0.2);
  x.fillStyle = '#e8e8e8'; x.fillRect(w * 0.06, h * 0.06, w * 0.28, h * 0.035); x.fillRect(w * 0.06, h * 0.12, w * 0.18, h * 0.025);
  return c;
}
