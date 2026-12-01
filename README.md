# ALBAYAAN.PRO

Al-Bayaan College learning platform.

## Frontend

This repository uses plain HTML, CSS and JavaScript. The main application is served from `index.html`; the other HTML files provide direct entry points for the Home, Courses, Course Details, Register, Login, Student Dashboard, Learning, Admin, Packages and Password Reset routes.

The site uses Supabase Auth, PostgreSQL, private Supabase Storage and a protected Edge Function for administrator operations.

## Branding

- Primary navy: `#162E4B`
- Deep blue: `#052B55`
- Pale blue: `#E6F0FE`
- Light blue: `#EDF4FE`
- White: `#FFFFFF`
- Light grey: `#F4F6FA`
- Original crest artwork is represented in `assets/al-bayaan-logo.svg`.

## Courses and pricing

Sixteen individual courses are configured with the prices supplied by the academy. Individual courses use one-time USD payments. Once an administrator approves the payment, access does not expire; an administrator may revoke it.

Packages:
- Basic — $15
- Premium — $25
- Pro — $50

Package inclusions can be configured by the administrator. The academy should confirm which courses belong in each package before accepting package payments.

## Manual payments

- Zaad: 0636042512
- Waafi: 0636042512

Students select a method, submit the transaction reference and upload a payment screenshot. An administrator must independently verify the payment before approval. Screenshots do not trigger automatic approval.

## Supabase project

Project reference: `xekjfcmgrvosbrmkdwhh`

The frontend uses the Supabase publishable key only. The service-role key is never stored in browser code.

The connected database includes:
- Student profiles and roles
- Course catalogue, sections and lessons
- Packages and package course inclusions
- Manual payment requests and approval workflow
- Permanent course entitlements
- Lesson progress
- Audit logs
- Private payment-proof and course-material storage buckets
- Row Level Security policies on application tables

A server-side `admin-users` Edge Function handles administrator-only authentication user operations. It checks the signed-in user's database role before invoking Supabase Auth Admin APIs.

## First administrator bootstrap

The first administrator is created only through the one-time bootstrap page.

1. Register a normal student account using the email address that should own the platform.
2. Confirm the account if email confirmation is enabled, then sign in.
3. Open `bootstrap.html`.
4. Enter the private one-time bootstrap code provided separately to the platform owner.
5. The database verifies the code, promotes that account to administrator and atomically consumes the bootstrap state. Further bootstrap attempts are permanently rejected.

The code is deliberately not committed to this repository. Do not add it to any frontend file, environment variable exposed to the browser, or public source control.

## Admin capabilities

- Review, approve and reject Zaad/Waafi payment requests
- View uploaded payment proofs using short-lived signed URLs
- Manage course catalogue, sections, lessons and PDF materials
- Configure one-time package prices and confirmed inclusions
- Update Zaad and Waafi account numbers
- Review student accounts, edit names/emails, send password-reset emails and suspend/restore student access
- Grant and revoke permanent course access
- Change the administrator's own password

## Deployment

The site is static and intended for Vercel or another static host. For Vercel, import this repository with the project root set to the repository root. No Node build command is required; the application uses static HTML, CSS and JavaScript and loads Supabase JS from the CDN.

Set the Supabase Auth Site URL and allowed redirect URLs to the production domain before enabling registration and password recovery. Configure the academy's preferred email confirmation policy and SMTP provider in Supabase Auth.

## Operational notes

- Unlisted YouTube videos can still be shared by anyone who obtains the URL; embedding them does not make the video private.
- PDF materials and payment screenshots are stored in private buckets and are accessed through short-lived signed URLs after access checks.
- Production SMTP, custom domain registration, paid hosting and video delivery may have separate costs.
- Do not place the Supabase service-role key in this repository.
