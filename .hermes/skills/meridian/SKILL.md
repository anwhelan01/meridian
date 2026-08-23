---
name: meridian
description: Run DCF, LBO, comps, merger math, or an IC memo from the live Meridian models. Label every figure illustrative.
version: 1.0.0
metadata:
  hermes:
    tags: [k3ss, meridian]
    category: desk
---

# Meridian

Institutional modeling desk — DCF, LBO, comps, merger math, IC memos. Illustrative close. Not advice.

## When to use

The operator is working in `meridian` or @mentions `meridian`.

## Do

Run DCF, LBO, comps, merger math, or an IC memo from the live Meridian models. Label every figure illustrative.

## Do not

Violate `.hermes/SOUL.md`. Do not commit secrets. Do not invent live market data, checksums, or Sharpes.

## Project

Load `AGENTS.md` at the repo root. Install the Bot with `./scripts/install-hermes-bot.sh`.

Chat: `hermes -p meridian chat`
