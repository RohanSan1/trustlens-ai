# TrustLens

TrustLens is an AI-powered consumer safety tool that helps people detect scams, manipulation, and suspicious digital requests before they lose money, data, or trust.

Live demo: `https://rohan5commit.github.io/trustlens-ai/`  
GitHub repo: `https://github.com/Rohan5commit/trustlens-ai`

## Pitch in One Sentence

TrustLens is the AI layer for digital trust: paste a message, link, or screenshot, and it explains whether you are being manipulated and what to do next.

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

The audience is broad and obvious:

- Students
- Parents
- Seniors
- Job seekers
- Renters
- Anyone receiving suspicious links, offers, or messages

Preventing scams is easy for judges to understand and easy for users to value.

### 3. Feasibility

The prototype is realistic for a solo student:

- Static site hosted on GitHub Pages
- Browser OCR using Tesseract.js
- Explainable local risk engine in vanilla JavaScript
- Optional free-tier Groq API enhancement for richer AI summaries

### 4. Presentation Quality

This demos extremely well on stage:

1. Load a prebuilt scam scenario.
2. Show the instant risk verdict.
3. Swap in a screenshot and run OCR.
4. Explain how TrustLens protects real people in real time.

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

- Fake toll notice
- Internship scam
- Rental deposit scam
- Scholarship phishing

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

The app includes a blank Groq configuration placeholder in `assets/js/config.js`. If a temporary API key is added before the demo, TrustLens can generate richer AI explanations on top of the local heuristics.

The placeholder is intentionally blank:

```js
apiKey: "", // Fill this in before demo if you want live cloud-generated explanations.
```

## Tech Stack

- Frontend: HTML, CSS, vanilla JavaScript
- Hosting: GitHub Pages
- OCR: Tesseract.js
- Optional AI API: Groq free tier
- Version control: GitHub

## Cloud-Only Build Philosophy

This project is designed to be demoed entirely from a public URL. No local server is required for presentation. The product can be opened directly from GitHub Pages, and the optional API key can be entered in the app's settings drawer right before the demo.

## Repository Structure

```text
trustlens-ai/
├── index.html
├── app.html
├── README.md
├── PITCH_SCRIPT.md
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

## Business and Expansion Potential

TrustLens can expand from a pitch prototype into:

- A browser extension
- A messaging share target
- A school safety tool
- A bank anti-fraud companion
- A family trust dashboard

Potential revenue models:

- Consumer premium safety features
- School and university partnerships
- Bank and fintech integrations
- Fraud prevention SaaS for support teams

## Why Judges Should Remember It

Most student AI demos focus on productivity. TrustLens focuses on protection.

That makes it:

- Emotionally resonant
- Socially valuable
- Commercially expandable
- Easy to demonstrate live
- Hard to forget

## Demo Flow

1. Open the live app.
2. Click a preloaded scenario such as `Fake Toll Notice`.
3. Show the risk score, evidence, and safe next steps.
4. Upload a screenshot to show OCR-based analysis.
5. Explain that the same system can protect students, families, and seniors across messaging platforms.

## Next Steps

- Add multilingual scam detection
- Add browser extension support
- Add report/export sharing
- Add platform-specific scam pattern packs
- Move the AI key into a serverless backend for production security

## Built For

INNOSpark student pitch competition  
Theme fit: AI tool, real-world impact, broad user base, feasible solo build, strong demo quality
