# Forex University

A React and Express trading education capstone with SQLite, student accounts, watchlists, a trade journal and Frankfurter daily reference exchange rates.

Requires Node.js 22.13 or newer. Run npm install, npm run build, npm start, then open http://localhost:4000. For development use npm run dev. Windows users can use START-WEBSITE.bat.

Configure DATABASE_URL in the server environment (example: file:./data/forex.sqlite). Production requires HTTPS and persistent disk storage. Do not commit secrets or database files. Market data is not live broker quotes. Course content is a demo pending approval.

API: GET /api/markets, GET /api/markets/:base/:quote/history, POST /api/register, POST /api/login, POST /api/logout, GET /api/me, GET/POST /api/watchlist, DELETE /api/watchlist/:id, GET/POST /api/journal, PUT/DELETE /api/journal/:id.

Source import and integration testing are pending. See AI_USE.md for disclosure.
