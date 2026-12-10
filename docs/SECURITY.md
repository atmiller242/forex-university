# Forex University Security Review

**Aiden Miller**

Forex University stores student accounts, practice trades and currency watchlists. Since users have personal accounts and saved information, security is an important part of the application.

## Broken Access Control

In `server/src/index.js`, the server checks the user's session before allowing access to journal entries or watchlists. Database queries include the user's account ID to prevent users from accessing or changing another person's records. Session cookies also use HTTP-only and SameSite Strict settings.

## Injection

In `server/src/index.js`, database queries use parameters instead of placing user input directly into SQL statements. The server checks currency pairs, trade directions, prices and note lengths before saving information. Emails and notes are also trimmed. These precautions help prevent SQL injection and reduce the risk of malicious input.

## Authentication Failures

Passwords are protected using salted scrypt hashing instead of being stored as plain text. Session tokens are randomly generated and expire after 24 hours. Rate limiting is also used to reduce repeated requests.

The database connection is configured through an environment variable in `server/src/db.js`. Private environment files and database files are excluded from GitHub. The website is hosted through Render using HTTPS, and secure cookies are enabled in production.

## Testing and Future Improvements

I tested account registration, login, journal operations and database persistence on the deployed website. I restarted the server and confirmed that saved information was still available.

Future improvements include password recovery, stronger monitoring of failed login attempts, dependency auditing and more detailed testing of access between different user accounts. The application is designed for trading education and does not process real financial transactions.