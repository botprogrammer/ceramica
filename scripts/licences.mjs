// Writes public/licences/third-party.txt: the licence text of every package the
// app ships to visitors (code and fonts), as their licences ask.
// Runs before each build (npm run build).
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const seen = new Map();

function readPackage(name) {
  const dir = path.join(root, 'node_modules', name);
  const file = path.join(dir, 'package.json');
  return fs.existsSync(file) ? { dir, json: JSON.parse(fs.readFileSync(file, 'utf8')) } : null;
}

// Every runtime dependency, and theirs, once.
function walk(name) {
  if (seen.has(name)) return;
  const p = readPackage(name);
  if (!p) return;
  seen.set(name, p);
  for (const dep of Object.keys(p.json.dependencies ?? {})) walk(dep);
}
Object.keys(pkg.dependencies).forEach(walk);

const parts = [
  'Ceramica ships the following open-source code and fonts.',
  'Models, textures and the HDRI are listed with their licences on the Credits page.',
  '',
];
const problems = [];
for (const [name, { dir, json }] of [...seen].sort(([a], [b]) => a.localeCompare(b))) {
  const licenceFile = fs.readdirSync(dir).find((f) => /^(licen[cs]e|copying)(\.|$)/i.test(f));
  const licence = typeof json.license === 'string' ? json.license : JSON.stringify(json.license ?? 'unknown');
  if (!licenceFile && licence === 'unknown') problems.push(name);
  parts.push('='.repeat(78), `${name} ${json.version} — ${licence}`, json.homepage ?? '', '='.repeat(78));
  parts.push(licenceFile ? fs.readFileSync(path.join(dir, licenceFile), 'utf8').trim() : `Licence: ${licence} (no licence file in the package)`, '');
}

fs.mkdirSync(path.join(root, 'public/licences'), { recursive: true });
fs.writeFileSync(path.join(root, 'public/licences/third-party.txt'), parts.join('\n'));
console.log(`licences: ${seen.size} packages written to public/licences/third-party.txt`);
if (problems.length) {
  console.error(`licences: no licence found for ${problems.join(', ')}`);
  process.exit(1);
}
