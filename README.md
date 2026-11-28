# Email Verification Prototype

A Netlify Functions prototype for issuing email codes and verifying submissions against a database.

## Features

- Send a code by email.
- Check a submitted code against stored state.

## Technology

JavaScript, Netlify Functions, PostgreSQL, and Nodemailer.

## Setup and usage

Install Node.js and the Netlify CLI. From `otp-neon-email-verification/` run `npm install` and `netlify dev` using a separate test database and mailbox.

Provide `NETLIFY_DATABASE_URL`, `EMAIL_USER`, and `EMAIL_PASS` for a test database and mailbox. Start the development server from the nested application directory. Review expiry, random-code generation, and attempt limits before using it for authentication.
