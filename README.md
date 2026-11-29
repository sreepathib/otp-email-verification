# Email Verification Prototype

A Netlify Functions prototype for issuing email codes and verifying submissions against a database.

## Features

- Send a code by email.
- Check a submitted code against stored state.

## Technology

JavaScript, Netlify Functions, PostgreSQL, and Nodemailer.

## Setup and usage

Install Node.js and the Netlify CLI. From `otp-neon-email-verification/` run `npm install` and `netlify dev` using a separate test database and mailbox.

Set a new random server-side `OTP_SIGNING_KEY` of at least 32 bytes. Provide `NETLIFY_DATABASE_URL`, `EMAIL_USER`, and `EMAIL_PASS` for a test database and mailbox. Start the development server from the nested application directory. 

## Challenge lifecycle

Each address can request one six-digit code per minute. Codes expire after ten minutes. Verification allows five attempts and consumes a matching code in a single database update. The database stores an HMAC for each new code. Request a new code after upgrading. PostgreSQL and SMTP credentials belong in the hosting environment.
