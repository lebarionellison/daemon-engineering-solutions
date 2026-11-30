# DAEMON Engineering Solutions — Website inquiry intake and email alerts

## What is implemented

- Public website inquiries submit to the Cloudflare Worker endpoint `POST /api/leads`.
- The Worker validates the request and stores it in the existing Cloudflare D1 database bound as `DB`.
- The private inquiry dashboard is available at `/admin` and requires the `DASHBOARD_PASSWORD` Worker secret.
- The Worker can send an email notification through Resend after the D1 insert succeeds.
- The public form reports whether the inquiry was stored and whether an email notification was actually sent.
- If Resend is not configured, the inquiry is still stored in D1; the page explicitly says email alerts are not configured.

## Enable immediate inbox notifications

Email delivery requires a Resend account, a verified sending domain and Worker secrets. These account credentials must never be committed to GitHub.

1. Create or sign in to a Resend account at https://resend.com/.
2. Add and verify a domain you control in Resend. Follow Resend's DNS instructions before using that domain as a sender.
3. In Cloudflare Dashboard, open **Workers & Pages → daemon-engineering-solutions → Settings → Variables and Secrets**.
4. Add the following as **secrets**:
   - `RESEND_API_KEY`: the Resend API key.
   - `RESEND_FROM`: a verified sender, for example `Daemon Engineering Solutions <notices@YOUR-VERIFIED-DOMAIN>`.
5. Optionally add `LEADS_TO_EMAIL` as a variable with the inbox that should receive new inquiries. If omitted, the Worker sends to `daemonengineeringsolutions@gmail.com`.
6. Save the settings and redeploy the Worker using the existing deployment workflow. Keep the deployment approval gate enabled.
7. Submit a test inquiry from the homepage. The success message should say that the request was stored and the email notification was sent.
8. Check `/api/health`; `email_notifications` should report `configured` when both required secrets are present.

The Worker inserts the lead into D1 before attempting the notification. If Resend is unavailable or rejects the message, the inquiry remains in the D1 queue and the form will not claim an email was sent. Check the Resend logs and the `/admin` lead queue when troubleshooting.

## Lead storage and administration

The Worker uses the existing D1 binding in `wrangler.toml`. Do not replace its database ID with a placeholder. The admin page lists recent leads and supports the existing statuses: new, contacted, qualified and closed.

Keep `DASHBOARD_PASSWORD` configured as a long, unique secret. Do not share it or place it in source code. The public form does not require visitors to create an account.

## Data collected

The public form collects name, email, optional organization, inquiry type and message. A hidden honeypot field is used as a basic spam check. Do not invite visitors to submit passwords, API keys, private keys, confidential production manifests or sensitive personal information.

Inquiry data is stored in Cloudflare D1. If email alerts are enabled, the notification content is sent to Resend for delivery to the configured inbox. Review the website Privacy Policy and the relevant provider terms before enabling the integration.

## Current limitations

- Email delivery is not active until the Resend secrets are configured in Cloudflare and the Worker is redeployed.
- The site does not send SMS or guarantee instant human response.
- The form is an inquiry intake channel, not an emergency support channel or secure document-upload portal.
