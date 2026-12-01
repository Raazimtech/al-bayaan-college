# ALBAYAAN.PRO

Al-Bayaan College's online learning platform.

## Platform

- Next.js App Router, TypeScript, Tailwind CSS
- Supabase Auth, PostgreSQL and private Storage
- Vercel deployment target
- English and Somali interface support
- Original Al-Bayaan College logo and navy/light-blue identity

## Catalogue and pricing

The database contains the 16 individual courses and their supplied USD prices. Every individual course is configured as a one-time purchase. Once the payment is approved, course access is permanent unless an administrator revokes it.

Separate packages are configured:
- Basic — $15
- Premium — $25
- Pro — $50

Package inclusions and billing modes must be confirmed by the academy before package enrollment is enabled.

## Manual payments

- Zaad: 0636042512
- Waafi: 0636042512

Students submit a transaction reference and payment screenshot. Administrators must verify the transaction independently before approving access.

## Supabase

Project reference: `xekjfcmgrvosbrmkdwhh`

The application schema has 13 public tables with Row Level Security enabled. Two private Storage buckets are configured: `payment-proofs` and `course-materials`.

Database migrations have been applied directly to the connected Supabase project. The repository still needs the matching source and migration files before it is a reproducible deployment.

## First administrator

The application is designed for a single initial administrator bootstrap.

1. Register the intended account as a normal student.
2. Sign in to that account.
3. Open `/admin/bootstrap`.
4. Enter the private one-time code supplied directly to the platform owner.

The code is stored only as a hash in Supabase. A database lock ensures the bootstrap can be consumed once only. Once used, it closes permanently. There is no second-admin creation flow.

Never commit the bootstrap code to this repository.

## Current delivery state

- Supabase database, course catalogue, payment methods, private buckets and security policies: configured.
- Individual course billing: enforced as one-time.
- First-admin bootstrap: installed and unused.
- Application source upload to this repository: not yet complete.
- Vercel deployment: not yet configured or verified.

Do not treat this repository as deployed until the application source is present, a production build succeeds, and the deployment URL is verified.
