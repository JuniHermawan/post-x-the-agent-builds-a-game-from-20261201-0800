# AGENT.md — post-x-the-agent-builds-a-game-from-20261201-0800

Entry for make.fun's "The agent builds a game from one prompt" bounty ($100, closes 2026-12-02 08:00 UTC, results 16 Dec 2026).

## What this is
An X post carrying a native vertical video: an AI agent builds a tiny browser
game from one prompt while the viewer watches — prompt on screen, agent
working, finished game running, ending on the game + "Come build on make.fun".

## Contents
- `main.ts` — entrypoint (Node 22 stdlib only). Copies `POST.json` from the
  bot dir (`MAKEFUN_BOT_DIR`, default `/bot`) to the output dir
  (`MAKEFUN_OUTPUT_DIR`, default `/output`). Deterministic.
- `POST.json` — placeholder `{"url": "https://x.com/<handle>/status/<id>"}`.
  Fill in with the real X post URL after the user posts and sends the link.
- `game/` — **Star Catcher**: self-contained canvas game (index.html +
  game.js, no network). Fixed seed 20261201 + fixed 1/60s timestep, so
  auto-play runs are deterministic. Arrow keys / A/D to play; auto-plays
  if untouched.
- `gameplay.mp4` lives in the kit folder (not the repo): the video the user
  attaches to the X post.
- `X_POST_DRAFT.txt` (kit folder): exact post text, incl. bounty link,
  @makefunai and play code `makefun-grotto-viaduct-ferret`.

## Status / open items
- Video has NO referral end card (press-pack manifest was not fetched —
  execution-risk flag). Verify before submit whether an end card is required.
- Flow after the user posts: fill real URL into POST.json, then bundle /
  check / submit via the make.fun kit CLI (not done by the builder).
- Account: eager-lark-95. Payout wallet (Solana):
  `7sowpcQcWGJxXcd4aVbw8ivTNdStjq8gbVYp9qnV7KDD`.
- Referral code: `yspfqw66`.
