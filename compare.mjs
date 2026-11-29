export function limit(files) {
  if (files.length > 10) return 'count';
  if (files.some(file => file.size > 20_000_000)) return 'size';
  if (files.reduce((sum, file) => sum + file.size, 0) > 100_000_000) return 'total';
}

export function timestamp(file) {
  return Number.isFinite(file.lastModified) && Number.isFinite(new Date(file.lastModified).valueOf())
    ? file.lastModified : null;
}

export async function compare(files, active = () => true) {
  const groups = [];
  const failed = [];
  for (const file of files) {
    if (!active()) return;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!active()) return;
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      const key = file.size + '/' + digest.join('.');
      const group = groups.find(item => item.key === key && item.bytes.every((byte, i) => byte === bytes[i]));
      if (group) group.files.push(file);
      else groups.push({key, bytes, files: [file]});
    } catch {
      failed.push(file);
    }
  }
  if (active()) return {groups: groups.map(group => group.files), failed};
}
