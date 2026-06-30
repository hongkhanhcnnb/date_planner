# Date Planner Website

A small deployable website for choosing and confirming a date plan.

## Updated requirements

- English UI, not overly cheesy.
- Wording follows the user's role: the final button says `Send plan to him`.
- The user can choose any date with a date picker or the July 2026 calendar.
- July 10 is highlighted as a suggested date, but other dates are selectable.
- Dress code is displayed as color swatches instead of text-only buttons.
- Confirmation email is sent to:
  - `huahongkhanhcnvn2022.1@gmail.com`
  - the email entered on the confirmation screen

## Local setup

```bash
npm install
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Email setup

Create `.env.local` from `.env.example`:

```env
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxx
RECEIVER_EMAIL=huahongkhanhcnvn2022.1@gmail.com
SENDER_EMAIL=onboarding@resend.dev
```

Notes:

- `RECEIVER_EMAIL` is already set to your email.
- For quick testing, Resend can use `onboarding@resend.dev`.
- For production, verify your own domain in Resend and change `SENDER_EMAIL` to an email under that domain.

## Deploy on Vercel

1. Upload the project to GitHub.
2. Import the project in Vercel.
3. Add Environment Variables:
   - `RESEND_API_KEY`
   - `RECEIVER_EMAIL`
   - `SENDER_EMAIL`
4. Deploy.
