# TrustLens

TrustLens is an AI-powered student safety tool that helps people detect scams, manipulation, and suspicious digital requests before they lose money, data, or trust.

Live demo: `https://rohan5commit.github.io/trustlens-ai/`  
GitHub repo: `https://github.com/Rohan5commit/trustlens-ai`

## Pitch in One Sentence

TrustLens helps students detect scam messages, fake internships, phishing links, and suspicious offers before they lose money or data.

## The Problem

Everyday users are now asked to make high-stakes trust decisions constantly:

- Is this internship real?
- Is this rental listing legitimate?
- Is this scholarship message fake?
- Is this link from my bank, school, or toll provider safe?

Scammers increasingly use professional copy, urgency, authority, and AI-generated language. Most people do not know what red flags to look for in the moment, especially when they feel pressure to act quickly.

## The Solution

TrustLens gives users an immediate, explainable trust verdict.

Users can:

- Paste a suspicious message, email, or DM
- Add a suspicious URL
- Upload a screenshot for browser-based OCR extraction

TrustLens then returns:

- A risk score
- Likely scam pattern
- Clear evidence for why it was flagged
- Safe next steps
- A copyable safe reply draft
- A pitch-ready summary report

## Why This Idea Wins INNOSpark

### 1. Innovation

This is not just another chatbot. TrustLens applies AI to a high-friction, high-stakes consumer problem: deciding who and what to trust online.

### 2. Real-World Impact

TrustLens starts with one urgent wedge: students.

- Fake internships
- Scholarship phishing
- Campus housing scams
- Student portal credential theft
- "Pay this fee now" opportunity scams

That makes the product easy to pitch in a school competition, easy for judges to relate to, and still broad enough to expand later into families, renters, job seekers, and banks.

### 3. Feasibility

The prototype is realistic for a solo student:

- Static site hosted on GitHub Pages
- Browser OCR using Tesseract.js
- Explainable local risk engine in vanilla JavaScript
- Optional free-tier Groq API enhancement through a secure Cloudflare Worker proxy

### 4. Presentation Quality

This demos extremely well on stage:

1. Load a prebuilt scam scenario.
2. Show the instant risk verdict.
3. Swap in a screenshot and run OCR.
4. Explain how TrustLens protects real people in real time.

## Why This Starts With Students

Students are a strong launch wedge because they are hit with high-volume, high-pressure scams at exactly the moment they are making life-changing decisions.

- Internship and job offers feel exciting, so urgency works
- Scholarship scams exploit financial pressure
- Student portal phishing targets accounts with real value
- Housing scams hit students moving fast and paying deposits

Starting with students makes the pitch sharper. Expanding from students makes the business larger.

## Product Features

### Landing Experience

- Bold, polished product website
- Clear value proposition
- Judge-friendly product framing
- Visual narrative around impact, innovation, and feasibility

### Analysis Workspace

- Text analysis
- URL risk analysis
- Screenshot upload and OCR
- Dynamic risk ring and verdict state
- Pattern bars for scam categories
- Evidence cards
- Safe-action playbook
- Copyable safe reply
- Shareable report summary

### Demo-Ready Scenarios

- Internship scam
- Scholarship phishing
- Rental deposit scam
- Fake toll notice

## How It Works

### Local Trust Engine

The browser-side engine detects signals like:

- Urgency pressure
- Payment extraction
- Credential theft attempts
- Authority impersonation
- Suspicious links
- Emotional manipulation

These are converted into weighted pattern scores and an overall risk verdict.

### OCR Layer

Users can upload a screenshot of a suspicious conversation or message. TrustLens uses Tesseract.js in the browser to extract text, then sends that extracted content through the same trust engine.

### Optional Cloud AI Layer

The app now supports a secure Cloudflare Worker proxy for Groq. That keeps the real `GROQ_API_KEY` off the frontend while still letting the GitHub Pages app request richer AI explanations.

The frontend now ships with the deployed proxy URL prefilled, while the browser API key remains blank by default:

```js
proxyUrl: "", // Fill this in with your deployed Cloudflare Worker URL for secure cloud AI.
apiKey: "", // Optional browser fallback for temporary testing only. Do not ship a real key in the frontend.
```

The included worker lives in `cloudflare/worker.js`, and the repo includes `wrangler.toml` plus a GitHub Actions deploy workflow for free-tier deployment.

## What Makes This Different From ChatGPT

TrustLens is not a general chatbot. It is a purpose-built, explainable scam-risk engine.

What it adds beyond a generic LLM chat experience:

- Screenshot OCR in the same flow
- URL and domain risk detection
- Weighted scam-pattern scoring
- Evidence cards instead of vague answers
- Safe next steps and a reply draft
- A repeatable, demo-ready interface built for trust decisions

The product feels narrower than ChatGPT, and that is the point. It is opinionated, faster to use, and easier to trust for one critical job.

## Tech Stack

- Frontend: HTML, CSS, vanilla JavaScript
- Hosting: GitHub Pages
- OCR: Tesseract.js
- Secure AI proxy: Cloudflare Workers
- Optional AI API: Groq free tier
- Version control: GitHub

## Cloud-Only Build Philosophy

This project is designed to be demoed entirely from a public URL. No local server is required for presentation. The product can be opened directly from GitHub Pages, and the secure cloud path is handled by the included Cloudflare Worker proxy so the real Groq key never has to live in frontend code.

## Secure Proxy Setup

The repo now includes a production-safe cloud path.

1. Add GitHub repository secrets named `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `GROQ_API_KEY`.
2. Let the included workflow deploy the worker from `cloudflare/worker.js`.
3. The public app already points at the deployed Worker URL by default. If you rotate or replace the worker, update `proxyUrl` in `assets/js/config.js` or paste the new URL into the app's **Cloud Setup** drawer.
4. Leave the browser-side API key blank for the public demo.

A quick setup guide lives in `cloudflare/README.md`.

## Repository Structure

```text
trustlens-ai/
├── index.html
├── app.html
├── README.md
├── PITCH_SCRIPT.md
├── wrangler.toml
├── cloudflare/
│   ├── README.md
│   └── worker.js
├── .github/workflows/
│   └── deploy-cloudflare-proxy.yml
└── assets/
    ├── css/styles.css
    ├── icons/
    └── js/
        ├── app.js
        ├── config.js
        ├── data.js
        ├── engine.js
        └── site.js
```

## Why This Can Become a Business

TrustLens can start as a student safety tool and expand outward in layers.

Launch wedge:

- Student scam detection for internships, scholarships, housing, and phishing

Expansion path:

- School and university safety partnerships
- Family trust dashboards
- Browser extension and messaging share flows
- Bank and fintech anti-fraud companion tools

Potential revenue models:

- School and university subscriptions
- Consumer premium safety plans
- Bank and fintech integrations
- Fraud prevention SaaS for support teams

That combination makes TrustLens feel like more than a prototype. It feels like a focused wedge into a large trust-and-safety market.

## Why Judges Should Remember It

Most student AI demos focus on productivity. TrustLens focuses on protection.

That makes it:

- Emotionally resonant
- Socially valuable
- Commercially expandable
- Easy to demonstrate live
- Hard to forget

## Demo Flow

1. Open the live app in stage mode.
2. Start with the `Internship Scam` preset.
3. Show the risk score, evidence cards, and safe reply draft.
4. Upload a screenshot to show OCR-based analysis.
5. Explain how TrustLens starts with students and expands to families, schools, and banks.

## Next Steps

- Add multilingual scam detection
- Add browser extension support
- Add report/export sharing
- Add platform-specific scam pattern packs
- Add shareable school safety dashboards

## Built For

INNOSpark student pitch competition  
Theme fit: AI tool, real-world impact, broad user base, feasible solo build, strong demo quality
