import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const file = new URL('../Platinum Era.html', import.meta.url);
const html = readFileSync(file, 'utf8');
const errors = [];

if (!/<title>\s*Platinum Era\s*<\/title>/i.test(html)) {
  errors.push('The standalone game must keep the Platinum Era document title.');
}

const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
if (scripts.length === 0) errors.push('No inline game scripts were found.');

scripts.forEach((match, index) => {
  const attrs = match[1] || '';
  if (/\bsrc\s*=|\btype\s*=\s*["']module["']/i.test(attrs)) return;
  try {
    new Script(match[2], { filename: `Platinum Era.html:inline-script-${index + 1}` });
  } catch (error) {
    errors.push(`Inline script ${index + 1}: ${error.stack || error.message}`);
  }
});

if (errors.length) {
  console.error('Platinum Era validation failed:');
  for (const error of errors) console.error(` - ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Platinum Era validation passed (${scripts.length} inline scripts checked).`);
}
