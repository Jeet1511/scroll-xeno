import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const skill = fileURLToPath(new URL('../', import.meta.url));
const root = resolve(skill, '../..');
const read = path => readFileSync(path, 'utf8');
const json = path => JSON.parse(read(join(root, path)));
const entry = read(join(skill, 'SKILL.md'));
const frontmatter = entry.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n/)?.[1];
assert.match(frontmatter ?? '', /^name: xscroll$/m);
assert.match(frontmatter, /^description: (?!\s*$)/m);
assert.ok(entry.length < 4000, 'Keep the startup instructions under 4,000 characters');

const pkg = json('package.json');
const plugin = json('claude-plugin/plugin.json');
const marketplace = json('claude-plugin/marketplace.json');
assert.equal(plugin.name, pkg.name);
assert.equal(plugin.version, pkg.version);
assert.match(frontmatter, /^metadata:\s*\r?\n  version: "([\d.]+)"$/m);
assert.equal(frontmatter.match(/^  version: "([\d.]+)"$/m)[1], pkg.version);
const listing = marketplace.plugins.find(item => item.name === pkg.name);
assert.ok(listing?.skills?.includes('./skills/xscroll'));
for (const item of pkg.files) assert.ok(existsSync(join(root, item)), 'Missing packaged path ' + item);

const names = folder => readdirSync(join(skill, folder)).map(name => join(skill, folder, name));
const markdown = [join(root, 'README.md'), join(skill, 'SKILL.md'), ...names('references').filter(path => path.endsWith('.md'))];
const stripCode = text => text.replace(/^ *```[^\n]*\n[\s\S]*?^ *```[^\n]*/gm, '');
const slug = text => text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const reachable = new Set([join(skill, 'SKILL.md')]);
const neighbors = new Map();
let linkCount = 0;

for (const path of markdown) {
  const targets = [];
  for (const match of stripCode(read(path)).matchAll(/\]\(([^\s)]+)\)/g)) {
    const url = match[1];
    if (/^[a-z][a-z\d+.-]*:|^\/\//i.test(url)) continue;
    const [file, fragment] = url.split('#');
    const target = file ? resolve(dirname(path), decodeURIComponent(file)) : path;
    const context = relative(root, path) + ' → ' + url;
    assert.ok(existsSync(target), context);
    if (fragment && target.endsWith('.md')) {
      const headings = [...stripCode(read(target)).matchAll(/^#{1,6} (.+)$/gm)].map(match => slug(match[1]));
      assert.ok(headings.includes(decodeURIComponent(fragment)), context);
    }
    targets.push(target);
    linkCount++;
  }
  neighbors.set(path, targets);
}

const pending = [...reachable];
while (pending.length) {
  for (const path of neighbors.get(pending.pop()) ?? []) {
    if (reachable.has(path)) continue;
    reachable.add(path);
    pending.push(path);
  }
}
for (const path of [...names('references'), ...names('examples')]) {
  if (statSync(path).isFile()) assert.ok(reachable.has(path), 'Unrouted resource ' + relative(root, path));
}

for (const path of names('references').filter(path => path.endsWith('.js'))) {
  const mode = path.endsWith('scene-cues.js') ? 'module' : 'commonjs';
  const check = spawnSync(process.execPath, ['--check', '--input-type=' + mode], { input: read(path), encoding: 'utf8' });
  assert.equal(check.status, 0, path + '\n' + check.stderr);
}
console.log('Skill manifest, package metadata, ' + linkCount + ' local links, resource reachability and engine syntax passed.');
