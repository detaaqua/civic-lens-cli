# Architecture

CivicLens CLI has four layers:

1. **Input layer** — command flags collect text, evidence paths, location, reporter, and timestamp.
2. **Retrieval layer** — local Markdown/TXT/CSV documents are chunked and scored for lightweight RAG.
3. **Analysis layer** — MiMo/OpenAI-compatible LLM if configured, deterministic civic rules otherwise.
4. **Output layer** — Markdown or JSON report with severity, risks, actions, privacy warnings, and citations.

The offline fallback is intentional: judges and community users can run the project without credentials.
