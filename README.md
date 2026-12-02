# Al-Bayaan College

Al-Bayaan College's public website and online learning platform.

## Site structure

The project uses plain HTML, CSS and JavaScript. It does not require Next.js, TypeScript, a package manager or a build step.

- `index.html` — long-form public homepage with three featured programmes
- `courses.html` — dedicated catalogue page with all 16 programmes, search and level filtering
- `course-details.html` — individual course information and enrolment
- `packages.html` and `package-details.html` — package catalogue and inclusions
- `login.html` and `register.html` — shared sign-in and student registration experience
- `dashboard.html` — protected student portal
- `learning.html` — protected course learning space
- `checkout.html` — payment submission
- `admin.html` — role-protected administration workspace
- `reset-password.html` — password recovery
- `bootstrap.html` — one-time first-administrator activation
- `catalog.js` — static public course and package metadata
- `styles.css` — shared responsive visual system
- `app.js` — shared page rendering, navigation, authentication and application logic
- `config.js` — public Supabase URL and publishable key
- `supabase/functions/admin-users/index.ts` — server-side administrator-only user management
- `supabase/migrations/` — database migration source
- `vercel.json` — static hosting headers and clean URLs

The page files are actual HTML entry points. They are no longer redirect stubs pointing back to the homepage. Shared application logic is loaded by each entry point.

## Brand and visual direction

The public brand is **Al-Bayaan College**. Do not use ALBAYAAN.PRO as the displayed institution name.

The original supplied logo is stored as `al bayaan logo.png` in the repository root and is used unchanged in the site header, footer and favicon. The older `assets/al-bayaan-logo.svg` is a legacy recreated asset and is not used by the redesigned pages.

The site uses a restrained navy, white and pale-blue palette with editorial typography, asymmetric layouts, designed educational motifs and a cloud-and-shape transition into the footer. No people photography or generic stock-photo backgrounds are used.

Educational PNG illustrations mentioned by the owner have not yet been uploaded to the repository. Once supplied, they can be placed as public art-direction assets on the site, or stored as protected course materials depending on their intended use.

## Public catalogue and featured courses

The homepage displays three featured programmes only. The complete catalogue is on `courses.html`.

All 16 course names, descriptions, levels, lesson counts and public prices are stored in `catalog.js`. The browser does not request course catalogue records from Supabase to display the homepage or course list. Matching IDs are retained so payment and entitlement records map to the correct backend records.

Course metadata is static. When the academy changes names, descriptions, levels, lesson counts or prices, update `catalog.js` and the corresponding database record together. Administrators manage course sections, lessons, video links and PDF materials through the Content tab.

## Courses and payment

Individual course purchases are one-time USD payments. Once a payment is verified and approved, course access is permanent unless an administrator revokes it.

Packages:
- Basic — $15
- Premium — $25
- Pro — $50

Package inclusions are intentionally not invented. The administrator configures package inclusions after the academy confirms them. Package names and prices are static in `catalog.js`; only the inclusion mapping is read from Supabase when package details or the admin package editor are opened.

Payment methods:
- Zaad — 0636042512
- Waafi — 0636042512

Students submit a transaction reference and payment screenshot. Administrators manually verify the transfer before approving access. Uploading a screenshot never approves a payment automatically.

## Access control and private files

Public website artwork, the public logo and public course-preview imagery are visible to everyone. They are ordinary static web assets and must not contain private lesson material.

Course PDFs and payment screenshots are stored in private Supabase Storage buckets. The learning page requires a signed-in account and checks for an active entitlement to the requested course. RLS policies and Storage access rules protect direct data access; private files are delivered through short-lived signed URLs after the access check. Registration alone does not grant access to paid course materials.

Unlisted YouTube videos are not private. Anyone who obtains an unlisted URL may share it outside the platform. Strict video access control would require a private video delivery provider.

## Supabase

Project reference: `xekjfcmgrvosbrmkdwhh`.

The frontend contains only the Supabase publishable key. The Supabase SDK is loaded on demand for authentication, checkout, student access, administration and private learning content. The service-role key is not stored in browser code or this repository.

The connected database includes profiles, course records used for payment and entitlement integrity, packages, package inclusions, sections, lessons, materials, payment requests, package payment snapshots, permanent course entitlements, lesson progress and audit logs.

The `admin-users` Edge Function validates the signed-in user's administrator role before using the service-role key for protected Supabase Auth Admin operations.

## Administrator sign-in

There is one sign-in page for students and the administrator. After authentication, the application reads the account role: student accounts are routed to the student portal and the administrator account is routed to the admin workspace. Opening the admin page does not grant administrator permission; the role is checked server-side through protected database policies and functions.

The first administrator is activated through the one-time bootstrap flow:
1. Register a normal account using the intended administrator email.
2. Verify the email if email confirmation is enabled, then sign in.
3. Open `bootstrap.html`.
4. Enter the private one-time code supplied separately to the platform owner.
5. The database promotes that signed-in account to administrator and permanently consumes the bootstrap state.

The bootstrap code itself is not in this repository. Only its SHA-256 hash is stored in the database.

## Admin capabilities

- Approve or reject manual payments and view payment proof
- View the static catalogue and manage sections, lessons, video links and PDF materials
- Manage package inclusions
- Change Zaad and Waafi account numbers
- View students, edit names and email addresses, send password-reset emails, suspend or restore accounts
- Grant and revoke permanent course access
- Change the administrator's own password

## Deployment

The source is prepared for static hosting. A production deployment and production-domain Supabase Auth redirect configuration must be verified separately; repository commits do not prove that a live deployment is working.

For Vercel, import this repository with the repository root as the project root. No build command is required. Set the Supabase Auth Site URL and allowed redirect URLs to the final domain before enabling public registration and password recovery.

## Brand palette

- Navy: `#162E4B`
- Action blue: `#123E67`
- Pale blue: `#EAF2FB`
- Soft blue: `#F3F7FC`
- White: `#FFFFFF`
- Light grey: `#F4F6FA`

