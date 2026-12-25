// #T1467 Git helper
export const path = '/everyday/git-command-helper/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/git-command-helper/`); await page.waitForTimeout(300);
  const steps = () => page.innerText('.gh .gh-steps');
  check((await steps()).includes('git reset --soft HEAD~1'), 'git-helper: first task shows the undo-commit command');
  await page.fill('.gh .gh-q', 'squash');
  await page.click('.gh .gh-list button');
  check((await steps()).includes('git reset --soft HEAD~3'), 'git-helper: squash default N=3');
  await page.fill('.gh [data-k="n"]', '5');
  check((await steps()).includes('git reset --soft HEAD~5'), 'git-helper: N=5 fills in');
  await page.fill('.gh [data-k="message"]', 'Fix login bug');
  check((await steps()).includes("git commit -m 'Fix login bug'"), 'git-helper: message is quoted');
  check((await page.innerText('.gh .gh-danger')).includes('rewrites history'), 'git-helper: danger note for a history rewrite');
  await page.fill('.gh .gh-q', 'delete remote branch'); await page.click('.gh .gh-list button');
  check((await steps()).includes('git push origin --delete my-branch'), 'git-helper: delete remote branch command');
};
