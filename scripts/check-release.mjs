import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const required = [
  'index.html', 'package.json', 'firebase.json', 'firestore.rules',
  'src/app.js', 'src/firebase.js', 'src/repository.js', 'src/data/catalog.json',
  'functions/src/index.js', 'README.md'
];
const missing = required.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error(`Missing release files:\n${missing.join('\n')}`);
  process.exit(1);
}
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/data/catalog.json'), 'utf8'));
if (catalog.skills?.length !== 93) {
  console.error(`Expected 93 skills; found ${catalog.skills?.length ?? 0}.`);
  process.exit(1);
}
console.log('Release structure is complete.');
