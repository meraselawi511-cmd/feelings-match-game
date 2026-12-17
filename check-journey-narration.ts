import { validateJourneyNarration } from './journey-narration-validation';

const { uniqueFiles, buttonCount } = await validateJourneyNarration();
console.log(`Verified ${uniqueFiles.length} narration files cover all ${buttonCount} narration buttons.`);