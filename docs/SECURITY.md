# Forex University Security Review

The application stores student accounts, practice trades and watchlists. The following three OWASP Top 10 risks are relevant.

## Broken access control
The API checks a session token before allowing access to journal or watchlist records. SQL queries include the authenticated user's ID so that users cannot read, edit or delete another student's records. Session cookies are HTTP-only and SameSite Strict, with Secure enabled in production.

## Injection
Database operations use parameterized SQL instead of joining user input into SQL statements. The server validates currency pairs, numeric prices, trade directions and note length. Emails and notes are trimmed. React renders notes as text rather than raw HTML. Request bodies have a size limit.

## Authentication failures
Passwords are stored as salted scrypt hashes rather than plaintext. Random session tokens expire after 24 hours. Request rate limiting reduces repeated attempts. Production must use HTTPS. Database configuration belongs in environment variables and database files and local .env files are excluded from Git.

## Verification and limitations
These controls were reviewed in source code; end-to-end security tests, dependency auditing, HTTPS verification and cross-account authorization tests remain pending. Account recovery and stronger abuse monitoring are future improvements. No real financial transactions are supported.
