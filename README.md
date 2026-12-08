# Zezo Tech

A small Node.js and Express web app with username and password login: sessions, rate limiting and a MySQL user table. It is a learning project, not a production service.

## What works

- `POST /api/signup` creates a user. Username 3 to 32 characters (`a-z`, `A-Z`, `0-9`, `_`, `.`, `-`), password 8 to 72 characters, stored as a bcrypt hash.
- `POST /api/login` checks the password and starts a session.
- `GET /api/me` returns the signed-in user, or 401.
- `GET /api/logout` ends the session.
- Rate limiting (100 requests per 15 minutes per IP), Helmet security headers, CORS limited to `CORS_ORIGIN`.

## What is not here

- No password reset, no email verification, no roles, no account settings.
- Sessions are kept in memory, so they are lost when the server restarts and do not work across more than one process.

## Requirements

- Node.js 18 or newer
- MySQL 8, or MariaDB 10.6 or newer

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create the database and the table:

   ```bash
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS zezo_tech"
   mysql -u root -p zezo_tech < db/schema.sql
   ```

3. Copy the environment file and fill it in:

   ```bash
   cp .env.example .env
   ```

   `SESSION_SECRET` has to be a long random string. Make one with:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

4. Start it:

   ```bash
   npm start
   ```

   It listens on http://localhost:3000. `npm run dev` restarts on file changes.

## API

| Method | Path | Body | Answer |
| --- | --- | --- | --- |
| POST | `/api/signup` | `{"username": "...", "password": "..."}` | 201 with the new user, 409 if the name is taken, 400 if it breaks the rules |
| POST | `/api/login` | `{"username": "...", "password": "..."}` | 200 with the user, 401 if the password or the user is wrong |
| GET | `/api/me` | none | 200 with the signed-in user, 401 if signed out |
| GET | `/api/logout` | none | 200, session destroyed |

## Tests

`tests/auth.spec.ts` covers signup, a duplicate username, a rejected password, an unknown user, and logout ending the session. The tests start the app themselves, so they need the database from step 2.

```bash
npx playwright install chromium   # first time only
npm test
```

## Environment

Everything the app needs is in `.env.example`. Copy it to `.env` and fill it in. `.env` is in `.gitignore` and must never be committed: the app refuses to start when a required value is missing instead of falling back to a default.

## License

MIT, see [LICENSE](LICENSE).
