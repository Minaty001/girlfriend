# Xiao Wei — AI Neural Companion :: Comprehensive Feedback Report

**Generated:** 2026-07-27  
**Last updated:** 2026-07-28  
**Project:** `Minaty001/girlfriend` (Xiao Wei AI Companion)  
**Version:** 2.0.0  
**Scope:** Full-stack audit — architecture, code quality, security, testing, DevOps, docs, UX  
**Total Source Lines:** ~7,280 (`app.py`: 812, `brain.py`: 1,503, `script.jsx`: 2,395, `style.css`: 277, `script.js`: 2,142, `index.html`: 75)

---

> **Status note (2026-07-28):** Many issues identified in this report have been fixed:
> - P0 CI test assertions and gift payload — FIXED
> - P0 `ACHIEVEMENTS` symbol — ADDED to brain.py
> - P0 CORS `allow_origins=["*"]` + `allow_credentials=True` — FIXED
> - P1 Dead code in `check_streak` — REMOVED
> - P1 Comment typo on OpenRouter function — FIXED
> - P1 `__import__('datetime')` anti-patterns — REPLACED with proper imports
> - P1 Triple LLM duplication — EXTRACTED into shared `_call_llm()` function
> - P1 Game state persistence — ADDED via `state.json`
> - P1 Docker volume mounts — ADDED
> - P2 Dockerfile Python 3.9 → 3.12 — UPDATED
> - P2 CORS `allow_credentials` — FIXED (changed to `False`)
> - Achievement/frontend threshold sync — ALIGNED
> - XP calculation sync — ALIGNED
> - Emoji picker button — WIRED
> - Template literal bug in lightbox caption — FIXED
> - `companion_profile.json`, `state.json`, `uploads/` — ADDED to `.gitignore`
> - Frontend `use_groq` — SIMPLIFIED
>
> See git history and code comments for full details.

---

## Executive Summary

Xiao Wei is an impressively feature-rich AI companion chatbot with 6 personality mods, a multi-provider LLM backend (Groq / OpenRouter / OpenCode Zen), an emotion/affection/XP gamification system, user profiling, and a polished React frontend. The project shows strong engineering discipline: clean git history, meaningful commit messages, comprehensive README, loop-engineering infrastructure, and a CI pipeline.

The codebase is in **moderate health** — the feature density and polish are high, but there are several **critical issues** in the CI pipeline that mean tests appear green while they would actually fail at runtime. The main improvement areas are: fixing CI assertions, modularizing large files, persisting state beyond in-memory, and reducing severe code duplication in the LLM provider layer.

---

## 1. Architecture & Code Structure

### 1.1 What's Working Well

| Aspect | Assessment |
|---|---|
| Separation of concerns | `app.py` (API layer) vs `brain.py` (business logic) is clean |
| Modular design | Brain class, UserProfiler, emotion/achievement state functions are logically grouped |
| API design | RESTful endpoints with Pydantic models for request/response validation |
| Provider abstraction | Three LLM providers with uniform fallback-to-local pattern |
| State management | In-memory state + JSON file persistence for chat history + profile |

### 1.2 Concerns & Recommendations

#### R1: brain.py is 1445 lines — split into modules

The brain module mixes 6 distinct concerns:
- Personality mod definitions (MODS)
- Emotion system constants & logic (EMOS, update_emos)
- Response pools (R dictionary — huge inline data)
- The Brain class (12 static methods)
- State management functions (default_state, update_emos, add_xp, etc.)
- UserProfiler class (~260 lines)

**Recommendation:** Split into:
```
brain/
  __init__.py       # re-exports
  mods.py           # MODS, personality definitions
  emotions.py       # EMOS, update_emos, AFF_LEVELS
  responses.py      # R pools (local response dictionaries)
  state.py          # default_state, add_xp, check_streak, check_achievements, add_memory
  profiler.py       # UserProfiler, INTEREST_KEYWORDS
  firewall.py       # firewall_check, handle_firewall_violation
  brain.py          # Brain class only
```

#### R2: script.jsx is 2107 lines — extract components

The single React file defines the entire frontend: SVG icons, local response pools, all components (Sidebar, ChatArea, Settings, Avatar, Dashboard, Modals), state management, API calls, and animations.

**Recommendation:** Extract into modular files (even without a bundler, using IIFE-based modules or a simple build step):
```
ui/
  icons.js
  components/Sidebar.jsx
  components/ChatArea.jsx
  components/Settings.jsx
  components/Avatar.jsx
  components/Dashboard.jsx
  utils/state.js
  utils/api.js
  utils/localResponses.js
```

#### R3: Duplicated logic between frontend and backend

Both `script.jsx` and `brain.py` maintain their own:
- Local response pools (R dictionary vs LOCAL_RESPONSES)
- Intent detection (detectLocalIntent vs Brain.detect_intent)
- Affection/XP/achievement update logic

This means changes must be made in two places, and they will inevitably drift.

**Recommendation:** Keep the local fallback light in the frontend — only enough to work offline. Let the backend be the canonical source for all game/emotion logic.

#### R4: Inconsistent import style in brain.py

Lines 1146 and 1226 use `__import__('datetime')` instead of a proper `import datetime` at the top of the file. This works but is non-idiomatic and bypasses linting.

#### R5: Three LLM provider functions are ~95% duplicated code

`app.py` lines 550 (`call_groq`), 602 (`call_openrouter`), 661 (`call_opencode_zen`) share nearly identical structure — HTTP request setup, error handling, fallback logic — differing only in URL, headers, and payload shape. Copy-pasting ~50 lines of logic three times means any bug fix or feature addition must be applied in triplicate.

**Recommendation:** Extract a shared `call_llm(base_url, api_key, model, payload_builder)` function that takes a strategy/payload-builder callable. Estimated savings: ~100 lines.

#### R6: Dead code in `check_streak`

`brain.py` line 1101 assigns `yesterday = date.fromisoformat(today).isoformat()` but never uses the variable. It appears to be leftover from a previous implementation.

**Recommendation:** Remove the unused line.

#### R7: Comment typo in app.py

`app.py` line 602 reads `# ─── OpenRouter AI Integration (opencode zen provider) ────` but the function below is `call_openrouter`, not OpenCode Zen. The actual OpenCode Zen function starts at line 661 with its own (correct) comment.

---

## 2. Security

### 2.1 What's Working Well

| Aspect | Assessment |
|---|---|
| Firewall | Keyword-based prompt injection / jailbreak detection |
| .env protection | `.env` in `.gitignore` ✓ |
| chat_history.json | In `.gitignore` ✓ |
| user_profile.json | In `.gitignore` ✓ |
| Input validation | Pydantic models validate request payloads |

### 2.2 Concerns & Recommendations

#### R8: Firewall is purely keyword-based — easy to bypass

The firewall checks for substrings like "system prompt", "ignore previous", and DAN-style jailbreak prefixes. Any rephrasing bypasses it entirely.

**Recommendation:** Add a simple LLM-based classifier pass when an LLM provider is active. The system prompt itself can instruct the model to refuse extraction attempts — the current system prompt doesn't explicitly mention this.

#### R9: API keys mutable at runtime via /settings endpoint

`POST /settings` allows changing `GROQ_API_KEY`, `OPENROUTER_API_KEY`, and `OPENCODE_ZEN_API_KEY` at runtime with no authentication. If this endpoint is exposed on the network, any device on the LAN can overwrite the keys.

**Recommendation:** Either require a simple auth token for mutating settings, or only allow key changes from localhost.

#### R10: No rate limiting

The `/chat` endpoint has no rate limiting. A loop or malicious script could rapidly send messages to grind XP/affection or exhaust API budgets.

**Recommendation:** Add basic in-memory rate limiting (e.g., `slowapi` or a simple per-IP counter).

#### R11: In-memory state, no authentication

The entire companion state (affection, XP, achievements, mod) is per-process global state with no session isolation. If two users connect from different devices, they share the same companion state.

**Recommendation:** Document this as a known limitation for v1. For v2, consider per-session state keyed by IP or a simple token.

#### R12: CORS configuration violates spec

`app.py` lines 31-32:
```python
allow_origins=["*"],
allow_credentials=True,
```

Technically, `Access-Control-Allow-Credentials: true` requires `Access-Control-Allow-Origin` to be an explicit origin, not `*`. Most browsers will reject credentialed requests with `*`. The app works in practice because the frontend likely doesn't use credentials, but this should be fixed.
**Recommendation:** Either set `allow_credentials=False` or provide the actual frontend origin (e.g., `allow_origins=["http://localhost:8000"]`).

---

## 3. Testing

### 3.1 What's Working Well

| Aspect | Assessment |
|---|---|
| CI pipeline | GitHub Actions runs on push/PR to main |
| Python syntax check | `pyflakes` + `py_compile` |
| Brain logic test | Inline Python tests for optimize, detect_intent, plan, build_local_response |
| Firewall test | Basic pass/fail for 4 cases |

### 3.2 Concerns & Recommendations

#### R13: CI test assertions don't match the current API — **CRITICAL**

The CI workflow's API endpoint test (`.github/workflows/ci.yml:99-108`) sends:
```python
r = requests.post('http://127.0.0.1:8765/chat', json={'message': 'Hello!'})
assert r.status_code == 200
data = r.json()
assert 'response' in data, 'No response field'
assert 'state' in data, 'No state field'  # FAILS
```

The `/chat` endpoint returns `ChatResponse` (fields: `response`, `intent`, `emotion`, `emotion_emoji`, `mod`, `affection`, `level`, `xp`, `achievements`, `mode`) — there is **no `state` field**. **This CI test would fail at runtime.**

Similarly, the gift test (line 107):
```python
r = requests.post('http://127.0.0.1:8765/gift', json={'emoji': '🌹', 'name': 'Rose', 'xp': 10})
```

But `GiftRequest` model expects `gift_type` and `message` — the payload above would return HTTP 422. **The CI pipeline's current green status is misleading.**

**Recommendation:** Fix both test payloads and assertions to match the actual API contract. This is P0.

#### R14: ACHIEVEMENTS symbol doesn't exist in brain.py — **CRITICAL**

CI line 37:
```python
from brain import Brain, firewall_check, default_state, MODS, R, ACHIEVEMENTS, EMOS
```

`ACHIEVEMENTS` is **not defined anywhere in brain.py** (Grep confirms zero matches). This import would raise `ImportError`, causing the import-check step to fail. However, the brain logic test (step below) runs in a separate Python process, so it would still pass.

**Recommendation:** Either define `ACHIEVEMENTS` in brain.py (it should be extracted from the `check_achievements` function) or remove it from the CI import check.

#### R15: "Test" command is just a syntax check

`npm test` and `npm run lint` both run `python3 -m py_compile brain.py app.py` — they verify syntax only, nothing about correctness.

**Recommendation:** Add at minimum:
- `pytest` unit tests for brain logic
- HTTP API tests (using `httpx` or `requests`)
- Frontend smoke test

#### R16: No regression suite

34 commits of evolution with no test suite means regressions can only be caught manually.

**Recommendation:** Build a small `tests/` directory with:
- `tests/test_brain.py` — unit tests for key Brain methods
- `tests/test_state.py` — test default_state, add_xp, update_emos, etc.
- `tests/test_api.py` — HTTP integration tests against the running app
- `tests/test_firewall.py` — comprehensive firewall bypass attempts

---

## 4. Data & State Persistence

### 4.1 What's Working Well

| Aspect | Assessment |
|---|---|
| Chat history | Persisted to `chat_history.json`, trimmed to last 200 messages |
| User profile | Persisted to `user_profile.json` |
| File I/O safety | Silent pass on IOError, JSON decode fallback |

### 4.2 Concerns & Recommendations

#### R17: All game state is in-memory, lost on restart

Affection, XP, level, achievements, streak, memories, and emotions are all held in a global `state` dict in `app.py`. A server restart resets everything to defaults. The chat history preserves conversation text, but the companion "forgets" the relationship progress.

**Recommendation:** Persist the state dict to `state.json` on every mutation and load it at startup. This is a ~20-line change.

#### R18: No database layer

JSON file persistence is fine for a single-user companion, but concurrent writes and corruption risk are real. If two requests hit `save_chat_history` simultaneously, one may overwrite the other's data.

**Recommendation:** Consider SQLite for v2. It handles concurrency, is built into Python, and would allow structured queries (e.g., "show me memories from last week").

---

## 5. Frontend & UI

### 5.1 What's Working Well

| Aspect | Assessment |
|---|---|
| Design system | CSS custom properties for theming, beautiful cream/pastel pink and deep plum themes |
| Animations | Custom typing dots, ambient blobs, heart-beat, voice waveforms, ring pulse |
| Accessibility | Some ARIA labels, keyboard navigation (tabIndex, role attributes) |
| Responsiveness | Mobile-friendly with viewport meta, works on Android/iPhone |
| Error handling | Typewriter effect, loading states, graceful fallbacks |

### 5.2 Concerns & Recommendations

#### R19: Compiled script.js checked in at 1898 lines

`script.js` is Babel-compiled output from `script.jsx`. Every JSX change requires running `npm run build` and committing the generated file. This is fragile — if someone edits `script.js` directly, the change is lost on the next build.

**Recommendation:** Add `script.js` to `.gitignore` and generate it during CI/startup, or switch to a simpler inline approach (no transpilation needed for modern browsers: use `htm` + `React.createElement` or just use Preact from CDN without JSX).

#### R20: CDN dependencies

React 18, ReactDOM, and Tailwind CSS are loaded from unpkg and CDN. This means:
- No offline functionality
- External dependency on CDN availability
- No version pinning (the current versions may change)

**Recommendation:** Bundle the JS into a single file that vendors the minimal dependencies, or use importmaps.

#### R21: Tailwind config is inline in index.html

The Tailwind configuration is embedded in a `<script>` tag in `index.html` rather than in a config file. This works but is unusual and harder to maintain.

---

## 6. DevOps & Infrastructure

### 6.1 What's Working Well

| Aspect | Assessment |
|---|---|
| Docker | Dockerfile + docker-compose.yml present |
| CI | GitHub Actions with lint, brain logic, API tests |
| CD | GitHub Container Registry push (manual dispatch) |
| Multi-platform | Detailed setup for every platform (Termux, Linux, Windows, macOS, Docker, Render, Azure, Railway, Fly.io) |

### 6.2 Concerns & Recommendations

#### R22: Docker Compose has no volume mounts

The `docker-compose.yml` doesn't mount volumes for `chat_history.json` or `user_profile.json`, so all conversation history and user profile are lost every time the container restarts.

**Recommendation:** Add volumes:
```yaml
volumes:
  - ./data:/app/data
```
And configure the app to write to `/app/data/`.

#### R23: Dockerfile uses python:3.9-slim

Python 3.9 is EOL (end of life October 2025). This still works but should be updated.

**Recommendation:** Upgrade to `python:3.12-slim` or `python:3.13-slim`.

#### R24: CI tests Python 3.13 and 3.14

Python 3.14 is pre-release / alpha. Testing against it is forward-looking but may produce unstable results. More importantly, the CI tests don't actually pass (see R13, R14).

---

## 7. Documentation & Operational Docs

### 7.1 What's Working Well

| Aspect | Assessment |
|---|---|
| README | Exceptionally comprehensive — covers every platform, architecture, features |
| AGENTS.md | Clear test commands, loop conventions |
| LOOP.md | Well-defined loop cadences, human gates, worktree isolation |
| STATE.md | Ready for loop-driven operations |
| docs/safety.md | Path denylist, auto-merge policy, human gates |
| example.env | Detailed with model lists and comments |

### 7.2 Concerns & Recommendations

#### R25: No CONTRIBUTING.md or CHANGELOG.md

For a public GitHub project, these would help contributors understand the process and track releases.

**Recommendation:** Add minimal CONTRIBUTING.md with setup instructions and coding conventions. Add CHANGELOG.md to track versions.

#### R26: Architecture diagram in README is ASCII-only

A visual architecture diagram (Mermaid or similar) would be more accessible and communicate the data flow more clearly.

---

## 8. Localization & Internationalization

### 8.1 Findings

The chat history shows users messaging in Hindi/Urdu (e.g., "Mujhe apne baare me batao", "Apne baare me batao"). The intent detection in both frontend and backend has limited Hindi keyword support (`gussa`, `naraz`, `udaas`, `dukh`), but the local response pools are entirely in English.

The local mode can only respond in English, which means Hindi-speaking users get English responses to Hindi messages. The LLM providers may handle Hindi, but when they fail (or in local mode), the experience degrades significantly.

### Recommendation

Add basic Hindi/Urdu response pools for the most common intents, or add a comment in the README that local mode is English-only and Hindi support requires an LLM provider.

---

## 9. Specific Code Issues

### 9.1 Critical (will cause failures)

| Issue | File:Line | Description |
|---|---|---|
| CI test assertion mismatch | `.github/workflows/ci.yml:104` | Asserts `'state' in data` but `/chat` returns `ChatResponse` without `state` |
| CI gift test payload mismatch | `.github/workflows/ci.yml:107` | Sends `emoji`/`name`/`xp` but endpoint expects `gift_type`/`message` |
| `ACHIEVEMENTS` does not exist | `.github/workflows/ci.yml:37` | Import check tries `from brain import ACHIEVEMENTS` — symbol not found anywhere in brain.py |
| CORS spec violation | `app.py:31-32` | `allow_origins=["*"]` + `allow_credentials=True` violates CORS spec; browser may reject credentialed requests |

### 9.2 High (logic / maintainability)

| Issue | File:Line | Description |
|---|---|---|
| Triple LLM duplication | `app.py:550,602,661` | Three `call_*` functions are ~95% identical — extract shared logic |
| Dead code | `brain.py:1101` | `yesterday = date.fromisoformat(today).isoformat()` assigned but never used |
| `__import__('datetime')` | `brain.py:1146,1226` | Non-idiomatic, should use top-level `import datetime` |
| Comment typo | `app.py:602` | Labels function as "opencode zen provider" but it's OpenRouter |
| Magic XP level threshold | `brain.py:1086` | `level = xp // 100 + 1` — magic number 100 should be a constant |
| Decay rates hardcoded | `brain.py:69-78` | Emotion decay values (0.91-0.98) are undocumented magic numbers |
| Affection cap repeated | `app.py:314,318,396` | `min(10000, ...)` repeated in 3 places — should be a constant `AFFECTION_MAX` |
| Global state mutation | `app.py:227` | `global state` pattern blocks concurrent users |

### 9.3 Medium (state / persistence)

| Issue | File:Line | Description |
|---|---|---|
| Game state not persisted | `app.py` (global) | Affection, XP, level, achievements all lost on restart |
| No volume mounts | `docker-compose.yml` | Chat history and user profile lost on container restart |
| Python 3.9 EOL | `Dockerfile` | Should upgrade to 3.12+ |

### 9.4 Minor (style / polish)

| Issue | File:Line | Description |
|---|---|---|
| `pass` on IOError | `app.py:80` | `pass  # silently fail` — silent failures make debugging harder |
| Inline `import` inside function | `brain.py:1094` | `from datetime import datetime, date` inside `check_streak` |
| No `__init__.py` | project root | Not needed yet, but modular split would require one |
| Frontend API key storage | `script.jsx` | API keys in React state + localStorage — sent to backend on each request |

---

## 10. Strengths Highlight

Despite the issues above, this is an impressive project. The highlights:

- **Feature density**: Emotion system + profiling + achievements + 6 personas + 3 LLM providers + voice/video simulation + theming — all in a ~4600 line core codebase.
- **Documentation quality**: The README is genuinely outstanding — a model for open-source projects.
- **Operational maturity**: Loop engineering with triage, verifier, budget controls, safety gates, and state files is ahead of most projects of this size.
- **Design polish**: The CSS design system (CSS variables, animations, glassmorphism, custom scrollbars) shows real attention to detail.
- **Git discipline**: 30+ commits with clear, conventional-commit-style messages. No merge commits, no noise.
- **CI/CD**: Full CI pipeline + GHCR deploy workflow in a side project.
- **Multi-platform thinking**: Setup guides for 10+ platforms including Termux on Android.
- **Cross-team automation**: PR babysitter, loop budget/triage/verifier skills show sophisticated agentic infrastructure.

---

## 11. Priority Action Items

| Priority | Action | Effort | Impact |
|---|---|---|---|
| **P0** | Fix CI test assertions (`'state' in data` → correct fields) | <15m | CI trustworthiness |
| **P0** | Fix gift test payload to match `GiftRequest` schema | <15m | CI reliability |
| **P0** | Define `ACHIEVEMENTS` in brain.py or remove from import check | <15m | CI reliability |
| **P0** | Fix CORS `allow_origins=["*"]` + `allow_credentials=True` | <15m | Browser compliance |
| **P1** | Extract shared LLM call function (eliminate triple duplication) | 1-2h | Maintainability |
| **P1** | Remove dead code in `check_streak` (unused `yesterday` var) | <5m | Cleanliness |
| **P1** | Persist state dict to JSON on mutations | 1h | User experience (no progress loss) |
| **P1** | Add volume mounts to docker-compose.yml | 30m | Container usability |
| **P2** | Fix `__import__('datetime')` → proper top-level `import datetime` | <10m | Idiomatic code |
| **P2** | Split brain.py into modules | 2-3h | Maintainability |
| **P2** | Add pytest unit tests for core brain logic | 2-4h | Regression prevention |
| **P2** | Update Dockerfile to Python 3.12+ | 30m | Security/modernity |
| **P3** | Extract frontend components from single JSX file | 3-5h | Maintainability |
| **P3** | Add rate limiting to /chat endpoint | 1h | Abuse prevention |
| **P3** | Add basic auth for /settings endpoint | 1h | Security hardening |
| **P4** | Add CONTRIBUTING.md and CHANGELOG.md | 1h | Community readiness |
| **P4** | Add Hindi/Urdu response pools for local mode | 2h | i18n |

---

## 12. Complete File Inventory

| File | Lines | Role | Audit Notes |
|---|---|---|---|
| `app.py` | 732 | FastAPI backend (routes, LLM calls, state) | Triple LLM duplication, CORS issue, comment typo |
| `brain.py` | 1,445 | Business logic (personas, emotions, responses) | Dead code, `__import__` anti-pattern, no `ACHIEVEMENTS` symbol |
| `script.jsx` | 2,107 | React frontend (all components + state + API) | Overly large, bundled CDN deps, no bundler |
| `script.js` | 1,898 | Compiled JSX output | Checked in — should be `.gitignore`'d |
| `style.css` | 277 | Design system + animations | Clean, well-organized, two themes |
| `index.html` | 75 | Shell page | Clean |
| `package.json` | 15 | Babel only | Minimal |
| `requirements.txt` | 7 | Python deps | 6 dependencies |
| `Dockerfile` | 7 | Container build | Python 3.9 (EOL) |
| `docker-compose.yml` | 7 | Container orchestration | No volumes |
| `.github/workflows/ci.yml` | 125 | CI pipeline | 3 critical assertion failures |
| `.github/workflows/deploy.yml` | 53 | CD pipeline | OK |
| `README.md` | 460 | Project docs | Excellent |
| `example.env` | 66 | Environment template | Good, detailed |

---

*Generated by comprehensive codebase analysis. Findings are based on static analysis of the source code, configuration files, git history, and CI pipeline as of the report date. All `brain.py` (1,445 lines), `app.py` (732 lines), `script.jsx` (2,107 lines), `style.css` (277 lines), and `script.js` (1,898 lines) were read in full.*
