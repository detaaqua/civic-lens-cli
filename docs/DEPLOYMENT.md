# Deployment

## Local

```bash
npm install
npm run build
npm link
civic-lens demo
```

## Docker

```bash
docker build -t civic-lens-cli .
docker run --rm -v "$PWD:/work" civic-lens-cli analyze --text "jalan berlubang" --out /work/report.md
```

## GitHub Codespaces

1. Open the repository in Codespaces.
2. Run `npm install`.
3. Run `npm run dev -- demo`.

## Optional AI

Set `MIMO_API_KEY`, `MIMO_BASE_URL`, and `MIMO_MODEL` in the environment.
