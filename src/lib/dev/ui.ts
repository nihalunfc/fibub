// Tiny helpers shared by the developer tools: copy to clipboard and save a text file.
export async function copyText(text: string, note?: HTMLElement | null) {
  try { await navigator.clipboard.writeText(text); if (note) note.textContent = 'Copied.'; }
  catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); try { document.execCommand('copy'); if (note) note.textContent = 'Copied.'; } catch { if (note) note.textContent = 'Could not copy; select the text and copy it by hand.'; } t.remove(); }
}
export function saveText(name: string, text: string, mime = 'text/plain') {
  const a = document.createElement('a'); const u = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }));
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000);
}
