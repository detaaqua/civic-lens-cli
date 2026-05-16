# CivicLens CLI

AI-powered hyperlocal issue reporting copilot for the terminal.

CivicLens turns messy local evidence — text notes, image/video/audio filenames, location hints, and local SOP documents — into structured civic reports that communities can act on. It is designed for hackathons, open-source civic tech, local communities, campus safety teams, RT/RW groups, and municipal volunteers.

> Works offline with rule-based analysis. Add a MiMo/OpenAI-compatible API key to enable LLM-powered analysis.

## Why this is different

Most civic reporting tools are web CRUD dashboards. CivicLens is a CLI-first automation tool that fits developer and community workflows:

- Run from terminal, cron, CI, SSH, or local scripts.
- Generate Markdown/JSON reports ready for GitHub Issues, WhatsApp, email, or municipal forms.
- Lightweight local RAG over community SOPs, contact lists, and regulations.
- Privacy-first warnings for faces, license plates, house numbers, and reporter identity.
- Offline fallback, so judges can run it without paid API credentials.

## Features

- **`analyze`** — classify a local issue, score severity, suggest recipient, and generate a report.
- **`init-docs`** — create example local SOP docs for RAG demos.
- **`demo`** — generate a complete sample report in one command.
- **RAG-lite** — searches Markdown/TXT/CSV docs and cites matched context.
- **AI optional** — uses `MIMO_API_KEY` if available; otherwise deterministic rules.
- **Export formats** — Markdown for humans, JSON for automation.

## Tech Stack

- TypeScript
- Node.js 20+
- Commander.js
- MiMo/OpenAI-compatible Chat Completions API optional
- fast-glob + local text scoring for lightweight RAG
- Vitest + tsup

## Quick Start

```bash
git clone <your-repo-url>
cd civic-lens-cli
cp .env.example .env
npm install
npm run build
npm run start -- demo
```

Run directly during development:

```bash
npm run dev -- analyze \
  --text "Ada jalan berlubang parah dekat pasar, motor sering hampir jatuh" \
  --location "Pasar Utara Gate 2" \
  --file ./photo.jpg \
  --docs examples/local-docs \
  --out reports/pothole.md
```

Generate JSON:

```bash
npm run dev -- analyze \
  --text "Lampu jalan mati dan area jadi gelap" \
  --location "Gang Melati" \
  --json \
  --out reports/streetlight.json
```

## Optional AI Setup

Create `.env`:

```env
MIMO_API_KEY=your_key_here
MIMO_BASE_URL=https://api.mimov2.xiaomi.com/v1
MIMO_MODEL=mimo-v2.5
```

CivicLens will automatically fall back to rules if the API key is missing or the request fails.

## CLI Commands

### Analyze

```bash
civic-lens analyze [options]
```

Options:

- `--text <text>` issue description
- `--file <path...>` evidence files
- `--location <location>` landmark or address
- `--occurred-at <time>` observation time
- `--reporter <name>` local-only reporter name
- `--docs <dir>` local SOP docs directory
- `--out <path>` output path
- `--json` output JSON instead of Markdown

### Init Docs

```bash
civic-lens init-docs --dir examples/local-docs
```

### Demo

```bash
civic-lens demo
```

## Example Output

```md
# Road damage report near Gate 2, North Market

**Category:** road_damage
**Severity:** high
**Suggested Recipient:** Public Works / road maintenance office

## Recommended Actions
- Mark the area if safe and request road maintenance inspection
- Verify exact location and timestamp
- Attach privacy-safe evidence
```

## Screenshot / UI Sketch

CLI flow:

```txt
$ civic-lens analyze --text "banjir kecil dekat sekolah" --location "SD 03"
✓ Civic report generated
Output: civic-report.md
Category: flooding
Severity: medium
Source: rules
```

Report structure:

```txt
[Evidence] -> [Rules or LLM] -> [Local docs retrieval] -> [Markdown/JSON report]
```

## Suggested GitHub Structure

```txt
civic-lens-cli/
├── src/
│   ├── index.ts
│   └── lib/
│       ├── ai.ts
│       ├── rag.ts
│       ├── report.ts
│       ├── rules.ts
│       └── types.ts
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── examples/
│   └── local-docs/
├── test/
├── README.md
├── .env.example
├── Dockerfile
└── package.json
```

## Deployment

### Docker

```bash
docker build -t civic-lens-cli .
docker run --rm -v "$PWD:/work" civic-lens-cli demo
```

### npm-style local install

```bash
npm install
npm run build
npm link
civic-lens demo
```

### GitHub Actions / CI

The CLI can be used in CI to convert submitted issue text into structured reports.

```bash
civic-lens analyze --text "$ISSUE_BODY" --out civic-report.md
```

## Competition Fit

- **Originality:** CLI-first civic AI copilot, not a CRUD app.
- **Utility:** helps communities produce actionable reports from messy evidence.
- **Technical depth:** LLM integration, local RAG, deterministic fallback, report generation.
- **UX:** simple terminal commands with Markdown/JSON outputs.
- **Impact:** useful for neighborhoods, campuses, NGOs, and local governments.

## License

MIT
