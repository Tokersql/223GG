# 223G

Ready for Render deployment.

## Fix included
- Removed `"type": "module"` because `server.js` uses CommonJS `require()`.
- Pinned Express to 4.21.x so the existing `app.get("*")` fallback works.
- Added Node >=20 engine.
- Includes `/api/health` for Render health checks.
- Includes ID / Steam / player-name filters in the frontend.

## Render
Build: `npm install`
Start: `npm start`
Health check: `/api/health`
