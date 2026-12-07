import { readdir, lstat } from 'node:fs/promises';
import { join } from 'node:path';

const ISU = process.env.ISU || '338268';
const ROOT = '/data';

async function walk(dir, acc) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      acc.dirs++;
      await walk(path, acc);
    } else if (entry.isFile()) {
      acc.files++;
      acc.size += (await lstat(path)).size;
    }
  }
  return acc;
}

const { files, dirs, size } = await walk(ROOT, { files: 0, dirs: 0, size: 0 });
console.log(`${ISU}-${files}-${dirs}-${size}`);
