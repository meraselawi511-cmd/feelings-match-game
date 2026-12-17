import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { levels } from '../../artifacts/feelings-match-game/src/journey-data';
import { englishLevels } from '../../artifacts/feelings-match-game/src/journey-en';
import { tutorials } from '../../artifacts/feelings-match-game/src/journey-tutorials';

const root = path.resolve(import.meta.dirname, '../../artifacts/feelings-match-game');
type Entry = { text: string; file: string };
type Manifest = Record<'ar' | 'en', { tutorials: Entry[]; levels: Entry[][] }>;
const manifest = {} as Manifest;

for (const [locale, data, index] of [['ar', levels, 0], ['en', englishLevels, 1]] as const) {
  const unique = new Map<string, string>();
  const entry = (text: string, name: string): Entry => {
    let file = unique.get(text);
    if (!file) {
      file = `${locale}/${name}.mp3`;
      unique.set(text, file);
    }
    return { text, file };
  };
  manifest[locale] = {
    tutorials: tutorials.map((step, i) => entry(`${step.title[index]}. ${step.body[index]}`, `tutorial-${i + 1}`)),
    levels: data.map((level, li) => level.questions.map((question, qi) =>
      entry(question.prompt + (question.scene ? ` ${question.scene}` : ''), `level-${li + 1}-stage-${qi + 1}`))),
  };
}
await mkdir(path.join(root, 'public/narration'), { recursive: true });
const manifestPath = path.join(root, 'src/journey-narration.json');
try {
  const previous = JSON.parse(await readFile(manifestPath, 'utf8')) as Manifest;
  for (const locale of ['ar', 'en'] as const) {
    const oldEntries = [...previous[locale].tutorials, ...previous[locale].levels.flat()];
    const newEntries = [...manifest[locale].tutorials, ...manifest[locale].levels.flat()];
    for (const entry of newEntries) {
      const old = oldEntries.find(candidate => candidate.file === entry.file);
      if (old && old.text !== entry.text) await unlink(path.join(root, 'public/narration', entry.file)).catch(() => {});
    }
  }
} catch { /* No previous manifest. */ }
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');