import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { speechToText } from '../../lib/integrations-openai-ai-server/src/audio/client';
import { validateJourneyNarration } from './journey-narration-validation';

const root = path.resolve(import.meta.dirname, '../../artifacts/feelings-match-game');
const { manifest } = await validateJourneyNarration();
const samples = (['ar', 'en'] as const).flatMap(locale => [
  manifest[locale].tutorials[0],
  manifest[locale].levels[0][0],
  manifest[locale].levels[1][2],
  manifest[locale].levels[3][5],
  manifest[locale].levels[4][9],
].map(entry => ({ locale, entry })));
const requestedFile = process.argv[2];
const selectedSamples = samples.filter(({ entry }) => !requestedFile || entry.file === requestedFile);

if (requestedFile && selectedSamples.length === 0) {
  throw new Error(`The requested file is not one of the optional audio-check samples: ${requestedFile}`);
}

for (const { locale, entry } of selectedSamples) {
  const heard = await speechToText(
    await readFile(path.join(root, 'public/narration', entry.file)),
    'mp3',
  );
  const script = locale === 'ar' ? /[\u0600-\u06ff]/ : /[a-zA-Z]/;
  if (!script.test(heard)) throw new Error(`Wrong language in ${entry.file}: ${heard}`);
  console.log(`${entry.file}\n  expected: ${entry.text}\n  heard:    ${heard}`);
}
