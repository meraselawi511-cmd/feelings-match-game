"""Offline-only neural voice generation; never called by the running game.

Run the manifest builder first:
  pnpm --filter @workspace/scripts exec tsx tools/journey-narration-manifest.ts
Then run: python scripts/tools/generate-journey-narration.py
"""
import asyncio
import json
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[2] / "artifacts/feelings-match-game"
MANIFEST = json.loads((ROOT / "src/journey-narration.json").read_text())
VOICES = {"ar": "ar-SA-ZariyahNeural", "en": "en-US-JennyNeural"}


async def main():
    semaphore = asyncio.Semaphore(3)
    jobs = {
        (locale, entry["file"]): entry["text"]
        for locale, data in MANIFEST.items()
        for entry in data["tutorials"] + [q for level in data["levels"] for q in level]
    }

    async def generate(locale, file, text):
        destination = ROOT / "public/narration" / file
        destination.parent.mkdir(parents=True, exist_ok=True)
        # Rebuild when the manifest changes: don't reuse an old clip for new text.
        if destination.exists() and destination.stat().st_size > 1000:
            return
        async with semaphore:
            for attempt in range(3):
                try:
                    spoken_text = text.replace("ستسمع اسمه", "ستسمع اِسْمَهُ") if locale == "ar" else text
                    await edge_tts.Communicate(spoken_text, VOICES[locale], rate="-10%").save(str(destination))
                    if destination.stat().st_size < 1000:
                        raise ValueError(f"Empty recording: {file}")
                    print(f"Saved {file}", flush=True)
                    return
                except Exception:
                    destination.unlink(missing_ok=True)
                    if attempt == 2:
                        raise
                    await asyncio.sleep(2 ** attempt)

    await asyncio.gather(*(generate(locale, file, text) for (locale, file), text in jobs.items()))
    print(f"Completed {len(jobs)} recordings")


if __name__ == "__main__":
    asyncio.run(main())