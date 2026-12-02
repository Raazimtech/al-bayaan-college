# ALBAYAAN.PRO

Al-Bayaan College online learning platform.

## Source structure

This is a static website built with plain HTML, CSS and JavaScript. It does not require Next.js, TypeScript, a package manager or a build step.

- `index.html` — complete static homepage and initial featured course cards; public content is visible without Supabase
- `catalog.js` — static course and package catalogue, including the IDs that link catalogue entries to backend enrolment records
- `styles.css` — responsive navy, white and light-blue design
- `app.js` — client-side routes, student portal and admin dashboard; Supabase is loaded only when a backend feature is opened
- `config.js` — public Supabase project URL and publishable key
- `assets/al-bayaan-logo.svg` — white-background SVG crest artwork
- `supabase/functions/admin-users/index.ts` — server-side admin-only user management
- `supabase/migrations/` — one-time billing and bootstrap migration source
- `.github/workflows/validate-static.yml` — automated HTML and JavaScript checks
- `vercel.json` — static hosting headers and clean URLs

## Pages

Home, Courses, Course Details, Register, Login, Student Dashboard, Learning Page, Admin Dashboard, Packages, Password Reset and First Administrator Bootstrap.

## Brand palette

- Navy: `#162E4B`
- Deep action blue: `#052B55`
- Pale blue: `#E6F0FE`
- Soft blue: `#EDF4FE`
- White: `#FFFFFF`
- Light grey: `#F4F6FA`

The supplied crest reference is recreated as a white-background SVG asset in `assets/al-bayaan-logo.svg`.

## Courses and payment

All 16 course names, descriptions, prices and public cards are shipped in `catalog.js` and rendered from the static website. The browser does not request course catalogue records from Supabase to display the homepage, course list or course details. Their matching IDs are retained in the catalogue so payments and entitlements map to the correct backend records. All individual courses are one-time USD purchases. Once a payment is verified and approved, course access is permanent unless an administrator revokes it.

Packages:
- Basic — $15
- Premium — $25
- Pro — $50

Package inclusions are intentionally not invented. The administrator configures package inclusions after the academy confirms them. Package names and prices are static in `catalog.js`; only the inclusion mapping is read from Supabase when package details or the admin package editor are opened. Package purchases are one-time payments; the included course list is snapshotted when a payment request is submitted.

Payment methods:
- Zaad — 0636042512
- Waafi — 0636042512

Students submit a transaction reference and payment screenshot. Administrators manually verify the transfer before approving access. Uploading a screenshot never approves a payment automatically.

## Supabase

Project reference: `xekjfcmgrvosbrmkdwhh`.

The frontend contains only the Supabase publishable key. It is not loaded or used to render the public homepage/course catalogue; the Supabase SDK is loaded on demand for authentication, checkout, student access, admin functions and private learning content. The service-role key is not stored in browser code or this repository.

The connected database includes profiles, course records used for payment/entitlement integrity, packages, package inclusions, sections, lessons, materials, payment requests, package payment snapshots, subscriptions (reserved for future billing, not used for individual courses), permanent course entitlements, lesson progress and audit logs. The public catalogue does not read course metadata from these tables.

All exposed application tables use Row Level Security. Payment screenshots and learning PDFs use private Storage buckets. Signed URLs are created only after the relevant access check.

The `admin-users` Edge Function validates the signed-in user and administrator role before using the service-role key for protected Supabase Auth Admin operations.

## First administrator: one-time bootstrap

1. Register a normal student account with the email that should own the academy.
2. Verify the email if Supabase email confirmation is enabled, then sign in.
3. Open `bootstrap.html`.
4. Enter the private one-time code supplied separately to the platform owner.
5. The database validates the code, promotes that signed-in account to administrator and consumes the bootstrap state in the same transaction.

The bootstrap code itself is not in this repository. Only its SHA-256 hash is stored in the database. The bootstrap is locked after the first successful use; no public admin registration or second-admin bootstrap is available.

## Admin capabilities

- Approve or reject manual payments and view payment proof
- View the static course catalogue and manage its learning content: sections, lessons, video links and PDF materials
- Manage packages and their confirmed course inclusions
- Change Zaad and Waafi account numbers
- View students, edit names and email addresses, send password-reset emails, suspend or restore accounts
- Grant and revoke permanent course access
- Change the administrator's own password

## Deployment status

The website source and Supabase integration source are stored in this repository. The connected Supabase project has been configured separately. A production hosting deployment and production-domain Auth redirect configuration still need to be completed after the academy chooses its final hosting URL.

For Vercel, import this repository with the repository root as the project root. No build command is needed; serve the static files directly. The homepage contains real HTML content and featured course cards, so it can render without a Supabase response or the Supabase JavaScript SDK. Set Supabase Auth Site URL and allowed redirect URLs to the final domain before enabling live registration and password recovery.

## Static catalogue change policy

Course names, descriptions, levels, lesson counts and prices are static website data. They are not editable from the Admin Dashboard because editing only the database would cause the public price and server-side payment amount to disagree. When the academy changes these catalogue details, update `catalog.js` and the corresponding course record in Supabase together, then deploy. Administrators can add and manage sections, lessons, video links and PDF materials from the Content tab.

## Important security notes

- Unlisted YouTube videos are not private; anyone who obtains the URL may share it. The platform gates lesson metadata and PDFs, but YouTube cannot provide strict video access control.
- Private PDFs and payment screenshots are accessed through short-lived signed URLs.
- Never add the Supabase service-role key or plaintext administrator bootstrap code to this repository.
- SMTP, a custom domain, paid hosting and any future private video delivery may have separate costs.
