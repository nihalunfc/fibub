// Bubble level maths from the DeviceOrientation angles (W3C Device Orientation Event spec: Z-X'-Y'' rotations).
// The direction of "up" in the phone's own frame is (-sin g cos b, sin b, cos g cos b), with b = beta and g = gamma.
const D = Math.PI / 180;
export type Zero = { x: number; y: number };
export function upVector(beta: number, gamma: number): [number, number, number] {
  const b = beta * D, g = gamma * D;
  return [-Math.sin(g) * Math.cos(b), Math.sin(b), Math.cos(g) * Math.cos(b)];
}
const clamp = (v: number) => Math.max(-1, Math.min(1, v));
// Flat mode: phone lying on its back. x = tilt of the right edge (positive when the right edge is lower), y = tilt of the top edge
// (positive when the top edge is higher); both in degrees from level, minus the calibration zero. total is the angle between the screen and level.
export function flatTilt(beta: number, gamma: number, zero: Zero = { x: 0, y: 0 }) {
  const u = upVector(beta, gamma);
  const x = Math.asin(clamp(-u[0])) / D - zero.x, y = Math.asin(clamp(u[1])) / D - zero.y;
  const total = Math.hypot(x, y);
  return { x, y, total };
}
// Edge mode: phone standing on its long edge, screen vertical. One angle: how far the long edge is from level.
export function edgeTilt(beta: number, gamma: number, zero = 0) {
  const u = upVector(beta, gamma);
  return Math.asin(clamp(u[1])) / D - zero;
}
export const percentSlope = (deg: number) => Math.tan(deg * D) * 100;
export const mmPerM = (deg: number) => Math.tan(deg * D) * 1000;
export const isLevel = (deg: number, limit = 0.5) => Math.abs(deg) <= limit;
// Bubble offset in a circle of radius 1, full travel at 10 degrees, kept inside the circle.
export function bubble(x: number, y: number, full = 10) {
  let bx = x / full, by = -y / full; const r = Math.hypot(bx, by);
  if (r > 1) { bx /= r; by /= r; }
  return { x: bx, y: by };
}
