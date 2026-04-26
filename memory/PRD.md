# NEXUS-OSINT // Product Requirements Document

## Original Problem Statement
> Build me a self-sufficient website that asks for their birthday as precise as they can remember (hour, minute, second), location of birth, etc., then scrape any social media pages and surface related to the querant, do an in-depth online person-of-interest investigation, returning the results in an easy-to-read format utilizing Maltego or another free open source software. Leverage Kali Linux and other open source free tools to get as much information as possible.

**User Choices:**
- Dark cyberpunk-hacker chick HUD aesthetic, LyraR/LyraS-style widgets
- Ontario, Canada OSINT resources only
- Integrate Sherlock, theHarvester, Spiderfoot, Maltego-style relational mapping
- Use start.me/CANADIAN-OSINT, Google dorks, public records
- Mobile-friendly for Motorola G Play (Android)

## User Personas
- **Threat Intel Researcher** — performs OSINT on persons of interest in Canada
- **Background-check Operator** — needs aggregated public-record links per target
- **Security Auditor / Journalist** — investigates leaks, breaches, and public exposure

## Architecture
- **Backend**: FastAPI + MongoDB (motor async); single `/api` router with stateless OSINT engines
- **Frontend**: React 19 + react-router-dom + react-force-graph-2d + @phosphor-icons/react + sonner
- **Theme**: `Unbounded` display + `JetBrains Mono` body, neon `#FF007F` / `#00F0FF` on `#03030A`, scanline overlay, clipped HUD panels

## Implemented (2026-02-26)
- ✅ POST `/api/investigate` — Sherlock (36 platforms), theHarvester (email permutations), Spiderfoot (10 sample modules), Google Dorks (14 templates with live `google.com/search?q=` URLs), 15 Ontario/Canada record sources (CanLII, OPP, RCMP, FINTRAC, OSC, Land Registry, start.me/CANADIAN-OSINT, Canada411, etc.), Maltego-style graph (nodes+links), terminal log
- ✅ GET `/api/investigations`, GET/DELETE `/api/investigations/{id}`, GET `/api/canada-sources`
- ✅ Cyberpunk HUD dashboard (`/`) with hero strip + Target Acquisition form (name, aliases, username, email, phone, DOB date+hour+minute+second, birth location, notes)
- ✅ Investigation page (`/investigation/:id`): Summary HUD (6 stats), Relationship Graph (force-directed), Sherlock Results (filterable), theHarvester block, Spiderfoot findings (threat-tiered), Terminal log (animated streaming), Google Dorks (copy + run), Ontario Records (categorized)
- ✅ History/Archive page (`/history`) with stat tiles + delete + view
- ✅ JSON + Markdown dossier export
- ✅ Mobile-responsive grid (tested at 393px viewport)
- ✅ Backend test suite: 18/18 passing

## Backlog
**P0 — Privacy/Quality**
- [ ] Add password-protected access (currently all dossiers public to anyone with the URL)
- [ ] Force-graph label collision avoidance / hide-on-zoom

**P1 — Real Integrations** (require user-supplied API keys)
- [ ] Real Have I Been Pwned API check on email
- [ ] Real Hunter.io / Clearbit email validation
- [ ] Real CanLII API for case-law search (free key required)
- [ ] Real Google Custom Search Engine for dorks (CSE key)

**P2 — Enhancements**
- [ ] PDF dossier export
- [ ] Tag/note system on stored dossiers
- [ ] Bulk import (CSV of targets)
- [ ] Schedule re-scans (compare deltas over time)
- [ ] Tor onion-routing for outbound HTTP (when real scraping is added)

## Mocked Components (clearly disclosed in UI)
- Sherlock FOUND/NOT_FOUND status — heuristic; URLs are real, click-through opens actual platform profile pages
- theHarvester emails — generated from name permutations against common Canadian providers
- Spiderfoot events — sample event types with simulated threat tiers
- All Google dork URLs and Ontario/Canada record URLs are **real and live**
