// Git helper: a searchable list of common jobs, each with the exact commands. Values you type are filled into
// {placeholders}. Text only: nothing is run.

export type Input = { key: string; label: string; def?: string; num?: boolean };
export type Step = { cmd: string; why: string };
export type Task = { id: string; title: string; words: string; inputs: Input[]; steps: Step[]; danger?: 'rewrites' | 'loses'; note?: string };

const B: Input = { key: 'branch', label: 'Branch name', def: 'my-branch' };
const NB: Input = { key: 'new', label: 'New name', def: 'new-name' };
const F: Input = { key: 'file', label: 'File or folder', def: 'src/app.js' };
const R: Input = { key: 'remote', label: 'Remote', def: 'origin' };
const N: Input = { key: 'n', label: 'How many commits (N)', def: '3', num: true };
const C: Input = { key: 'commit', label: 'Commit id (hash)', def: 'a1b2c3d' };
const M: Input = { key: 'message', label: 'Commit message', def: 'Describe the change' };
const URL_: Input = { key: 'url', label: 'Repository address', def: 'https://github.com/user/repo.git' };
const TAG: Input = { key: 'tag', label: 'Tag name', def: 'v1.0.0' };
const RW = 'rewrites', LS = 'loses';

export const TASKS: Task[] = [
  { id: 'undo-commit-keep', title: 'Undo the last commit but keep my changes', words: 'uncommit reset soft undo last commit', inputs: [], steps: [{ cmd: 'git reset --soft HEAD~1', why: 'Moves the branch back one commit. Your changes stay staged, ready to commit again.' }], danger: RW, note: 'Only do this on a commit you have not pushed. If it is pushed, use "undo a pushed commit safely" instead.' },
  { id: 'undo-commit-unstage', title: 'Undo the last commit and unstage the changes', words: 'uncommit reset mixed', inputs: [], steps: [{ cmd: 'git reset HEAD~1', why: 'Removes the commit and unstages the files, but your edits stay in the folder.' }], danger: RW, note: 'Only for a commit you have not pushed.' },
  { id: 'undo-commit-discard', title: 'Undo the last commit and throw the changes away', words: 'reset hard delete last commit', inputs: [], steps: [{ cmd: 'git reset --hard HEAD~1', why: 'Removes the last commit and deletes its changes from your folder.' }], danger: LS, note: 'The changes are gone unless you can find the commit in "git reflog".' },
  { id: 'discard-file', title: 'Discard changes in one file', words: 'revert checkout restore file undo edits', inputs: [F], steps: [{ cmd: 'git restore {file}', why: 'Puts the file back to how it was at the last commit.' }], danger: LS, note: 'Your unsaved edits to that file cannot be brought back.' },
  { id: 'discard-all', title: 'Discard all changes in my working folder', words: 'clean reset hard throw away everything', inputs: [], steps: [{ cmd: 'git restore .', why: 'Resets every tracked file to the last commit.' }, { cmd: 'git clean -fd', why: 'Deletes new files and folders git is not tracking. Run "git clean -nd" first to preview.' }], danger: LS },
  { id: 'unstage-file', title: 'Unstage a file (keep the edits)', words: 'reset remove from staging area index', inputs: [F], steps: [{ cmd: 'git restore --staged {file}', why: 'Takes the file out of the next commit but keeps your edits.' }] },
  { id: 'amend-message', title: 'Change the last commit message', words: 'amend edit reword commit message', inputs: [M], steps: [{ cmd: 'git commit --amend -m {message}', why: 'Replaces the message of the most recent commit.' }], danger: RW, note: 'Only for a commit you have not pushed. A pushed one needs a force push that can disturb others.' },
  { id: 'amend-add-file', title: 'Add a forgotten file to the last commit', words: 'amend include missing file', inputs: [F], steps: [{ cmd: 'git add {file}', why: 'Stages the file.' }, { cmd: 'git commit --amend --no-edit', why: 'Adds it to the last commit and keeps the message.' }], danger: RW, note: 'Only for a commit you have not pushed.' },
  { id: 'squash-last-n', title: 'Squash the last N commits into one', words: 'combine merge commits rebase squash', inputs: [N, M], steps: [{ cmd: 'git reset --soft HEAD~{n}', why: 'Moves back N commits but keeps all their changes staged.' }, { cmd: 'git commit -m {message}', why: 'Makes one new commit from them.' }], danger: RW, note: 'If these commits are already pushed you will need "git push --force-with-lease", which rewrites shared history.' },
  { id: 'rename-branch', title: 'Rename the current branch', words: 'rename branch move', inputs: [NB], steps: [{ cmd: 'git branch -m {new}', why: 'Renames the branch you are on.' }], note: 'If the old name is already on the remote, also delete it there and push the new one.' },
  { id: 'rename-branch-remote', title: 'Rename a branch and update the remote', words: 'rename branch origin push upstream', inputs: [B, NB, R], steps: [{ cmd: 'git branch -m {branch} {new}', why: 'Renames it locally.' }, { cmd: 'git push {remote} -u {new}', why: 'Pushes the new name and sets it as the upstream.' }, { cmd: 'git push {remote} --delete {branch}', why: 'Removes the old name from the remote.' }], danger: RW, note: 'Tell teammates: their copies of the old name will break.' },
  { id: 'new-branch', title: 'Create and switch to a new branch', words: 'checkout -b create branch switch', inputs: [B], steps: [{ cmd: 'git switch -c {branch}', why: 'Creates the branch from where you are and moves onto it.' }] },
  { id: 'switch-branch', title: 'Switch to another branch', words: 'checkout change branch', inputs: [B], steps: [{ cmd: 'git switch {branch}', why: 'Moves your folder to that branch.' }] },
  { id: 'delete-local-branch', title: 'Delete a local branch', words: 'remove branch', inputs: [B], steps: [{ cmd: 'git branch -d {branch}', why: 'Deletes it only if it is fully merged.' }, { cmd: 'git branch -D {branch}', why: 'Forces deletion even when it is not merged. Use only when sure.' }], danger: LS, note: 'Use the second command only if you accept losing unmerged commits.' },
  { id: 'delete-remote-branch', title: 'Delete a remote branch', words: 'remove branch origin push delete', inputs: [B, R], steps: [{ cmd: 'git push {remote} --delete {branch}', why: 'Removes the branch from the remote (for example GitHub).' }], danger: LS, note: 'Others who use this branch lose it on the server.' },
  { id: 'stash', title: 'Stash my work for later', words: 'save shelve temporary stash push', inputs: [M], steps: [{ cmd: 'git stash push -m {message}', why: 'Saves your changes on a shelf and cleans the folder.' }, { cmd: 'git stash list', why: 'Shows what you have shelved.' }] },
  { id: 'stash-pop', title: 'Bring stashed work back', words: 'stash apply pop restore', inputs: [], steps: [{ cmd: 'git stash pop', why: 'Re-applies the newest stash and removes it from the shelf.' }, { cmd: 'git stash apply', why: 'Re-applies it but keeps it on the shelf too.' }] },
  { id: 'cherry-pick', title: 'Copy one commit onto my branch (cherry-pick)', words: 'cherry pick copy commit another branch', inputs: [C], steps: [{ cmd: 'git cherry-pick {commit}', why: 'Applies that commit as a new commit on your current branch.' }], note: 'If there is a conflict, fix the files, "git add" them, then "git cherry-pick --continue".' },
  { id: 'detached-head', title: 'Fix "detached HEAD" and keep my work', words: 'detached head state lost commits', inputs: [B], steps: [{ cmd: 'git switch -c {branch}', why: 'Makes a branch at the commit you are on, so your work is kept.' }, { cmd: 'git switch main', why: 'Or, to leave without keeping the work, go back to your main branch (use your own branch name).' }] },
  { id: 'revert-pushed', title: 'Undo a pushed commit safely (revert)', words: 'undo push revert public shared', inputs: [C, R, B], steps: [{ cmd: 'git revert {commit}', why: 'Adds a new commit that cancels that commit. History is not rewritten.' }, { cmd: 'git push {remote} {branch}', why: 'Shares the fix.' }], note: 'This is the safe way to undo something other people may already have.' },
  { id: 'force-push-safe', title: 'Force push more safely', words: 'force with lease overwrite remote', inputs: [R, B], steps: [{ cmd: 'git push --force-with-lease {remote} {branch}', why: 'Overwrites the remote branch only if nobody else has added to it since your last fetch.' }], danger: RW, note: 'This replaces history on the remote, so tell your team first.' },
  { id: 'reset-to-remote', title: 'Make my branch exactly match the remote', words: 'reset origin hard sync overwrite local', inputs: [R, B], steps: [{ cmd: 'git fetch {remote}', why: 'Gets the latest from the remote.' }, { cmd: 'git reset --hard {remote}/{branch}', why: 'Moves your branch to match it exactly.' }], danger: LS, note: 'Local commits and edits that are not pushed are discarded.' },
  { id: 'rebase-onto', title: 'Rebase my branch on another branch', words: 'rebase main update branch', inputs: [B], steps: [{ cmd: 'git fetch', why: 'Gets the latest.' }, { cmd: 'git rebase {branch}', why: 'Replays your commits on top of that branch.' }], danger: RW, note: 'If you hit conflicts: fix, "git add", then "git rebase --continue". To cancel: "git rebase --abort".' },
  { id: 'merge-branch', title: 'Merge a branch into the current one', words: 'merge combine', inputs: [B], steps: [{ cmd: 'git merge {branch}', why: 'Brings that branch\'s commits into your current branch.' }], note: 'To cancel a merge with conflicts: "git merge --abort".' },
  { id: 'abort-merge', title: 'Cancel a merge or rebase that went wrong', words: 'abort conflict stop', inputs: [], steps: [{ cmd: 'git merge --abort', why: 'Stops a merge and goes back to before it.' }, { cmd: 'git rebase --abort', why: 'Stops a rebase and goes back to before it.' }] },
  { id: 'resolve-conflict', title: 'Finish after fixing a merge conflict', words: 'resolve conflict markers', inputs: [F], steps: [{ cmd: 'git status', why: 'Lists the files with conflicts.' }, { cmd: 'git add {file}', why: 'After editing the file and removing the <<<<<<< markers, mark it as fixed.' }, { cmd: 'git commit', why: 'Completes the merge.' }] },
  { id: 'recover-deleted-commit', title: 'Find a commit I lost (reflog)', words: 'reflog recover lost deleted reset hard', inputs: [C], steps: [{ cmd: 'git reflog', why: 'Lists where HEAD has been, including commits no branch points to.' }, { cmd: 'git branch rescue {commit}', why: 'Puts a branch on the lost commit so it is safe again.' }], note: 'Reflog entries expire after about 90 days.' },
  { id: 'recover-deleted-file', title: 'Get back a file I deleted', words: 'restore deleted file checkout', inputs: [F], steps: [{ cmd: 'git restore {file}', why: 'If you have not committed the delete, this brings the file back.' }, { cmd: 'git restore --source=HEAD~1 {file}', why: 'If the delete is already committed, take it from the commit before.' }] },
  { id: 'remove-tracked', title: 'Stop tracking a file (keep it on disk)', words: 'gitignore untrack remove cached', inputs: [F], steps: [{ cmd: 'git rm --cached {file}', why: 'Removes it from git but leaves your copy.' }, { cmd: 'git commit -m "Stop tracking file"', why: 'Records the change. Add the path to .gitignore too.' }] },
  { id: 'remove-secret', title: 'Remove a file with a secret from history', words: 'password key leaked filter delete history', inputs: [F], steps: [{ cmd: 'git filter-repo --invert-paths --path {file}', why: 'Rewrites all history without that file (needs the git-filter-repo tool).' }], danger: RW, note: 'Change the secret first: anything that was pushed must be treated as leaked.' },
  { id: 'clone', title: 'Clone a repository', words: 'download copy', inputs: [URL_], steps: [{ cmd: 'git clone {url}', why: 'Copies the whole repository to a new folder.' }] },
  { id: 'clone-shallow', title: 'Clone only the latest commit (fast)', words: 'shallow depth small', inputs: [URL_], steps: [{ cmd: 'git clone --depth 1 {url}', why: 'Gets only the newest commit, which is much smaller.' }] },
  { id: 'add-remote', title: 'Connect my folder to a remote', words: 'remote add origin', inputs: [R, URL_], steps: [{ cmd: 'git remote add {remote} {url}', why: 'Names the remote address.' }, { cmd: 'git remote -v', why: 'Shows the remotes to check.' }] },
  { id: 'change-remote', title: 'Change the remote address', words: 'set url origin move repo', inputs: [R, URL_], steps: [{ cmd: 'git remote set-url {remote} {url}', why: 'Points the remote at a new address.' }] },
  { id: 'push-new-branch', title: 'Push a new branch for the first time', words: 'upstream set publish', inputs: [R, B], steps: [{ cmd: 'git push -u {remote} {branch}', why: 'Pushes and remembers it, so later "git push" works alone.' }] },
  { id: 'pull-rebase', title: 'Pull without extra merge commits', words: 'pull rebase update', inputs: [], steps: [{ cmd: 'git pull --rebase', why: 'Fetches and puts your commits on top, keeping history in a line.' }] },
  { id: 'tag-release', title: 'Create and push a tag', words: 'release version tag', inputs: [TAG, M, R], steps: [{ cmd: 'git tag -a {tag} -m {message}', why: 'Marks the current commit with a named, annotated tag.' }, { cmd: 'git push {remote} {tag}', why: 'Shares the tag.' }] },
  { id: 'delete-tag', title: 'Delete a tag', words: 'remove tag', inputs: [TAG, R], steps: [{ cmd: 'git tag -d {tag}', why: 'Deletes it on your computer.' }, { cmd: 'git push {remote} --delete {tag}', why: 'Deletes it on the remote.' }], danger: LS },
  { id: 'show-changes', title: 'See what I changed', words: 'diff status compare', inputs: [], steps: [{ cmd: 'git status', why: 'Shows changed and new files.' }, { cmd: 'git diff', why: 'Shows the line changes not yet staged.' }, { cmd: 'git diff --staged', why: 'Shows what is staged for the next commit.' }] },
  { id: 'log-short', title: 'See the history in one line each', words: 'log graph oneline', inputs: [], steps: [{ cmd: 'git log --oneline --graph --decorate -20', why: 'Shows the last 20 commits as a short list with branches.' }] },
  { id: 'who-changed', title: 'Find who changed a line (blame)', words: 'blame author history file', inputs: [F], steps: [{ cmd: 'git blame {file}', why: 'Shows the commit and author for each line.' }, { cmd: 'git log -p -- {file}', why: 'Shows every change made to the file.' }] },
  { id: 'find-bug', title: 'Find the commit that broke something (bisect)', words: 'bisect bug regression binary search', inputs: [C], steps: [{ cmd: 'git bisect start', why: 'Begins the search.' }, { cmd: 'git bisect bad', why: 'Run on the broken version you are on now.' }, { cmd: 'git bisect good {commit}', why: 'Name a commit you know worked. Git then checks out the middle; test it and say good or bad until it finds the one.' }, { cmd: 'git bisect reset', why: 'Ends the search and returns you to where you were.' }] },
  { id: 'set-identity', title: 'Set my name and email for commits', words: 'config user name email author', inputs: [{ key: 'name', label: 'Your name', def: 'Your Name' }, { key: 'email', label: 'Your email', def: 'you@example.com' }], steps: [{ cmd: 'git config --global user.name {name}', why: 'Sets the name on your commits.' }, { cmd: 'git config --global user.email {email}', why: 'Sets the email on your commits.' }] },
  { id: 'ignore-after', title: 'Ignore a file that is already committed', words: 'gitignore after tracked', inputs: [F], steps: [{ cmd: 'echo {file} >> .gitignore', why: 'Adds the path to .gitignore.' }, { cmd: 'git rm --cached {file}', why: 'Stops tracking the copy git already has.' }] },
  { id: 'empty-commit', title: 'Make an empty commit (re-run a build)', words: 'trigger ci pipeline allow-empty', inputs: [M], steps: [{ cmd: 'git commit --allow-empty -m {message}', why: 'Makes a commit with no file changes.' }] },
  { id: 'move-commit-branch', title: 'Move my last commit to another branch', words: 'wrong branch committed', inputs: [B], steps: [{ cmd: 'git branch {branch}', why: 'Creates the branch at your current commit.' }, { cmd: 'git reset --hard HEAD~1', why: 'Removes the commit from the current branch.' }, { cmd: 'git switch {branch}', why: 'Moves to the branch that now has the commit.' }], danger: RW, note: 'Only for a commit you have not pushed.' },
];

const SAFE = /^[\w.\/@:+=,%-]+$/;
// Quote a value for a shell command only when it needs it.
export function shellQuote(v: string): string {
  if (SAFE.test(v)) return v;
  return "'" + v.replace(/'/g, "'\\''") + "'";
}

// Fill {placeholders}. A blank value leaves <name> so you can see what is still missing. Numbers must be whole and above 0.
export function fill(tpl: string, inputs: Input[], values: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (_m, k) => {
    const inp = inputs.find((i) => i.key === k);
    const v = (values[k] ?? '').trim();
    if (!v) return `<${inp ? inp.label.toLowerCase() : k}>`;
    if (inp?.num && !/^[1-9]\d{0,3}$/.test(v)) return `<${inp.label.toLowerCase()}>`;
    return shellQuote(v);
  });
}

export function search(q: string, tasks: Task[] = TASKS): Task[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return tasks;
  return tasks.map((t) => {
    const hay = (t.title + ' ' + t.words + ' ' + t.steps.map((s) => s.cmd).join(' ')).toLowerCase();
    const title = t.title.toLowerCase();
    if (!terms.every((w) => hay.includes(w))) return null;
    return { t, score: terms.reduce((a, w) => a + (title.includes(w) ? 2 : 1), 0) };
  }).filter((x): x is { t: Task; score: number } => !!x).sort((a, b) => b.score - a.score).map((x) => x.t);
}

export function defaults(t: Task): Record<string, string> {
  const o: Record<string, string> = {};
  t.inputs.forEach((i) => { o[i.key] = i.def ?? ''; });
  return o;
}
