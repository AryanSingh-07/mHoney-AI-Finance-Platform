Resend setup and testing

This repo uses Resend for transactional emails. Notes and quick steps:

Environment variables

- `RESEND_API_KEY`: your Resend API key (required).
- `RESEND_FROM` (optional but recommended): a verified sender address, e.g. "Finance App <no-reply@yourdomain.com>". If not set, the app will use the onboarding address `onboarding@resend.dev` which is restricted to the Resend account owner / test recipients.
- `RESEND_TEST_RECIPIENT` (optional for local testing): when using the default onboarding `resend.dev` address you can set this to your email to allow sending while you haven't verified a domain.

Example in `.env`:

```
RESEND_API_KEY=re_xxx
RESEND_FROM="Finance App <no-reply@yourdomain.com>"
RESEND_TEST_RECIPIENT=you@example.com
```

Why you saw blocked deliveries

- Resend's onboarding domain (`resend.dev`) can only send to the account owner / allowed test recipients. If you try to send to arbitrary recipients (like someone else's Gmail) from the onboarding `resend.dev` address, Resend will block the send.

Recommended steps to send to arbitrary recipients

1. Open the Resend dashboard: https://resend.com
2. Go to "Domains" and add your sending domain (e.g. `yourdomain.com`).
3. Add the DNS records Resend provides (SPF, DKIM) to your DNS provider.
4. Wait for Resend to verify the domain.
5. Set `RESEND_FROM` in your environment to use an address on your verified domain and restart the app.

Local dev alternative

- If you want to test without verifying a domain, set `RESEND_TEST_RECIPIENT` in `.env` to your email address and leave `RESEND_FROM` unset (so it uses the onboarding address). The app will allow sending only to that one test recipient.

Diagnostics

- Check the server logs for the following messages when sending a quick report:
  - `Resend: email sent { to, subject, id, status }`
  - `QuickReport: emailed report { userEmail, emailResult }`
- Check the Resend dashboard Activity / Events for the message ID returned.
- If you see a message indicating the resend.dev restriction, follow the steps above.
