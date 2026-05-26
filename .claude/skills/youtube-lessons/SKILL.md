---
name: youtube-lessons
description: Extract the top 5 lessons from a YouTube video. Use when the user pastes a YouTube link (youtu.be/* or youtube.com/watch?v=*) and asks for lessons, takeaways, key points, or a summary. The skill fetches the transcript, asks the user which angle/lens to focus on if not specified, and returns 5 tight, actionable lessons grounded in the transcript.
---

# YouTube Lessons

Turn any YouTube video into the **top 5 lessons** for the user. The lessons should be specific, grounded in the transcript (not generic), and tuned to the angle the user cares about.

## When to invoke

Trigger when the user:
- Pastes a YouTube URL (`youtu.be/<id>`, `youtube.com/watch?v=<id>`, `youtube.com/shorts/<id>`) and asks for lessons / takeaways / summary / key points.
- Says "top 5 lessons", "what can I learn from this", "give me the lessons", or similar.

Do **not** invoke for non-YouTube videos, or when the user clearly wants a verbatim transcript only (no synthesis).

## Workflow

### Step 1 — Extract the video ID

Accept any of these formats and pull the 11-character ID:
- `https://youtu.be/<ID>?...`
- `https://www.youtube.com/watch?v=<ID>&...`
- `https://www.youtube.com/shorts/<ID>`
- `https://m.youtube.com/watch?v=<ID>`

### Step 2 — Ask about focus (BEFORE fetching the transcript)

If the user hasn't already told you what angle they want, ask **one** `AskUserQuestion` with options tuned to what's plausible for the video. Use the URL title hint (if you can get it from the URL slug or a quick metadata check) to make options relevant. Examples:

- Marketing / e-com video → "Creative strategy", "Measurement & attribution", "Org & hiring", "All — give me the broadest 5"
- Engineering / coding video → "Architecture decisions", "Performance/optimization tactics", "Team workflow", "All — broadest 5"
- Founder interview → "Go-to-market", "Hiring/culture", "Personal/career", "All — broadest 5"

Always include an "All — give me the broadest 5" option as the **last** non-Other choice so users can punt if they're not sure.

If the user already gave you a focus in their message ("focus on the meta ads stuff", "I care about hiring lessons"), **skip the question** and go straight to Step 3.

### Step 3 — Fetch the transcript

Try methods in this order. Each has known failure modes in cloud / blocked-IP environments — fall through to the next.

**Method A: `youtube-transcript-api` (Python)**

```bash
pip3 install youtube-transcript-api 2>&1 | tail -3
python3 -c "
from youtube_transcript_api import YouTubeTranscriptApi
api = YouTubeTranscriptApi()
transcript = api.fetch('<VIDEO_ID>')
import sys
for s in transcript:
    sys.stdout.write(s.text + ' ')
" > /tmp/yt_transcript.txt
```

Failure modes: `IpBlocked` (cloud IPs are often blocked by YouTube), `TranscriptsDisabled`. If it fails, move to Method B.

**Method B: Jina Reader proxy (works through Cloudflare/IP blocks)**

```bash
curl -sL "https://r.jina.ai/https://www.youtube.com/watch?v=<VIDEO_ID>" > /tmp/yt_page.txt
```

Then `Read` the file and grep for the `"transcript":"..."` JSON payload — Jina embeds the YouTube transcript inline in its rendered output. Parse the escaped JSON to get clean text.

**Method C: `yt-dlp` (if A and B both fail)**

```bash
pip3 install yt-dlp 2>&1 | tail -3
cd /tmp && yt-dlp --no-check-certificates --skip-download \
  --write-auto-subs --write-subs --sub-langs "en.*,en" --sub-format "vtt" \
  "https://youtu.be/<VIDEO_ID>" -o "yt.%(ext)s"
# Then strip VTT timestamps from yt.en.vtt
```

Failure modes: bot detection ("Sign in to confirm you're not a bot"). yt-dlp is the *least* reliable in cloud environments — try it last.

**If all three fail**, tell the user honestly and ask if they can paste the transcript directly.

### Step 4 — Extract the lessons

Read the transcript. Apply this rubric:

1. **Specificity over generality.** "Hire a CFO who understands D2C cohort math" beats "have good finance partners."
2. **Actionable.** Each lesson should imply a thing the listener could *do* differently this week.
3. **Filtered by user's focus.** If they picked "Creative strategy", every lesson should map back to creative — not all 5 lessons need to be *only* about creative, but at least 4/5 should clearly tie in.
4. **Quote the specific numbers / examples** from the transcript when they exist (CAC, %, dollar figures, headcount). Numbers make the lesson memorable.
5. **Skip the obvious.** No "be persistent" or "work hard" lessons. Cut anything that could apply to any video.

### Step 5 — Deliver

Format as:

```
# Top 5 Lessons — <Video Title>

**Focus:** <user's chosen angle>
**Source:** <YouTube URL> (<runtime>)

## 1. <One-line lesson headline>
<2–4 sentences with the specifics from the transcript. Include numbers/quotes where they exist.>

## 2. ...
```

Then offer: "Want me to go deeper on any of these, or pull a different angle?"

## Notes on failure modes

- **IP blocked by YouTube:** Almost always solved by Method B (Jina Reader). YouTube blocks most cloud provider IPs from direct transcript endpoints, but Jina runs from residential-ish infrastructure and embeds the transcript in its reader output.
- **Live video / Shorts with no captions:** Some Shorts and most live streams don't have auto-generated captions. If Methods A/B/C all return empty, the video genuinely has no transcript — say so.
- **Non-English video:** `youtube-transcript-api` supports `languages=['en', 'es', ...]` and can also auto-translate. If the user needs lessons in English from a non-English video, fetch the original transcript and translate during synthesis — don't rely on YouTube's machine translation, which is noisy.
- **Paywalled / private video:** Will return a clear "video unavailable" error. Tell the user; don't try workarounds.

## Don't

- Don't write more than 5 lessons. The user asked for top 5. Pick 5.
- Don't pad with filler (intro paragraphs about who the speaker is, "this video was great", etc.). Lead with the lessons.
- Don't invent quotes or numbers. If you reference a specific figure, it must be in the transcript.
- Don't save the transcript or lessons to a file unless the user explicitly asks. Default to chat output.
