// #T1609 Wallpaper patterns
export const path = '/science/wallpaper-symmetry/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/wallpaper-symmetry/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ws .ws-out')).length > 0, 'wallpaper-symmetry: shows a result');
};
