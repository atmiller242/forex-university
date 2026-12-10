# Forex University

Requires Node.js 22.13 or newer. On Windows extract the ZIP, stop old servers, then double-click START-WEBSITE.bat. It installs packages, builds React and starts Express on port 4000. Refresh the browser if it opens before startup. Register on Account before using Journal. SQLite creates its database automatically in server/data. No Neon account required. Market data uses Frankfurter daily reference rates, not live quotes. Internet access is required for installation and market data.

Development: npm install, npm run dev. Open localhost:5173. Production: npm install, npm run build, npm start. Deploy as one Node web service with HTTPS and persistent disk; set NODE_ENV=production. Do not deploy SQLite to an ephemeral filesystem. Set DATABASE_URL=file:/var/data/forex.sqlite (adjust to the mounted disk) and PORT as required by host. Custom domain and hosting account must be configured by owner. Course text is introductory demo content, not approved academy material.

API: GET markets, GET history, POST register/login/logout, GET me, GET/POST/DELETE watchlist, GET/POST/PUT/DELETE journal. Journal and watchlist are scoped to signed-in users. Test registration, login, CRUD, restart persistence, mobile layout, and market availability before submission.

Render: the included render.yaml defines a paid persistent-disk service. Review costs before provisioning.
