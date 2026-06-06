# 🚀 ONE-DAY MVP CHECKLIST
## URL → Linear-style Launch Video Generator

> **Ek din ka target:** User URL daale → Premium MP4 video mile.
> Checklist ko top-to-bottom follow karo. Ek step complete hone par ✅ karo.

---

## ⚙️ TECH STACK (Locked — PRD v1.0)

| Layer | Tool |
|---|---|
| Frontend | Next.js (TypeScript, App Router) |
| Backend | Python Flask |
| Crawler | Playwright (Python) |
| AI | Google Gemini `gemini-2.5-flash` |
| TTS | `edge-tts` (Python) |
| Video Compositor | Remotion (Node subprocess se trigger) |
| Video Muxing | `ffmpeg-python` |
| Storage | Local — `backend/jobs/{jobId}/` |

---

## 📋 PRE-START (15 min)

### Environment Verify Karo
- [x] Node.js 18+ hai: `node -v`
- [x] Python 3.11+ hai: `python3 --version`
- [x] `ffmpeg` system mein hai: `ffmpeg -version`
- [x] Google Gemini API key haath mein rakho (`GEMINI_API_KEY`)
- [x] 2 terminal windows open karo — ek frontend ke liye, ek backend ke liye
- [x] Root folder banao: `mkdir launch-video-ai && cd launch-video-ai`

---

## 🏗️ STEP 1 — PROJECT STRUCTURE SETUP (15 min)

### Root Level Structure Banao
- [x] `mkdir frontend` karo
- [x] `mkdir backend` karo

### Verify Final Structure (aage ka kaam karke aana chahiye)
```
launch-video-ai/
├── frontend/                        ← Next.js app
│   ├── app/
│   │   └── page.tsx
│   ├── components/
│   │   └── VideoPlayer.tsx
│   └── package.json
│
└── backend/                         ← Flask app
    ├── app.py                       ← Flask entry point
    ├── pipeline/
    │   ├── __init__.py
    │   ├── crawler.py               ← Playwright
    │   ├── ai.py                    ← Gemini
    │   ├── tts.py                   ← edge-tts
    │   ├── compositor.py            ← Remotion subprocess trigger
    │   └── renderer.py              ← ffmpeg-python
    ├── remotion/                    ← Remotion project (Node)
    │   ├── package.json
    │   ├── remotion.config.ts
    │   ├── src/
    │   │   ├── Root.tsx
    │   │   ├── Video.tsx
    │   │   └── scenes/
    │   │       ├── HeroScene.tsx
    │   │       ├── FeatureScene.tsx
    │   │       ├── BenefitScene.tsx
    │   │       └── CTAScene.tsx
    ├── jobs/                        ← ephemeral per-job storage
    ├── requirements.txt
    └── .env
```
- [x] Upar wali structure ka mental map clear hai

---

## 🖥️ STEP 2 — FRONTEND SETUP (20 min)

### Next.js Project Create Karo
- [x] `cd frontend`
- [x] `npx create-next-app@latest . ` run karo:
  - TypeScript: **Yes**
  - ESLint: **Yes**
  - Tailwind: **Yes**
  - App Router: **Yes**
  - baki default
- [x] `npm install` verify karo

### Frontend ke liye Koi Extra Package Nahi
> Frontend sirf ek form aur video player hai. Koi heavy dependency nahi.

### Environment File Banao
- [x] `frontend/.env.local` banao:
  ```
  NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
  ```

### `app/page.tsx` — Main UI
- [x] `"use client"` top pe
- [x] States banao:
  ```ts
  const [url, setUrl] = useState("")
  const [status, setStatus] = useState<"idle"|"processing"|"done"|"error">("idle")
  const [step, setStep] = useState("")   // "Crawling...", "Analyzing..." etc
  const [videoUrl, setVideoUrl] = useState("")
  const [error, setError] = useState("")
  ```
- [x] `<input>` field — URL input
- [x] "Generate Video" `<button>`
- [x] `handleGenerate()` function:
  ```ts
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url })
  })
  const data = await res.json()
  setVideoUrl(data.video_url)
  ```

### 4 UI States Implement Karo
- [x] **Idle:** Input + button dikhao
- [x] **Processing:** Spinner + current step text dikhao (e.g. "Crawling website...")
- [x] **Done:** `<video controls>` + download button dikhao
- [x] **Error:** Red error message + "Try Again" button

### Progress Polling (Simple Version)
- [x] Backend se `job_id` lo response mein
- [x] Har 3 seconds pe `GET /api/status/{job_id}` poll karo
- [x] Step text update karo jab tak `status === "done"`

### Quick Check
- [x] `npm run dev` karo
- [x] `localhost:3000` pe page opens
- [x] Form dikh raha hai
- [x] Dark background kaam kar raha hai

---

## 🐍 STEP 3 — BACKEND (FLASK) SETUP (20 min)

### Python Virtual Environment
- [x] `cd backend`
- [x] `python3 -m venv venv` karo
- [x] Activate karo:
  - Mac/Linux: `source venv/bin/activate`
  - Windows: `venv\Scripts\activate`
- [x] Terminal mein `(venv)` dikh raha hai confirm karo

### `requirements.txt` Banao
- [x] File create karo `backend/requirements.txt`:
  ```
  flask
  flask-cors
  playwright
  google-generativeai
  edge-tts
  ffmpeg-python
  python-dotenv
  ```
- [x] `pip install -r requirements.txt` run karo
- [x] `playwright install chromium` run karo

### `.env` File Banao
- [x] `backend/.env` banao:
  ```
  GEMINI_API_KEY=your_key_here
  ```

### `pipeline/__init__.py` Banao
- [x] Empty file create karo (package ke liye)

### `jobs/` Folder Banao
- [x] `mkdir backend/jobs` karo
- [x] `backend/jobs/.gitkeep` banao

### `app.py` — Flask Entry Point
- [x] File banao `backend/app.py`:
  ```python
  from flask import Flask
  from flask_cors import CORS
  app = Flask(__name__)
  CORS(app, origins=["http://localhost:3000"])
  ```
- [x] `/api/generate` POST route stub banao (sirf `{"status": "ok"}` return karo abhi)
- [x] `/api/status/<job_id>` GET route stub banao
- [x] `if __name__ == "__main__": app.run(port=5000, debug=True)` add karo

### Quick Check
- [x] `python app.py` run karo
- [x] `localhost:5000` kaam karta hai
- [x] `curl -X POST localhost:5000/api/generate` se response aata hai

---

## 🕷️ STEP 4 — CRAWLER (25 min)

### `pipeline/crawler.py` Banao

- [x] Imports:
  ```python
  import asyncio, json, os
  from playwright.async_api import async_playwright
  ```
- [x] `async def crawl_site(url: str, job_dir: str) -> dict:` function banao

### Browser Logic
- [x] `async_playwright()` se browser launch karo
- [x] `browser.new_page()` karo
- [x] Viewport set karo: `page.set_viewport_size({"width": 1280, "height": 720})`
- [x] Navigate karo: `page.goto(url, wait_until="networkidle", timeout=30000)`
- [x] 2 second wait: `asyncio.sleep(2)`

### Data Extract Karo
- [x] Page title: `page.title()`
- [x] Meta description: `page.locator('meta[name="description"]').get_attribute("content")`
- [x] H1 headings: `page.locator("h1").all_inner_texts()`
- [x] H2 headings: `page.locator("h2").all_inner_texts()` (first 5)
- [x] Body text: `page.locator("body").inner_text()` → pehle 3000 chars trim karo
- [x] Screenshot: `page.screenshot(path=f"{job_dir}/site.png", full_page=True)`
- [x] `browser.close()` finally mein

### `page_data.json` Save Karo
```python
data = {
  "title": title,
  "meta_description": meta,
  "headings": h1s + h2s,
  "body_text": body[:3000],
  "screenshot_path": f"{job_dir}/site.png"
}
with open(f"{job_dir}/page_data.json", "w") as f:
    json.dump(data, f)
```
- [x] Upar wala logic implement karo
- [x] Return karo `data` dict

### Error Handling
- [x] Timeout (30s) pe meaningful error raise karo
- [x] Screenshot fail hone pe continue karo (screenshot optional hai)
- [x] Invalid URL pe `ValueError` raise karo

---

## 🧠 STEP 5 — AI LAYER / GEMINI (30 min)

### `pipeline/ai.py` Banao

- [x] Imports:
  ```python
  import google.generativeai as genai
  import json, os
  from dotenv import load_dotenv
  load_dotenv()
  ```
- [x] Client configure karo:
  ```python
  genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
  model = genai.GenerativeModel("gemini-2.5-flash")
  ```

### Step 1: Website Understanding Function
- [x] `def understand_website(page_data: dict, job_dir: str) -> dict:` banao
- [x] Prompt mein ye fields maango:
  ```
  product_name, tagline, target_audience,
  features (top 2-3), tone, cta_text, positioning
  ```
- [x] Prompt mein explicitly likho: **"Return ONLY valid JSON. No markdown. No explanation."**
- [x] `model.generate_content(prompt)` call karo
- [x] Response se JSON parse karo:
  ```python
  text = response.text.strip()
  text = text.replace("```json", "").replace("```", "").strip()
  understanding = json.loads(text)
  ```
- [x] `understanding.json` save karo `job_dir` mein
- [x] Return karo `understanding` dict

### Step 2: Storyboard Generation Function
- [x] `def generate_storyboard(understanding: dict, job_dir: str) -> dict:` banao
- [x] Prompt mein 4 fixed scenes ke liye copy maango:

  | Scene | Kya maango |
  |---|---|
  | `hero` | headline (≤8 words), subtitle (≤12 words), narration |
  | `feature` | feature headline, 1-sentence explanation, narration |
  | `benefit` | "why it matters" headline, 2 bullet points, narration |
  | `cta` | closing headline, cta button text, narration |

- [x] Style instructions add karo: "minimal, premium, dark, Linear-inspired"
- [x] Narration pacing: "~120 WPM, calm and professional tone"
- [x] "Return ONLY valid JSON" again explicitly likho
- [x] Expected schema:
  ```json
  {
    "scenes": [
      {
        "id": 1,
        "type": "hero",
        "headline": "...",
        "subtitle": "...",
        "narration": "...",
        "duration_seconds": 7
      }
    ]
  }
  ```
- [x] Response parse karo (same cleanup as above)
- [x] `storyboard.json` save karo `job_dir` mein
- [x] Return karo `storyboard` dict

### Edge Cases
- [x] Gemini rate limit pe retry logic (3 attempts, 2s gap)
- [x] JSON parse fail pe raw response log karo aur error raise karo
- [x] `understanding.json` aur `storyboard.json` dono disk pe save ho rahe hain verify karo

---

## 🎙️ STEP 6 — VOICE GENERATION (20 min)

### `pipeline/tts.py` Banao

- [x] Imports:
  ```python
  import asyncio, os, edge_tts
  ```
- [x] `async def generate_voice(storyboard: dict, job_dir: str) -> str:` banao

### Narration Script Prepare Karo
- [x] Sabhi scenes ki narration join karo:
  ```python
  scenes = storyboard["scenes"]
  narration = ". ".join(s["narration"] for s in scenes)
  ```
- [x] Empty narration check karo

### Edge TTS Call
- [x] Voice: `en-US-AndrewNeural` (calm, professional — Linear vibe)
- [x] Output path: `f"{job_dir}/voice.mp3"`
- [x] TTS save karo:
  ```python
  communicate = edge_tts.Communicate(narration, "en-US-AndrewNeural")
  await communicate.save(output_path)
  ```
- [x] Return karo `output_path`

### Sync Wrapper Banao (Flask ke liye)
- [x] Flask sync context se async call karne ke liye:
  ```python
  def generate_voice_sync(storyboard, job_dir):
      return asyncio.run(generate_voice(storyboard, job_dir))
  ```

### Error Handling
- [x] File save hone ke baad exist karta hai check karo
- [x] Network error pe fallback: silent video (voice skip karo, continue karo)

---

## 🎬 STEP 7 — REMOTION PROJECT SETUP (40 min)

> **Ye Python backend ke andar ek alag Node project hai.**
> Flask isko subprocess se trigger karega.

### Remotion Node Project Banao
- [x] `cd backend/remotion`
- [x] `npm init -y` karo
- [x] Install karo:
  ```
  npm install remotion @remotion/cli @remotion/renderer react react-dom
  npm install -D typescript @types/react @types/react-dom
  ```
- [x] `remotion.config.ts` banao:
  ```ts
  import { Config } from "@remotion/cli/config"
  Config.setVideoImageFormat("jpeg")
  Config.setOverwriteOutput(true)
  ```
- [x] `tsconfig.json` banao (basic React tsconfig)

### Design Tokens — `src/theme.ts`
- [x] File banao:
  ```ts
  export const theme = {
    bg: "#0A0A0A",
    bgSecondary: "#111113",
    text: "#FFFFFF",
    textMuted: "#A1A1AA",
    textDim: "#71717A",
    accent: "#6366F1",
    fontFamily: "Inter, system-ui, sans-serif",
  }
  ```

### `src/scenes/HeroScene.tsx`
- [x] Props: `{ headline, subtitle, screenshotPath }`
- [x] Background: `theme.bg`
- [x] Screenshot image: slow zoom
  - `scale: interpolate(frame, [0, durationInFrames], [1.0, 1.06])`
- [x] Headline fade in: `opacity: interpolate(frame, [10, 40], [0, 1])`
- [x] Subtitle fade in: `opacity: interpolate(frame, [25, 55], [0, 1])`
- [x] Subtle glow: `filter: "drop-shadow(0 0 40px rgba(99,102,241,0.3))"`
- [x] Duration: configurable via props (default 7s = 210 frames @ 30fps)

### `src/scenes/FeatureScene.tsx`
- [x] Props: `{ headline, subtitle, screenshotPath }`
- [x] Screenshot: slight pan (translateX: `interpolate(frame, [0, 300], [0, -30])`)
- [x] Floating card: glassmorphism
  ```css
  background: rgba(255,255,255,0.05)
  backdrop-filter: blur(10px)
  border: 1px solid rgba(255,255,255,0.08)
  ```
- [x] Card slide in: `translateX: interpolate(frame, [15, 45], [50, 0])`
- [x] Duration: 8–10s

### `src/scenes/BenefitScene.tsx`
- [x] Props: `{ headline, bullets: string[] }`
- [x] Gradient background (dark → darker)
- [x] Headline stagger fade in
- [x] 2 bullet points: staggered `opacity` animation (frame 20, frame 35)
- [x] Duration: 8–10s

### `src/scenes/CTAScene.tsx`
- [x] Props: `{ headline, ctaText }`
- [x] Pure dark background
- [x] Headline: large, centered, scale in from 0.95 to 1
- [x] CTA pill button: `border: 1px solid rgba(255,255,255,0.15)`, fade in
- [x] Subtle radial glow behind text
- [x] Duration: 5–7s

### `src/Video.tsx` — Main Composition
- [x] Props se `scenes` array lo (storyboard.json inject hoga)
- [x] Total frames calculate karo:
  ```ts
  const totalFrames = scenes.reduce((sum, s) => sum + s.duration_seconds * 30, 0)
  ```
- [x] `<Sequence>` map karo:
  ```tsx
  let offset = 0
  scenes.map((scene, i) => {
    const from = offset
    offset += scene.duration_seconds * 30
    return (
      <Sequence key={i} from={from} durationInFrames={scene.duration_seconds * 30}>
        {scene.type === "hero" && <HeroScene {...scene} />}
        {scene.type === "feature" && <FeatureScene {...scene} />}
        {scene.type === "benefit" && <BenefitScene {...scene} />}
        {scene.type === "cta" && <CTAScene {...scene} />}
      </Sequence>
    )
  })
  ```
- [x] `<Audio src={voicePath} />` add karo

### `src/Root.tsx` — Composition Register Karo
- [x] `registerRoot` import karo
- [x] Composition register karo:
  ```tsx
  <Composition
    id="LaunchVideo"
    component={MainVideo}
    durationInFrames={totalFrames}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{ scenes: [], voicePath: "" }}
  />
  ```

### Quick Visual Test
- [x] `npx remotion studio` run karo `backend/remotion/` se
- [x] Browser mein scenes preview hote hain
- [x] Animations smooth lag rahi hain

---

## 🎥 STEP 8 — COMPOSITOR + RENDERER (20 min)

### `pipeline/compositor.py` — Remotion Subprocess Trigger
- [x] Imports:
  ```python
  import subprocess, json, os
  ```
- [x] `def render_remotion(storyboard: dict, job_dir: str) -> str:` banao
- [x] `storyboard.json` job_dir mein already hai ensure karo
- [x] Remotion render command banao:
  ```python
  cmd = [
    "npx", "remotion", "render",
    "src/Root.tsx",              # entry point
    "LaunchVideo",               # composition ID
    f"{job_dir}/video_raw.mp4",  # output
    "--props", json.dumps({
      "scenes": storyboard["scenes"],
      "voicePath": f"{job_dir}/voice.mp3"
    })
  ]
  ```
- [x] Subprocess run karo:
  ```python
  result = subprocess.run(
    cmd,
    cwd="./remotion",   # remotion project directory
    capture_output=True,
    text=True,
    timeout=300         # 5 min timeout
  )
  ```
- [x] Return code check karo — non-zero pe error raise karo
- [x] Return karo `f"{job_dir}/video_raw.mp4"`

### `pipeline/renderer.py` — FFmpeg Audio Mux
- [x] Imports:
  ```python
  import ffmpeg, os
  ```
- [x] `def mux_audio_video(video_path: str, audio_path: str, output_path: str) -> str:` banao
- [x] ffmpeg-python se mux karo:
  ```python
  video = ffmpeg.input(video_path)
  audio = ffmpeg.input(audio_path)
  (
    ffmpeg
    .output(video, audio, output_path,
            vcodec="copy", acodec="aac",
            shortest=None)
    .overwrite_output()
    .run(quiet=True)
  )
  ```
- [x] Output file exist karta hai check karo
- [x] Return karo `output_path`

> **Note:** Agar Remotion render mein audio already hai toh ye step skip kar sakte ho. Dobara mux karne ki zaroorat nahi.

---

## ⚙️ STEP 9 — FLASK API ROUTES COMPLETE KARO (25 min)

### `app.py` — `/api/generate` Route
- [x] Pipeline functions import karo:
  ```python
  from pipeline.crawler import crawl_site
  from pipeline.ai import understand_website, generate_storyboard
  from pipeline.tts import generate_voice_sync
  from pipeline.compositor import render_remotion
  from pipeline.renderer import mux_audio_video
  ```
- [x] Job ID generate karo: `import uuid; job_id = str(uuid.uuid4())`
- [x] Job directory banao: `job_dir = f"./jobs/{job_id}"; os.makedirs(job_dir)`
- [x] Job status track karo (in-memory dict):
  ```python
  jobs = {}  # global dict — MVP ke liye enough
  ```

### Sequential Pipeline Flow
```python
jobs[job_id] = {"status": "crawling"}
page_data = asyncio.run(crawl_site(url, job_dir))

jobs[job_id] = {"status": "analyzing"}
understanding = understand_website(page_data, job_dir)

jobs[job_id] = {"status": "storyboard"}
storyboard = generate_storyboard(understanding, job_dir)

jobs[job_id] = {"status": "voice"}
voice_path = generate_voice_sync(storyboard, job_dir)

jobs[job_id] = {"status": "rendering"}
raw_video = render_remotion(storyboard, job_dir)

jobs[job_id] = {"status": "muxing"}
final_video = mux_audio_video(raw_video, voice_path, f"{job_dir}/final.mp4")

jobs[job_id] = {"status": "done", "video_path": final_video}
```
- [x] Upar wala flow implement karo
- [x] Return karo: `{"job_id": job_id}` immediately

### Background Thread Mein Chalao
- [x] `from threading import Thread` import karo
- [x] Pipeline ko alag thread mein run karo taaki request block na ho:
  ```python
  thread = Thread(target=run_pipeline, args=(url, job_id, job_dir))
  thread.start()
  return jsonify({"job_id": job_id})
  ```

### `/api/status/<job_id>` Route
- [x] `jobs[job_id]` return karo
- [x] Job na mile toh 404 return karo
- [x] `status === "done"` pe video URL bhi return karo:
  ```python
  {"status": "done", "video_url": f"/api/download/{job_id}"}
  ```

### `/api/download/<job_id>` Route
- [x] `jobs/{job_id}/final.mp4` serve karo
- [x] `flask.send_file()` use karo
- [x] `as_attachment=True` lagao download ke liye

### Error Handling
- [x] Har pipeline step try/except mein wrap karo
- [x] Error pe: `jobs[job_id] = {"status": "error", "message": str(e)}`
- [x] Frontend pe error propagate ho raha hai confirm karo

---

## 🔗 STEP 10 — END-TO-END TEST (20 min)

### Dono Servers Chalao
- [ ] Terminal 1: `cd backend && source venv/bin/activate && python app.py`
- [ ] Terminal 2: `cd frontend && npm run dev`
- [ ] Flask `localhost:5000` pe hai confirm karo
- [ ] Next.js `localhost:3000` pe hai confirm karo

### Test Run
- [ ] `localhost:3000` kholo
- [ ] Real SaaS URL daalo: `https://linear.app`
- [ ] "Generate Video" click karo
- [ ] Processing steps UI mein dikh rahe hain (Crawling... Analyzing... Rendering...)
- [ ] `backend/jobs/{job_id}/` folder mein files ban rahi hain check karo:
  - [ ] `site.png` bani
  - [ ] `page_data.json` bana
  - [ ] `understanding.json` bana
  - [ ] `storyboard.json` bana
  - [ ] `voice.mp3` bani
  - [ ] `final.mp4` bana

### Video Check
- [ ] Frontend pe video player appear hua
- [ ] Video play hoti hai
- [ ] Audio sun'ne aata hai
- [ ] 4 scenes hain (hero → feature → benefit → cta)
- [ ] Dark premium aesthetic hai
- [ ] Download button kaam karta hai

### 2 Aur URLs Test Karo
- [ ] `https://stripe.com` test karo
- [ ] `https://vercel.com` test karo
- [ ] Dono se alag alag copy generate hoti hai confirm karo

---

## 🐛 DEBUGGING GUIDE

| Problem | Fix |
|---|---|
| Playwright timeout | `timeout=60000` karo, slow sites ke liye |
| Gemini JSON parse fail | Raw response print karo, prompt mein JSON example add karo |
| edge-tts network error | Retry 3 times with 2s delay |
| Remotion subprocess fail | `result.stderr` print karo, `backend/remotion/` se manually test karo |
| FFmpeg error | `ffmpeg -version` check karo, path sahi hai verify karo |
| CORS error | Flask mein `CORS(app, origins=["http://localhost:3000"])` confirm karo |
| Job not found | `jobs` dict global hai aur thread-safe hai check karo |
| Frontend polling stuck | Status route manually hit karo: `curl localhost:5000/api/status/{id}` |

---

## ✅ FINAL QA (10 min)

### Functionality
- [ ] URL input → video output end-to-end kaam karta hai
- [ ] 4 scenes hain video mein
- [ ] Dark premium look hai (Linear-style)
- [ ] Video 20–45 seconds ka hai
- [ ] Voiceover sync ho raha hai (roughly)
- [ ] Download button kaam karta hai

### Basic UX
- [ ] Har processing step ka naam dikh raha hai UI mein
- [ ] Error state clearly dikhta hai with retry option
- [ ] Page crash nahi karta

### Code Quality (MVP ke liye enough)
- [ ] Koi hardcoded API key nahi hai
- [ ] `.env` aur `.env.local` dono `.gitignore` mein hain
- [ ] Python venv `requirements.txt` se recreate ho sakta hai

---

## 🚫 AAJ KE LIYE "NO" LIST

> Ye sab **kal** hoga. Aaj bilkul nahi.

- [ ] ~~Timeline / scene editor~~
- [ ] ~~Voice selection UI~~
- [ ] ~~Authentication~~
- [ ] ~~Database (kuch bhi)~~
- [ ] ~~Cloud storage~~
- [ ] ~~Caption sync~~
- [ ] ~~Multiple themes / brand kit~~
- [ ] ~~Vertical video~~
- [ ] ~~Deploy to production~~
- [ ] ~~PDF / repo / ecommerce support~~
- [ ] ~~Multi-language~~

---

## 📊 SUCCESS METRIC

```
❌ Bad: "Architecture perfect hai"
✅ Good: "Maine URL daala aur ek actual 30-second video mili"
```

**Milestones confirm karo:**
- [x] M1: `url → site.png + page_data.json` ✅
- [x] M2: `page_data → storyboard.json` ✅
- [x] M3: `storyboard → voice.mp3` ✅
- [x] M4: Ek scene ka MP4 render hua ✅
- [ ] M5: Full pipeline `url → final.mp4` ✅
- [ ] M6: Frontend polished, download kaam karta hai ✅

**Sab check → Aaj ka kaam complete. 🎉**

---

## 🗓️ KAL KE LIYE (Post-MVP)

- [ ] Scene-level regeneration
- [ ] Voice selection (multiple Edge TTS options)
- [ ] Timeline editor
- [ ] Custom brand kit / themes
- [ ] Vertical / short-form format
- [ ] Cloud rendering + storage
- [ ] Product Hunt asset pack

---

*Two servers. One pipeline. One day. Shipped. 🚀*