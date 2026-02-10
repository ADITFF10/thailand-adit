# Football Manager Text Simulation (2025/26)

A complete lightweight single-player football manager web sim inspired by career mode, built with a modular Node.js backend + vanilla web frontend for local offline/private use.

## Features
- Multiple local manager profiles (no login required).
- Club selection across top five leagues (Premier League, La Liga, Serie A, Bundesliga, Ligue 1).
- 2025/26 season calendar with daily progression.
- Background simulation of all fixtures by date.
- Text match engine outputs scoreline, scorers, assists, cards, substitutions, possession, shots, shots on target, and xG.
- Tactics impact (style, pressing, formation).
- Transfer AI with offer generation, reject/accept/counter, budgets, wage and agent demands, release clause logic.
- Competition tables + UCL fixed group draw display.
- Manager profile with reputation and board confidence.
- Inbox/news feed for board and transfer events.
- Auto-save via JSON database (`data/db.json`) to support multiple local users.
- Engine architecture designed for future multi-season, mobile, and desktop packaging.

## Tech
- **Backend:** Node.js HTTP server (modular services and core simulation modules)
- **Frontend:** Responsive text-driven HTML/CSS/JS SPA
- **Persistence:** JSON database file fallback (`data/db.json`) for local portability

## Project Structure
- `server.js` - API + static app server
- `src/core/` - match engine, fixtures, transfer logic
- `src/services/` - persistence and game orchestration
- `src/data/` - leagues, clubs, UCL draw, player seed generation
- `public/` - UI (tabs: Squad, Transfers, Tactics, Calendar, Competitions, Manager, Inbox)
- `data/db.json` - auto-generated save storage

## Run locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

> Note: `npm install` does not need external packages for this version.

## API Endpoints
- `GET /api/bootstrap` - static competition + club metadata
- `GET /api/profiles` - list career profiles
- `POST /api/profiles` - create new career (`managerName`, `clubId`)
- `GET /api/state/:profileId` - full game state
- `POST /api/next-day/:profileId` - simulate one day
- `POST /api/tactics/:profileId` - update style/pressing/formation
- `POST /api/offer/:profileId` - transfer offer action (`accept`, `reject`, `counter`)

## Simulation Notes
- Upsets happen via weighted stochastic simulation.
- Team strength blends player quality, form, morale, tactical setup, and home advantage.
- Board confidence and manager reputation evolve from outcomes.
- Transfer events trigger randomly during season progression.

## Data Notes
- Includes top-five league clubs and UCL group-stage teams.
- Real star players are seeded where available, plus generated squad depth.
- Supports easy extension to CSV/JSON import by replacing `src/data/players.js` generation strategy.
