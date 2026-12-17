import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { levels } from '../../artifacts/feelings-match-game/src/journey-data';
import { englishLevels } from '../../artifacts/feelings-match-game/src/journey-en';
import { tutorials } from '../../artifacts/feelings-match-game/src/journey-tutorials';

const root = path.resolve(import.meta.dirname, '../../artifacts/feelings-match-game');
const manifestPath = path.join(root, 'src/journey-narration.json');
const narrationDirectory = path.join(root, 'public/narration');
const minimumFileSize = 1000;

type Locale = 'ar' | 'en';
type Entry = { text: string; file: string };
type LocaleManifest = { tutorials: Entry[]; levels: Entry[][] };
type Manifest = Record<Locale, LocaleManifest>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseEntry(value: unknown, location: string): Entry {
  if (!isRecord(value) || typeof value.text !== 'string' || typeof value.file !== 'string') {
    throw new Error(`Invalid narration entry at ${location}: expected text and file strings`);
  }
  if (Object.keys(value).some(key => key !== 'text' && key !== 'file')) {
    throw new Error(`Invalid narration entry at ${location}: unexpected fields`);
  }
  return { text: value.text, file: value.file };
}

function parseManifest(value: unknown): Manifest {
  if (!isRecord(value) || Object.keys(value).length !== 2 || !('ar' in value) || !('en' in value)) {
    throw new Error('Invalid narration index: expected exactly the ar and en locales');
  }

  const parsed = {} as Manifest;
  for (const locale of ['ar', 'en'] as const) {
    const localeData = value[locale];
    if (
      !isRecord(localeData) ||
      Object.keys(localeData).length !== 2 ||
      !Array.isArray(localeData.tutorials) ||
      !Array.isArray(localeData.levels)
    ) {
      throw new Error(`Invalid narration index for ${locale}: expected tutorials and levels arrays`);
    }

    parsed[locale] = {
      tutorials: localeData.tutorials.map((entry, index) =>
        parseEntry(entry, `${locale}.tutorials[${index}]`),
      ),
      levels: localeData.levels.map((level, levelIndex) => {
        if (!Array.isArray(level)) {
          throw new Error(`Invalid narration index at ${locale}.levels[${levelIndex}]: expected an array`);
        }
        return level.map((entry, questionIndex) =>
          parseEntry(entry, `${locale}.levels[${levelIndex}][${questionIndex}]`),
        );
      }),
    };
  }
  return parsed;
}

function expectedEntries(locale: Locale): LocaleManifest {
  const data = locale === 'ar' ? levels : englishLevels;
  const languageIndex = locale === 'ar' ? 0 : 1;

  return {
    tutorials: tutorials.map(step => ({
      text: `${step.title[languageIndex]}. ${step.body[languageIndex]}`,
      file: '',
    })),
    levels: data.map(level =>
      level.questions.map(question => ({
        text: question.prompt + (question.scene ? ` ${question.scene}` : ''),
        file: '',
      })),
    ),
  };
}

function assertFilePath(file: string, locale: Locale, location: string): void {
  if (!new RegExp(`^${locale}/[a-z0-9-]+\\.mp3$`).test(file)) {
    throw new Error(`Invalid narration file path at ${location}: ${file}`);
  }
}

export async function validateJourneyNarration(): Promise<{
  manifest: Manifest;
  uniqueFiles: string[];
  buttonCount: number;
}> {
  let rawManifest: unknown;
  try {
    rawManifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  } catch (error) {
    throw new Error(`Unable to read narration index at ${manifestPath}: ${(error as Error).message}`);
  }

  const manifest = parseManifest(rawManifest);
  const fileTexts = new Map<string, string>();
  const uniqueFiles = new Set<string>();
  let buttonCount = 0;

  for (const locale of ['ar', 'en'] as const) {
    const expected = expectedEntries(locale);
    const actual = manifest[locale];
    if (actual.tutorials.length !== expected.tutorials.length) {
      throw new Error(`Missing or extra ${locale} tutorial entries`);
    }
    if (actual.levels.length !== expected.levels.length) {
      throw new Error(`Missing or extra ${locale} levels`);
    }

    const groups = [
      { name: 'tutorial', expected: expected.tutorials, actual: actual.tutorials },
      ...expected.levels.map((entries, index) => ({
        name: `level ${index + 1}`,
        expected: entries,
        actual: actual.levels[index],
      })),
    ];

    for (const group of groups) {
      if (group.actual.length !== group.expected.length) {
        throw new Error(`Missing or extra ${locale} narration entries in ${group.name}`);
      }
      for (const [index, expectedEntry] of group.expected.entries()) {
        const entry = group.actual[index];
        const location = `${locale} ${group.name} ${index + 1}`;
        if (entry.text !== expectedEntry.text) {
          throw new Error(`Stale ${location}: narration index text does not match the source`);
        }
        assertFilePath(entry.file, locale, location);
        const previouslyIndexedText = fileTexts.get(entry.file);
        if (previouslyIndexedText !== undefined && previouslyIndexedText !== entry.text) {
          throw new Error(`Narration file ${entry.file} is assigned to different text entries`);
        }
        fileTexts.set(entry.file, entry.text);
        uniqueFiles.add(entry.file);
        buttonCount += 1;
      }
    }
  }

  for (const file of uniqueFiles) {
    let fileStats;
    try {
      fileStats = await stat(path.join(narrationDirectory, file));
    } catch (error) {
      throw new Error(`Missing narration file ${file}: ${(error as Error).message}`);
    }
    if (!fileStats.isFile() || fileStats.size < minimumFileSize) {
      throw new Error(`Narration file ${file} must be a regular file of at least ${minimumFileSize} bytes`);
    }
  }

  return { manifest, uniqueFiles: [...uniqueFiles], buttonCount };
}
