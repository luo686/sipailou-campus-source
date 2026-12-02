const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');

const repository = path.resolve(__dirname, '../..').replaceAll('\\', '/');
const output = path.resolve(process.argv[2] || '');
if (!process.argv[2] || fs.existsSync(output)) throw new Error('Specify a new output directory.');
const git = (...args) => cp.execFileSync('git', ['-c', `safe.directory=${repository}`, '-C', repository, ...args], { maxBuffer: 100 * 1024 * 1024 });
const files = [
  ...git('ls-tree', '-r', '-z', 'HEAD', '--', 'versions').toString('utf8').split('\0').filter(Boolean),
  ...git('ls-tree', '-r', '-z', 'HEAD:versions/1.2').toString('utf8').split('\0').filter(Boolean),
];
const targets = new Map();
for (const entry of files) {
  const [metadata, filename] = entry.split('\t');
  const [, type, sha] = metadata.split(' ');
  if (type !== 'blob') throw new Error(`Unsupported entry: ${filename}`);
  const target = path.join(output, filename);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (!targets.has(sha)) targets.set(sha, []);
  targets.get(sha).push(target);
}
async function build() {
  const batch = cp.spawn('git', ['-c', `safe.directory=${repository}`, '-C', repository, 'cat-file', '--batch'], { stdio: ['pipe', 'pipe', 'inherit'] });
  batch.stdin.end([...targets.keys()].join('\n') + '\n');
  let pending = Buffer.alloc(0);
  let current;
  let written = 0;
  for await (const chunk of batch.stdout) {
    pending = Buffer.concat([pending, chunk]);
    while (true) {
      if (!current) {
        const newline = pending.indexOf(10);
        if (newline < 0) break;
        const [sha, type, length] = pending.subarray(0, newline).toString().split(' ');
        if (type !== 'blob' || !targets.has(sha)) throw new Error('Invalid Git object.');
        current = { sha, length: Number(length) };
        pending = pending.subarray(newline + 1);
      }
      if (pending.length < current.length + 1) break;
      const bytes = pending.subarray(0, current.length);
      for (const target of targets.get(current.sha)) { fs.writeFileSync(target, bytes); written++; }
      pending = pending.subarray(current.length + 1);
      current = undefined;
    }
  }
  if (written !== files.length || current || pending.length) throw new Error('Incomplete archive.');
  fs.copyFileSync(path.join(__dirname, 'worker.mjs'), path.join(output, '_worker.js'));
  fs.writeFileSync(path.join(output, '_routes.json'), JSON.stringify({ version: 1, include: ['/*'], exclude: [] }));
  console.log(`Prepared ${files.length} files in ${output}`);
}
build().catch(error => { console.error(error); process.exitCode = 1; });
