/**
 * Records Kiko's instructions for Bab 1 of every world as MP3 files, for every age.
 * Also writes src/data/narration-age-clips.json, which tells the game where an age has its own clip.
 * Needs Python with `edge-tts` (pip install edge-tts), `ffmpeg` on PATH, and an internet connection.
 * Only lines whose words changed are recorded again. Pass --force to redo all of them.
 * After changing clips, raise CACHE_NAME in public/sw.js so installed apps fetch them.
 */
import { execFile, spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { createInterface } from "node:readline";
import { promisify } from "node:util";
import { getAgeClips, getNarrationLines } from "./narration-lines";

const run = promisify(execFile);
const TRIM = "silenceremove=start_periods=1:start_threshold=-45dB";
const FILTER = `${TRIM},areverse,${TRIM},areverse,apad=pad_dur=0.15,loudnorm=I=-16:TP=-1.5:LRA=11`;

// One Python process speaks every line, because loading edge-tts takes several seconds.
const SPEAK = `
import asyncio, json, sys
import edge_tts

async def main():
    limit = asyncio.Semaphore(8)
    async def speak(job):
        async with limit:
            for attempt in range(3):
                try:
                    voice = edge_tts.Communicate(job["text"], voice="id-ID-GadisNeural", pitch="+35Hz", rate="-4%")
                    await asyncio.wait_for(voice.save(job["file"]), 30)
                    print(job["clip"], flush=True)
                    return
                except Exception as error:
                    print(job["clip"], repr(error), file=sys.stderr, flush=True)
    await asyncio.gather(*map(speak, json.loads(sys.stdin.buffer.read().decode("utf-8"))))

asyncio.run(main())
`;

const outDir = join(process.cwd(), "public/audio/narration");
const manifestPath = join(outDir, "manifest.json");
const lines = getNarrationLines();

async function main() {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(process.cwd(), "src/data/narration-age-clips.json"), `${JSON.stringify(getAgeClips(), null, 1)}\n`);
  const recorded: Record<string, string> = existsSync(manifestPath)
    ? JSON.parse(readFileSync(manifestPath, "utf8"))
    : {};
  const force = process.argv.includes("--force");
  const queue = Object.keys(lines).filter((clip) =>
    force || recorded[clip] !== lines[clip] || !existsSync(join(outDir, basename(clip))));
  const saveManifest = () => {
    const current = Object.keys(lines).filter((clip) => clip in recorded).map((clip) => [clip, recorded[clip]]);
    const text = `${JSON.stringify(Object.fromEntries(current), null, 2)}\n`;
    for (let attempt = 1; ; attempt++) {
      try {
        writeFileSync(manifestPath, text);
        return;
      } catch (error) {
        // On Windows a virus scanner or file watcher can hold the file for a moment.
        if (attempt === 20) throw error;
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
      }
    }
  };

  const done = new Set<string>();
  if (queue.length) {
    const work = mkdtempSync(join(tmpdir(), "logiko-narration-"));
    const python = spawn(process.env.PYTHON ?? "python", ["-c", SPEAK], { stdio: ["pipe", "pipe", "inherit"] });
    // Levels that share the same words share one recording.
    const sources = new Map<string, string[]>();
    for (const clip of queue) sources.set(lines[clip], [...(sources.get(lines[clip]) ?? []), clip]);
    python.stdin.end(JSON.stringify([...sources.values()].map(([clip]) => clip).map((clip) => ({ clip, text: lines[clip], file: join(work, basename(clip)) }))));
    const finish = async (clip: string) => {
      await run("ffmpeg", ["-v", "error", "-y", "-i", join(work, basename(clip)), "-af", FILTER, "-ar", "24000", "-ac", "1",
        "-b:a", "40k", "-map_metadata", "-1", join(outDir, basename(clip))]);
      for (const twin of sources.get(lines[clip])!) {
        if (twin !== clip) copyFileSync(join(outDir, basename(clip)), join(outDir, basename(twin)));
        recorded[twin] = lines[twin];
        done.add(twin);
      }
      // Saved after each clip so an interrupted run can continue where it stopped.
      saveManifest();
    };
    const encoders = Array.from({ length: 8 }, () => Promise.resolve());
    let turn = 0;
    for await (const clip of createInterface({ input: python.stdout })) {
      const slot = turn++ % encoders.length;
      encoders[slot] = encoders[slot].then(() => finish(clip)).catch((error) => console.error(clip, error));
    }
    await Promise.all(encoders);
    rmSync(work, { recursive: true, force: true });
  }

  for (const file of readdirSync(outDir)) {
    if (file.endsWith(".mp3") && !(`/audio/narration/${file}` in lines)) rmSync(join(outDir, file));
  }
  saveManifest();
  const failed = queue.filter((clip) => !done.has(clip));
  console.log(`${done.size} klip direkam, ${Object.keys(lines).length - queue.length} tidak berubah, ${failed.length} gagal.`);
  if (failed.length) {
    console.error(failed.join("\n"));
    process.exitCode = 1;
  }
}

void main();
