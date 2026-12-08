// Power bank maths. Plain TypeScript, no DOM.
export const CELL_V = 3.7; // the voltage power-bank mAh figures are quoted at (Li-ion cell, nominal)
export type Device = { id: string; name: string; mAh: number; volts: number };
export const DEVICES: Device[] = [
  { id: 'phone', name: 'Phone', mAh: 4500, volts: 3.85 },
  { id: 'small-phone', name: 'Small phone', mAh: 3200, volts: 3.85 },
  { id: 'tablet', name: 'Tablet', mAh: 8000, volts: 3.8 },
  { id: 'earbuds', name: 'Earbuds case', mAh: 500, volts: 3.7 },
  { id: 'watch', name: 'Smartwatch', mAh: 300, volts: 3.85 },
  { id: 'laptop', name: 'Laptop (about 50 Wh)', mAh: 13000, volts: 3.85 },
];
export const bankWh = (mAh: number, volts = CELL_V) => (mAh * volts) / 1000;
export const deviceWh = (mAh: number, volts: number) => (mAh * volts) / 1000;

/** Full charges a bank gives a device. `eff` is the share of the bank's energy that reaches the device (0 to 1). */
export function charges(bankMah: number, bankV: number, eff: number, devMah: number, devV: number) {
  const bank = bankWh(bankMah, bankV), usable = bank * eff, dev = deviceWh(devMah, devV);
  return { bank, usable, dev, charges: usable / dev, lost: bank - usable };
}

export type Flight = { level: 'ok' | 'approval' | 'banned'; text: string };
/** Airline rule of thumb from the IATA/FAA lithium battery guidance: up to 100 Wh free, 100 to 160 Wh with airline approval, above 160 Wh not allowed. */
export function flight(wh: number): Flight {
  if (!(wh > 0)) return { level: 'ok', text: '' };
  if (wh <= 100) return { level: 'ok', text: 'Under the usual 100 Wh limit: normally fine in carry-on bags.' };
  if (wh <= 160) return { level: 'approval', text: 'Between 100 and 160 Wh: most airlines need approval first and allow only 2 spares.' };
  return { level: 'banned', text: 'Over 160 Wh: not allowed on passenger flights.' };
}
