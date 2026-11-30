import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const mediaTypes = {
  image: new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif']),
  video: new Set(['.mp4', '.webm', '.mov']),
};
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const reserved = /^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;

function textField(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function filesFor(entry, root, index) {
  const section = entry?.section;
  const type = entry?.type;
  const file = entry?.file;
  const extensions = Object.hasOwn(mediaTypes, type) ? mediaTypes[type] : null;
  if (!textField(section) || !slug.test(section) || reserved.test(section)) {
    throw new Error('Entry ' + index + ' needs a lowercase section name such as 01-opening.');
  }
  if (!extensions || !textField(file) || !textField(entry.prompt)) {
    throw new Error('Entry ' + index + ' needs image or video, an exact filename and a prompt.');
  }
  const extension = extname(file);
  const stem = file.slice(0, -extension.length);
  if (!extensions.has(extension) || !slug.test(stem) || reserved.test(stem)) {
    throw new Error('Entry ' + index + ' needs a compatible filename such as flower.png or balloon.mp4.');
  }
  const frames = [];
  for (const [key, label] of [['startFrame', 'start image'], ['endFrame', 'end image']]) {
    if (entry[key] === undefined) continue;
    if (type !== 'video' || !textField(entry[key]) || /[\r\n]/.test(entry[key])) {
      throw new Error('Entry ' + index + ' needs a single path for each optional video reference frame.');
    }
    frames.push('Add ' + entry[key].trim() + ' from the project as the ' + label + '.');
  }
  const folder = join(root, section, type);
  const instructions = [
    'Copy the prompt from prompt.md.',
    'Paste it into your preferred ' + type + ' tool.',
    ...frames,
    'Generate the ' + type + ' and save it in this folder as ' + file + '.',
  ];
  return { folder, files: [
    [join(folder, 'prompt.md'), entry.prompt.trim() + '\n'],
    [join(folder, stem + '.txt'), instructions.join('\n') + '\n'],
  ] };
}

function current(path) {
  try {
    return lstatSync(path);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function verifyExisting(path, content) {
  const stat = current(path);
  if (stat && (!stat.isFile() || readFileSync(path, 'utf8') !== content)) {
    throw new Error('Existing file differs or is not a regular file: ' + path);
  }
}

function createHandoff(root, entries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error('The plan must be a nonempty JSON list.');
  const jobs = entries.map((entry, index) => filesFor(entry, root, index + 1));
  const seen = new Set();
  const folders = new Set([root]);
  for (const [index, job] of jobs.entries()) {
    if (seen.has(job.folder)) throw new Error('Entry ' + (index + 1) + ' repeats a section and media type. Name a separate shot folder.');
    seen.add(job.folder);
    folders.add(join(root, entries[index].section));
    folders.add(job.folder);
  }
  for (const path of folders) {
    const stat = current(path);
    if (stat && !stat.isDirectory()) throw new Error('Expected a regular folder: ' + path);
  }
  for (const job of jobs) {
    for (const [path, content] of job.files) verifyExisting(path, content);
  }
  mkdirSync(root, { recursive: true });
  for (const job of jobs) {
    mkdirSync(job.folder, { recursive: true });
    for (const [path, content] of job.files) {
      try {
        writeFileSync(path, content, { encoding: 'utf8', flag: 'wx' });
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        verifyExisting(path, content);
      }
    }
  }
  return jobs.length;
}

const [directory, plan, ...extra] = process.argv.slice(2);
if (!directory || !plan || extra.length) {
  console.error('Usage: node media-handoff.mjs <media-folder> <plan.json or ->');
  process.exit(2);
}

try {
  const entries = JSON.parse(readFileSync(plan === '-' ? 0 : plan, 'utf8').replace(/^\uFEFF/, ''));
  const count = createHandoff(resolve(directory), entries);
  console.log('Media prompts ready in ' + count + ' folders.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
