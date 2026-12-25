# Shankar Pote Dance & Zumba Studio – deploy on Vercel

Pages: / (home), /about, /services, /classes, /events, /contact. Staff app: /app

1. Put this folder on GitHub (or run `npx vercel` inside it) and import it in Vercel. No build settings needed.
2. Project -> Storage -> Marketplace -> **Upstash Redis** (free) -> connect to the project.
3. Project -> Settings -> Environment Variables:
   - SESSION_SECRET = long random string (30+ characters)
   - SETUP_KEY = private word only the owner knows
   - NOTIFY_EMAIL = the email that should receive every new request (comma-separate for more than one)
   - RESEND_API_KEY = API key from https://resend.com (free). With the default sender, Resend only delivers to the email you signed up to Resend with, so sign up with NOTIFY_EMAIL. To email any address, verify a domain in Resend and set MAIL_FROM, e.g. `Studio <requests@yourdomain.com>`.
4. Redeploy, open /app, create the owner account with the setup key.
5. Owner tab -> Accounts: create staff logins. Requests tab: Accept / Decline website requests. Owner tab -> Download Excel.

Every class or event request from the website is saved in the Requests queue (even if email is not set up) and emailed to NOTIFY_EMAIL.
