// #T116 Air quality calculator: US AQI (2024 PM2.5 breakpoints) and India National AQI sub-indices. Checks pin the
// breakpoint edges (index 50/100/150/200 at the band limits) and the figures used in
// src/blog/discoveries/mymensingh-bangladesh-pm25-118-ugm3-us-and-india-aqi-categories-check.md (Hossain et al. 2025,
// Front. Sustain. Cities 7:1497768, CC BY 4.0).
import { usSub, inSub } from '../../src/lib/sci/aqi.ts';

export default async (check) => {
  check('air-quality: US PM2.5 band edges give 50, 100, 150 and 200 at 9.0, 35.4, 55.4 and 125.4 µg/m³',
    [[9, 50], [35.4, 100], [55.4, 150], [125.4, 200]].every(([c, i]) => usSub('PM2.5', c).index === i));
  check('air-quality: India PM2.5 band edges give 50, 100, 200, 300 and 400 at 30, 60, 90, 120 and 250 µg/m³',
    [[30, 50], [60, 100], [90, 200], [120, 300], [250, 400]].every(([c, i]) => inSub('PM2.5', c).index === i));
  { const u = usSub('PM2.5', 118), n = inSub('PM2.5', 118);
    check('air-quality: 118 µg/m³ PM2.5 (Mymensingh mean) is US AQI 195 (Unhealthy) and India AQI 293 (Poor)', u.index === 195 && u.cat === 3 && n.index === 293 && n.cat === 3); }
  { const j = usSub('PM2.5', 237), jl = usSub('PM2.5', 107);
    check('air-quality: 237 and 107 µg/m³ PM2.5 give US AQI 324 (Hazardous) and 187 (Unhealthy)', j.index === 324 && j.cat === 5 && jl.index === 187 && jl.cat === 3); }
  { const p = usSub('PM10', 200), q = inSub('PM10', 200);
    check('air-quality: 200 µg/m³ PM10 is US AQI 123 and India AQI 167, far lower than the same PM2.5 value', p.index === 123 && q.index === 167 && usSub('PM2.5', 200).index > 250); }
};
