// Pure catalogue and builder for the .gitignore maker. Patterns are fibub's own short lists, not copied templates.
export type Item = { id: string; label: string; group: 'Languages' | 'Frameworks and tools' | 'Editors' | 'Operating systems'; patterns: string[] };

export const ITEMS: Item[] = [
  { id: 'node', label: 'Node.js', group: 'Languages', patterns: ['node_modules/', 'npm-debug.log*', 'yarn-error.log*', 'pnpm-debug.log*', '.npm/', '.eslintcache', '*.tgz'] },
  { id: 'python', label: 'Python', group: 'Languages', patterns: ['__pycache__/', '*.py[cod]', '.venv/', 'venv/', 'env/', '*.egg-info/', '.pytest_cache/', '.mypy_cache/', '.ipynb_checkpoints/', 'build/', 'dist/'] },
  { id: 'java', label: 'Java', group: 'Languages', patterns: ['*.class', '*.jar', '*.war', 'target/', 'hs_err_pid*', '.gradle/', 'build/'] },
  { id: 'csharp', label: 'C# and .NET', group: 'Languages', patterns: ['bin/', 'obj/', '*.user', '*.suo', '.vs/', 'TestResults/', '*.nupkg'] },
  { id: 'cpp', label: 'C and C++', group: 'Languages', patterns: ['*.o', '*.obj', '*.a', '*.lib', '*.so', '*.dll', '*.exe', '*.out', 'build/', 'cmake-build-*/', 'CMakeCache.txt', 'CMakeFiles/'] },
  { id: 'go', label: 'Go', group: 'Languages', patterns: ['*.test', '*.out', '/bin/', '/vendor/', 'go.work.sum'] },
  { id: 'rust', label: 'Rust', group: 'Languages', patterns: ['/target/', '**/*.rs.bk'] },
  { id: 'php', label: 'PHP', group: 'Languages', patterns: ['/vendor/', 'composer.phar', '.phpunit.result.cache'] },
  { id: 'ruby', label: 'Ruby', group: 'Languages', patterns: ['*.gem', '.bundle/', '/vendor/bundle/', '/coverage/', '.byebug_history'] },
  { id: 'swift', label: 'Swift and Xcode', group: 'Languages', patterns: ['xcuserdata/', 'DerivedData/', '*.xcuserstate', '.build/', 'Pods/'] },
  { id: 'kotlin', label: 'Android and Kotlin', group: 'Languages', patterns: ['*.apk', '*.aab', '*.ap_', '.gradle/', 'build/', 'local.properties', '.cxx/', 'captures/'] },
  { id: 'r', label: 'R', group: 'Languages', patterns: ['.Rhistory', '.RData', '.Rproj.user/', '*.Rcheck/', 'rsconnect/'] },
  { id: 'react', label: 'React and Next.js', group: 'Frameworks and tools', patterns: ['build/', '.next/', 'out/', 'coverage/', '.cache/'] },
  { id: 'vue', label: 'Vue, Nuxt and Vite', group: 'Frameworks and tools', patterns: ['dist/', '.nuxt/', '.output/', '.vite/', 'coverage/'] },
  { id: 'astro', label: 'Astro and static sites', group: 'Frameworks and tools', patterns: ['dist/', '.astro/', '.cache/', '_site/', 'public/build/'] },
  { id: 'django', label: 'Django', group: 'Frameworks and tools', patterns: ['*.sqlite3', 'db.sqlite3-journal', 'media/', 'staticfiles/', 'local_settings.py'] },
  { id: 'laravel', label: 'Laravel', group: 'Frameworks and tools', patterns: ['/vendor/', '/public/storage', '/storage/*.key', 'bootstrap/cache/*', 'Homestead.yaml'] },
  { id: 'unity', label: 'Unity', group: 'Frameworks and tools', patterns: ['[Ll]ibrary/', '[Tt]emp/', '[Oo]bj/', '[Bb]uild/', '[Ll]ogs/', 'UserSettings/', '*.csproj', '*.sln'] },
  { id: 'terraform', label: 'Terraform', group: 'Frameworks and tools', patterns: ['.terraform/', '*.tfstate', '*.tfstate.*', 'crash.log', '*.tfvars'] },
  { id: 'docker', label: 'Docker and containers', group: 'Frameworks and tools', patterns: ['docker-compose.override.yml', '.docker/'] },
  { id: 'env', label: 'Secrets and .env files', group: 'Frameworks and tools', patterns: ['.env', '.env.*', '!.env.example', '*.pem', '*.key', 'secrets.json'] },
  { id: 'logs', label: 'Logs and temporary files', group: 'Frameworks and tools', patterns: ['*.log', 'logs/', '*.tmp', '*.temp', '*.bak', '*.swp'] },
  { id: 'vscode', label: 'Visual Studio Code', group: 'Editors', patterns: ['.vscode/*', '!.vscode/settings.json', '!.vscode/extensions.json', '*.code-workspace'] },
  { id: 'jetbrains', label: 'JetBrains (IntelliJ, PyCharm, WebStorm)', group: 'Editors', patterns: ['.idea/', '*.iml', '*.ipr', '*.iws', 'out/'] },
  { id: 'vim', label: 'Vim and Neovim', group: 'Editors', patterns: ['*.swp', '*.swo', '*~', 'Session.vim', '.netrwhist'] },
  { id: 'emacs', label: 'Emacs', group: 'Editors', patterns: ['*~', '\\#*\\#', '.\\#*', '.emacs.desktop*', 'auto-save-list/'] },
  { id: 'sublime', label: 'Sublime Text', group: 'Editors', patterns: ['*.sublime-workspace', '*.sublime-project'] },
  { id: 'macos', label: 'macOS', group: 'Operating systems', patterns: ['.DS_Store', '.AppleDouble', '.LSOverride', '._*', '.Spotlight-V100', '.Trashes'] },
  { id: 'windows', label: 'Windows', group: 'Operating systems', patterns: ['Thumbs.db', 'ehthumbs.db', 'Desktop.ini', '$RECYCLE.BIN/', '*.lnk'] },
  { id: 'linux', label: 'Linux', group: 'Operating systems', patterns: ['*~', '.directory', '.Trash-*', '.nfs*'] },
];

export function buildGitignore(ids: string[], extra: string[] = [], comments = true): { text: string; count: number } {
  const seen = new Set<string>(); const blocks: string[] = []; let count = 0;
  for (const it of ITEMS) {
    if (!ids.includes(it.id)) continue;
    const fresh = it.patterns.filter((p) => !seen.has(p));
    fresh.forEach((p) => seen.add(p)); count += fresh.length;
    if (!fresh.length) continue;
    blocks.push((comments ? `# ${it.label}\n` : '') + fresh.join('\n'));
  }
  const ex = extra.map((s) => s.trim()).filter((p) => p && !seen.has(p));
  if (ex.length) { blocks.push((comments ? '# My own rules\n' : '') + ex.join('\n')); count += ex.length; }
  return { text: blocks.length ? blocks.join('\n\n') + '\n' : '', count };
}
