# Certificate Spark

3D Animated Certificate Generation Website (with QR + Unique Code Verification)

## Project Overview

Build a modern, 3D-animated web application that lets an organiser generate merit certificates in bulk for event participants. Each certificate must have a unique QR code and a unique verification code. Scanning the QR (or entering the code) should open a public verification page showing that participant's details and event participation status.

---

## Tech Stack (suggested)

- **Frontend:** React (Next.js) + Tailwind CSS

- **3D/Animation:** Three.js (via React Three Fiber) for background/hero scenes, Framer Motion for UI transitions

- **Backend:** Node.js/Express or Next.js API routes

- **Database:** PostgreSQL / MongoDB (store organiser, event, participants, certificate records)

- **QR Generation:** `qrcode` npm package

- **Unique Code:** short alphanumeric ID (e.g. `EVT-2026-XJ4K9`) generated per certificate, stored with a hash for verification

- **PDF/Image Export:** `html-to-image` / `pdf-lib` / `canvas` to render final certificate as downloadable PDF/PNG

- **Storage:** cloud storage (S3/Cloudinary) for generated certificate files and QR images

---

## Core User Flow

### Step 1 — Organiser & Event Setup

A form where the organiser enters:

- Organisation/Institute name + logo upload

- Event name, date, venue

- Event theme/category (e.g. Hackathon, Sports, Academic, Coding Contest)

- Signatory name(s), designation, signature image upload

- Optional: event description (used later in QR verification page)

### Step 2 — Template Selection

- Show a gallery of certificate templates (3D flip/hover cards) filtered/suggested by the theme chosen in Step 1

- Live preview with organiser's logo/name auto-populated into the template

- Allow color/font customization (accent color, border style)

### Step 3 — Merit Category & Quantity

- User selects which merit ranks to generate: 1st, 2nd, 3rd, Participation, Special Mention, custom rank names

- For each rank, user enters the number of certificates needed

- User uploads/enters participant list per rank (Name, optional Email, optional Team/Roll No.) — support manual entry or CSV/Excel upload

### Step 4 — Bulk Generation

- System generates one certificate per participant with:

  - Unique QR code (encodes a verification URL, e.g. `yourdomain.com/verify/EVT-2026-XJ4K9`)

  - Unique alphanumeric code printed on the certificate (as human-readable backup to QR)

  - Participant name, rank, event details auto-filled into the chosen template

- Show a 3D animated "generating" sequence (progress indicator) while certificates render

- Bulk download as ZIP (PDF/PNG per participant) + downloadable master list (CSV mapping name → code)

### Step 5 — QR Verification Page (Public-facing)

When the QR is scanned or code entered manually:

- Show a clean verification page displaying: participant name, rank/merit, event name, organiser, date, "✅ Verified — Participated in [Event Name]"

- Include organiser logo and a "Verified by [Platform Name]" badge

- Should work without login (public read-only page)

- Handle invalid/tampered codes gracefully ("Certificate not found" state)

---

## 3D & Animation Requirements

- Animated 3D hero section on the landing page (e.g. floating certificate/medal/trophy models, rotating on scroll or mouse-move via Three.js/React Three Fiber)

- Smooth page transitions between steps (Framer Motion)

- Template gallery cards with 3D tilt/hover effect

- Certificate "generation" step shown as an animated stack/printing effect

- QR verification success state with a subtle celebratory animation (confetti/checkmark scale-in)

- Keep animations performant — lazy-load 3D assets, provide reduced-motion fallback

---

## Suggested Additions (beyond your original spec)

1. **Admin Dashboard** — organiser can log in, view all past events, re-download certificates, see verification/scan analytics (how many times each QR was scanned, from where).

2. **Anti-forgery security** — sign each code with HMAC/hash so codes can't be guessed or faked; QR encodes a token, not raw data.

3. **Email delivery** — auto-email each participant their certificate + QR directly after generation.

4. **Custom domain per organiser** (white-labeling) — e.g. `verify.college.edu/EVT-XJ4K9`.

5. **Revocation** — organiser can revoke/invalidate a specific certificate if issued by mistake.

6. **Multi-language certificate support**.

7. **Template marketplace/upload** — organiser can upload their own certificate design (PSD/PNG with placeholder fields) instead of only picking from presets.

8. **Analytics dashboard** — scan location/time heatmap for verification links.

9. **Bulk CSV import validation** — detect duplicate names/emails before generation.

10. **Social share** — participants can share their verified certificate link on LinkedIn.

---

## Deliverable Expectations

- Fully responsive (desktop + mobile)

- Clean, modern UI (rounded cards, soft shadows, gradient accents matching event theme)

- Fast bulk generation (should handle 500+ certificates without UI freeze — use background job/queue if needed)

- Downloadable outputs: individual PDFs, ZIP of all, CSV of codes

Create a 3D interactive background using Three.js with floating particles that react to mouse movement.

Build a modern 3D website. Integrate Spline for the hero 3D model, use Framer Motion for smooth text reveals on scroll, and use Tailwind CSS for a glassmorphism UI style

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c148dd44-9bf9-4013-8914-fe32a362a02c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
