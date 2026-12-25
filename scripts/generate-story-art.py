"""
Draws the picture of every card in Urutan Cerita with an image model behind a local 9Router.

  python scripts/generate-story-art.py            levels that have no pictures yet
  python scripts/generate-story-art.py 1-25 40    only these levels (drawn again)
  python scripts/generate-story-art.py --recut    cut the saved sheets again without drawing

Needs Pillow and the environment variable NINEROUTER_KEY (never write the key in a file).
One sheet is drawn per level, so Kiko, the clothes and the props stay the same from card to card.
The sheet is cut into public/images/story/<level>-<card>.webp; cards are numbered steps first, then distractors.
"""
import base64, io, json, os, re, subprocess, sys, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/images/story"
SHEETS = ROOT / "build/art/story"
LIST = ROOT / "src/data/story-art.json"
URL = os.environ.get("NINEROUTER_URL", "http://localhost:20128") + "/v1/images/generations?response_format=binary"
MODEL = os.environ.get("STORY_ART_MODEL", "cx/gpt-image-2.6-flare")
WORKERS = int(os.environ.get("STORY_ART_WORKERS", "4"))
CARD = 384
MAX_WAIT = int(os.environ.get("STORY_ART_MAX_WAIT", "3600"))

STYLE = (
    "Premium children's picture-book art for a paid mobile game: polished 2.5D storybook toybox rendering, soft warm light, "
    "rich saturated colours, clean cocoa-brown outlines, simple uncluttered background that shows the place. "
)


def api_key():
    key = os.environ.get("NINEROUTER_KEY")
    if not key and sys.platform == "win32":
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as env:
                key = winreg.QueryValueEx(env, "NINEROUTER_KEY")[0]
        except FileNotFoundError:
            pass
    if not key:
        sys.exit("NINEROUTER_KEY belum diatur.")
    return key.strip()


def load_levels():
    code = 'import {STORY_LIBRARY} from "./src/data/levels/story-library"; console.log(JSON.stringify(STORY_LIBRARY))'
    entry = ROOT / "build/art/levels.ts"
    entry.parent.mkdir(parents=True, exist_ok=True)
    entry.write_text(code.replace("./src", "../../src"), encoding="utf8")
    cli = next(ROOT.glob("node_modules/.pnpm/jiti@*/node_modules/jiti/lib/jiti-cli.mjs"))
    env = {**os.environ, "JITI_ALIAS": json.dumps({"@": (ROOT / "src").as_posix()})}
    return json.loads(subprocess.run(["node", str(cli), str(entry)], capture_output=True, check=True, env=env).stdout)


def grid(count):
    if count <= 4: return 2, 2, "1024x1024"
    if count <= 6: return 3, 2, "1536x1024"
    return 3, 3, "1536x1536"


def prompt_for(level, cards, columns, rows):
    panels = " ".join(f"Panel {i + 1}: \"{text}\"." for i, text in enumerate(cards))
    spare = columns * rows - len(cards)
    return (
        f"{STYLE}Draw one picture sheet: a strict grid of {columns} columns and {rows} rows of equal square panels that fill the whole canvas, "
        f"separated by straight plain white gutters. Every panel is a full scene with its own background. "
        f"The sheet belongs to the Indonesian children's story \"{level['title']}\". Panels in reading order (left to right, top to bottom), described in Indonesian: {panels} "
        + (f"Leave the last {spare} panel(s) plain white. " if spare else "")
        + "Show exactly the action or state of each description, large and in the middle, so that a 5 year old who cannot read can tell the panels apart and see which happens earlier. "
        "Objects keep the same shape and colour in all panels. Whenever a person would do the action, the child is Kiko, the small brown mouse-deer from the reference image, "
        "standing on two legs and using the front legs as hands, with the same green leaf at the neck; other named people are friendly animals. If the event happens to nature or to an object, show that and leave Kiko out or watching. "
        "Absolutely no text, letters, numbers, arrows, captions, frames or watermarks."
    )


quota = {"until": 0.0, "blocked_since": None}


def wait_for_quota():
    while (left := quota["until"] - time.time()) > 0:
        time.sleep(min(left, 15))


def pause(message):
    """Waits as long as the service asks. Gives up after MAX_WAIT without a single new picture."""
    now = time.time()
    quota["blocked_since"] = quota["blocked_since"] or now
    if now - quota["blocked_since"] > MAX_WAIT: return False
    parts = {unit: int(value) for value, unit in re.findall(r"(\d+)([hms])", message.partition("reset after")[2])}
    seconds = parts.get("h", 0) * 3600 + parts.get("m", 0) * 60 + parts.get("s", 0) or 120
    # The service names short pauses even when the plan is used up for hours, so ask less often as time passes.
    seconds = max(seconds, min((now - quota["blocked_since"]) / 2, 900))
    if quota["until"] < now:
        print(f"Kuota habis, coba lagi {seconds:.0f} detik lagi.", flush=True)
    quota["until"] = max(quota["until"], now + seconds + 5)
    return True


def draw(level, key, reference):
    cards = [*level["steps"], *level.get("distractors", [])]
    columns, rows, size = grid(len(cards))
    body = json.dumps({
        "model": MODEL, "prompt": prompt_for(level, cards, columns, rows), "size": size, "quality": "high",
        "background": "opaque", "output_format": "png", "images": [reference],
    }).encode()
    attempt = 0
    while attempt < 3:
        wait_for_quota()
        try:
            request = urllib.request.Request(URL, body, {"Content-Type": "application/json", "Authorization": f"Bearer {key}"})
            data = urllib.request.urlopen(request, timeout=300).read()
            sheet = Image.open(io.BytesIO(data)).convert("RGB")
            break
        except urllib.error.HTTPError as error:
            message = error.read().decode("utf8", "replace")[:200]
            if error.code in (401, 403):
                print(level["id"], error.code, message, file=sys.stderr, flush=True)
                return False
            if error.code == 429:
                # The quota is used up: every worker waits, and this level does not lose an attempt.
                if not pause(message): return False
                continue
            print(level["id"], error.code, message, file=sys.stderr, flush=True)
        except Exception as error:
            print(level["id"], repr(error), file=sys.stderr, flush=True)
        attempt += 1
        time.sleep(10 * attempt)
    else:
        return False
    quota["blocked_since"] = None
    SHEETS.mkdir(parents=True, exist_ok=True)
    sheet.save(SHEETS / f"{level['id']}.png")
    cut(level["id"], sheet, len(cards), columns, rows)
    return True


def borders(sheet, count, columns, rows):
    """Where the panels start and end. The model draws the gutters a little off, so look for the white lines."""
    small = sheet.convert("L")

    def gutter(expected, span, line):
        """First and last white line close to where a gutter should be."""
        white = [at for at in range(round(expected - span * 0.12), round(expected + span * 0.12)) if line(at) > 0.9]
        return (white[0], white[-1] + 1) if white else (round(expected), round(expected))

    width, height = sheet.width / columns, sheet.height / rows
    filled = min(count, columns)

    def row_line(y): return sum(small.getpixel((x, y)) > 236 for x in range(0, round(width * filled), 6)) * 6 / (width * filled)

    def column_line(x): return sum(small.getpixel((x, y)) > 236 for y in range(0, round(height), 6)) * 6 / height

    across = [(0, 0), *(gutter(width * i, width, column_line) for i in range(1, columns)), (sheet.width, sheet.width)]
    down = [(0, 0), *(gutter(height * i, height, row_line) for i in range(1, rows)), (sheet.height, sheet.height)]
    return across, down


def cut(level_id, sheet, count, columns, rows):
    OUT.mkdir(parents=True, exist_ok=True)
    across, down = borders(sheet, count, columns, rows)
    for index in range(count):
        column, row = index % columns, index // columns
        x0, x1, y0, y1 = across[column][1], across[column + 1][0], down[row][1], down[row + 1][0]
        side = min(x1 - x0, y1 - y0) * 0.95
        left, top = x0 + (x1 - x0 - side) / 2, y0 + (y1 - y0 - side) / 2
        card = sheet.crop(tuple(round(v) for v in (left, top, left + side, top + side)))
        card.resize((CARD, CARD), Image.LANCZOS).save(OUT / f"{level_id}-{index}.webp", quality=76, method=6)


def save_list(levels):
    ready = [level["id"] for level in levels
             if all((OUT / f"{level['id']}-{i}.webp").exists() for i in range(len(level["steps"]) + len(level.get("distractors", []))))]
    LIST.write_text(json.dumps(ready, separators=(",", ":")) + "\n", encoding="utf8")
    return set(ready)


def main():
    levels = load_levels()
    ready = save_list(levels)
    if "--recut" in sys.argv:
        for level in levels:
            path = SHEETS / f"{level.get('artId', level['id'])}.png"
            if path.exists():
                count = len(level["steps"]) + len(level.get("distractors", []))
                cut(path.stem, Image.open(path).convert("RGB"), count, *grid(count)[:2])
        return
    wanted = {n for arg in sys.argv[1:] for a, _, b in [arg.partition("-")] for n in range(int(a), int(b or a) + 1)}
    queue = [level for level in levels if (level["id"] in wanted if wanted else level["id"] not in ready)]
    key = api_key()
    image = io.BytesIO()
    Image.open(ROOT / "public/mascots/kiko/kiko-menyapa.webp").convert("RGBA").save(image, "PNG")
    reference = "data:image/png;base64," + base64.b64encode(image.getvalue()).decode()

    saving = threading.Lock()

    def job(level):
        started = time.time()
        done = draw(level, key, reference)
        if done:
            with saving: save_list(levels)
        print(level["id"], "ok" if done else "GAGAL", f"{time.time() - started:.0f} dtk", flush=True)
        return done

    with ThreadPoolExecutor(WORKERS) as pool:
        results = list(pool.map(job, queue))
    save_list(levels)
    print(f"{sum(results)} level digambar, {len(results) - sum(results)} gagal.")
    sys.exit(0 if all(results) else 1)


main()
