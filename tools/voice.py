#!/usr/bin/env python3
"""Record the newest Pax edition with a free, natural AI voice (Kokoro). No API key and no per-story cost.

CAP: the top 2 stories of each edition, plus the daily Reflection. At most 7 recordings a day per voice.
Audio goes to the `audio` branch, which is replaced each time and keeps 2 days, so storage never grows.
Run it again until it prints DONE; it stops itself after about 8 minutes and picks up where it left off.
"""
import datetime, hashlib, json, pathlib, re, shutil, subprocess, sys, tempfile, time, urllib.request

CAP = 2          # stories voiced per edition
KEEP_DAYS = 2    # days of audio kept online
BUDGET = 8 * 60  # seconds per run
VOICES = {"marin": "af_heart", "cedar": "am_michael"}  # site voice id -> Kokoro voice (Woman, Man)
ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = pathlib.Path.home() / ".cache" / "pax-voice"
URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
MODEL = {"kokoro-v1.0.onnx": "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5", "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d"}

def git(*a, cwd=ROOT, **k):
    return subprocess.run(["git", *a], cwd=cwd, check=True, capture_output=True, text=True, **k).stdout.strip()

def engine():
    try:
        import kokoro_onnx  # noqa
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--break-system-packages", "kokoro-onnx"], check=True)
    from kokoro_onnx import Kokoro
    CACHE.mkdir(parents=True, exist_ok=True)
    for name, want in MODEL.items():
        f = CACHE / name
        if not f.exists():
            urllib.request.urlretrieve(URL + name, f)
        if hashlib.sha256(f.read_bytes()).hexdigest() != want:
            f.unlink(); sys.exit(f"{name}: checksum mismatch, nothing recorded")
    return Kokoro(str(CACHE / "kokoro-v1.0.onnx"), str(CACHE / "voices-v1.0.bin"))

def script(x, n):
    t = [x["h"].rstrip(".") + ".", x["d"], *x["b"]]
    if n == 0 and x.get("q"): t.append("To sit with. " + x["q"])
    if n and x.get("w"): t.append("Why it matters. " + x["w"])
    if n and x.get("x"): t.append("What to watch. " + x["x"])
    return [re.sub(r"^## (.*?)\.?$", r"\1.", p.strip()) for p in t if p and p.strip()]

def record(k, paras, voice, out):
    import numpy as np
    parts, rate = [], 24000
    for i, p in enumerate(paras):
        a, rate = k.create(p, voice=voice, speed=0.96, lang="en-us")
        parts += [a, np.zeros(int(rate * (0.8 if i == 0 or len(p) < 60 else 0.5)), dtype=a.dtype)]
    pcm = (np.clip(np.concatenate(parts), -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
                    "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "24000", "-b:a", "48k", str(out)], input=pcm, check=True)

def main():
    t0 = time.time()
    ed = json.loads((ROOT / "data/feed.json").read_text())["editions"][0]
    jobs = [(n, s) for n, s in enumerate(ed["stories"][:CAP], 1)]
    if ed.get("reflection"): jobs.append((0, ed["reflection"]))
    tmp = pathlib.Path(tempfile.mkdtemp())
    have = git("ls-remote", "--heads", "origin", "audio")
    if have:
        git("fetch", "-q", "--depth", "1", "origin", "+audio:refs/remotes/origin/audio")
        tar = subprocess.run(["git", "archive", "origin/audio"], cwd=ROOT, check=True, capture_output=True).stdout
        subprocess.run(["tar", "x", "-C", str(tmp)], input=tar, check=True)
    today = datetime.date.fromisoformat(ed["date"])
    for f in tmp.glob("*.mp3"):
        d = datetime.datetime.strptime(f.name[:8], "%Y%m%d").date()
        if (today - d).days >= KEEP_DAYS: f.unlink()
    # A redone edition keeps its id, so the text's fingerprint is part of the file name.
    todo, wanted = [], set()
    for site, voice in VOICES.items():
        for n, x in jobs:
            paras = script(x, n); tag = hashlib.sha256("\n".join(paras).encode()).hexdigest()[:8]
            f = tmp / f"{ed['id']}_{n}_{site}_{tag}.mp3"; wanted.add(f.name)
            if not f.exists(): todo.append((f, paras, voice))
    for f in tmp.glob(ed["id"] + "_*.mp3"):
        if f.name not in wanted: f.unlink()
    left = len(todo)
    if todo:
        k = engine(); longest = 0
        for f, paras, voice in todo:
            if longest and time.time() - t0 + longest > BUDGET: break
            s = time.time(); record(k, paras, voice, f); longest = max(longest, time.time() - s); left -= 1
            print("recorded", f.name, round(f.stat().st_size / 1e6, 2), "MB", round(time.time() - s), "s", flush=True)
        index = {}
        for f in sorted(tmp.glob("*.mp3")):
            e, n, site, _ = f.stem.split("_"); index.setdefault(f"{e}_{n}", {})[site] = f.name
        (tmp / "index.json").write_text(json.dumps(index, indent=1))
        git("init", "-q", "-b", "audio", cwd=tmp); git("add", "-A", cwd=tmp)
        git("-c", "user.name=Pax", "-c", "user.email=noreply@anthropic.com", "commit", "-qm", f"Audio for {ed['id']}", cwd=tmp)
        git("fetch", "-q", str(tmp), "+audio:refs/heads/audio-new"); git("push", "-q", "--force", "origin", "audio-new:audio")
        git("branch", "-D", "audio-new")
    shutil.rmtree(tmp)
    print("DONE" if not left else f"{left} left: run this again")

if __name__ == "__main__":
    main()
