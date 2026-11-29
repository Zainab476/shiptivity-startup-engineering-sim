# Y Combinator: Working as a Software Engineer at a Start Up (Forage)

End-to-end engineering and product analytics work completed during Forage's **Y Combinator: Working as a Software Engineer at a Start Up** job simulation for a logistics workflow application (**Shiptivity**).

## Repository Structure

- `shiptivitas-1-master/` — **Frontend Kanban Board**: Interactive React & Dragula board with `Backlog`, `In Progress`, and `Complete` swimlanes supporting card movement and reordering.
- `shiptivitas-2-master/` — **Backend REST API**: Node.js / Express service with SQLite (`clients.db`) handling client retrieval and status/priority updates (`GET` & `PUT /api/v1/clients`).
- `-shiptivitas-3-master/` — **SQL Product Analytics**: SQL queries (`answer.sql`) executed against `shiptivity.db` to analyze Daily Active Users (DAU) and card status transitions, paired with product feature proposals to drive engagement.

## Tech Stack

- **Frontend:** React, Dragula, CSS / Bootstrap grid
- **Backend:** Node.js, Express, Babel (`babel-watch`), SQLite
- **Analytics:** SQL, SQLite, Python (`sqlite3`)

## Key Highlights

1. **Interactive Workflow UI:** Built drag-and-drop swimlanes so team members can move and prioritize shipping requests smoothly across stages.
2. **Backend & Data Modeling:** Implemented REST endpoints and priority/status update logic backed by SQLite.
3. **Post-Launch Analytics & Product Thinking:** Queried product event data with SQL to track daily active usage and status changes, translating findings into actionable feature recommendations.

## How to Run Locally

> Note: These legacy project templates run smoothly with **Node.js v16.20.2** (manageable via `nvm`).

### 1. Backend API (`shiptivitas-2-master`)
```bash
cd shiptivitas-2-master
npm install
npm start
