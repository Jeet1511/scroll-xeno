import { spawnSync } from 'node:child_process';

function run(program, args, maxBuffer) {
  const result = spawnSync(program, args, { maxBuffer, windowsHide: true });
  if (result.error) throw new Error(program + ': ' + result.error.message);
  if (result.status !== 0) throw new Error(program + ': ' + String(result.stderr).trim());
  return result.stdout;
}

function decode(file) {
  const info = JSON.parse(run('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
    '-of', 'json', '-i', file
  ], 100_000));
  const { width, height } = info.streams?.[0] ?? {};
  const bytes = width * height * 3;
  if (!Number.isSafeInteger(bytes) || bytes <= 0 || bytes > 32_000_000) {
    throw new Error('Invalid frame or over the 32 MB decoded RGB limit: ' + file);
  }
  const pixels = run('ffmpeg', [
    '-v', 'error', '-nostdin', '-noautorotate', '-i', file, '-map', '0:v:0',
    '-frames:v', '1', '-c:v', 'rawvideo', '-pix_fmt', 'rgb24', '-threads', '1', '-f', 'rawvideo', 'pipe:1'
  ], bytes + 100_000);
  if (pixels.length !== bytes) throw new Error('Unexpected decoded frame size: ' + file);
  return { width, height, pixels };
}

const [left, right, ...extra] = process.argv.slice(2);
if (!left || !right || extra.length) {
  console.error('Usage: node seam-check.mjs outgoing-last.png incoming-first.png');
  process.exit(2);
}

try {
  const a = decode(left);
  const b = decode(right);
  if (a.width !== b.width || a.height !== b.height) {
    throw new Error('Different frame dimensions: ' + a.width + '×' + a.height + ' and ' + b.width + '×' + b.height);
  }

  let sum = 0, max = 0, changed = 0;
  for (let i = 0; i < a.pixels.length; i += 3) {
    const red = Math.abs(a.pixels[i] - b.pixels[i]);
    const green = Math.abs(a.pixels[i + 1] - b.pixels[i + 1]);
    const blue = Math.abs(a.pixels[i + 2] - b.pixels[i + 2]);
    const difference = Math.max(red, green, blue);
    sum += red + green + blue;
    max = Math.max(max, difference);
    if (difference > 8) changed++;
  }
  console.log(JSON.stringify({
    width: a.width,
    height: a.height,
    pixelIdentical: max === 0,
    meanAbsoluteChannelDifference: +(sum / a.pixels.length).toFixed(4),
    largestChannelDifference: max,
    shareOfPixelsAbove8: +(changed / (a.width * a.height)).toFixed(6)
  }, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
