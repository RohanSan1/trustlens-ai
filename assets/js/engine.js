import { patternDefinitions } from "./data.js";

const phraseGroups = {
  urgency: [
    "urgent",
    "immediately",
    "right now",
    "within 15 minutes",
    "within 30 minutes",
    "within 24 hours",
    "final notice",
    "final reminder",
    "last warning",
    "act now",
    "today only",
    "expires today",
    "failure to pay",
    "deadline",
    "avoid suspension",
    "account suspension",
    "access suspension",
    "tonight",
    "legal action",
  ],
  payment: [
    "payment",
    "pay now",
    "pay immediately",
    "balance",
    "deposit",
    "penalty",
    "fee",
    "wire transfer",
    "gift card",
    "crypto",
    "bitcoin",
    "bank transfer",
    "onboarding fee",
    "refundable onboarding fee",
    "security deposit",
    "reserve the unit",
  ],
  credentials: [
    "password",
    "otp",
    "verification code",
    "one-time verification code",
    "confirm your",
    "login",
    "sign in",
    "2fa",
    "pin",
    "account number",
  ],
  impersonation: [
    "dmv",
    "toll",
    "vehicle",
    "bank",
    "scholarship",
    "grant",
    "manager",
    "landlord",
    "recruiter",
    "internship",
    "apartment",
    "delivery",
    "government",
    "student portal",
    "legal action",
  ],
  emotion: [
    "congratulations",
    "selected",
    "high demand",
    "limited",
    "secure your slot",
    "lose your slot",
    "lose my slot",
    "penalty",
    "suspension",
    "approved",
    "refundable",
    "abroad",
    "courier the keys",
    "cannot show it in person",
    "avoid",
    "warning",
  ],
};

const shorteners = ["bit.ly", "tinyurl.com", "goo.gl", "t.ly", "is.gd"];

function normalizeText(input) {
  return (input || "").replace(/\s+/g, " ").trim();
}

function matchPhrases(text, phrases) {
  return phrases.filter((phrase) => text.includes(phrase));
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function analyzeUrl(url) {
  if (!url) {
    return { score: 0, evidence: [] };
  }

  const lowered = url.toLowerCase();
  const evidence = [];
  let score = 0;

  if (!lowered.startsWith("https://")) {
    score += 8;
    evidence.push({
      title: "Missing secure protocol",
      detail: "The link does not use HTTPS, which is unusual for trusted services.",
    });
  }

  if (shorteners.some((shortener) => lowered.includes(shortener))) {
    score += 14;
    evidence.push({
      title: "Shortened destination",
      detail: "Shortened links hide where a user will actually land.",
    });
  }

  if (/xn--|\d{1,3}(?:\.\d{1,3}){3}/.test(lowered)) {
    score += 16;
    evidence.push({
      title: "Encoded or numeric domain",
      detail: "Punycode or raw IP addresses often indicate spoofing attempts.",
    });
  }

  if (/[a-z]+-[a-z]+-[a-z]+/.test(lowered)) {
    score += 10;
    evidence.push({
      title: "Synthetic-looking domain",
      detail: "The domain structure looks generated rather than brand-owned.",
    });
  }

  if (/verify|secure|login|update|claim|pay|wallet/.test(lowered)) {
    score += 12;
    evidence.push({
      title: "High-risk path language",
      detail: "Words like verify, login, update, and pay are common in phishing flows.",
    });
  }

  if (/\?.{40,}/.test(lowered) || lowered.length > 90) {
    score += 8;
    evidence.push({
      title: "Long or obfuscated URL",
      detail: "Long query strings are often used to hide suspicious destinations.",
    });
  }

  return { score, evidence };
}

function buildEvidence(matches, urlEvidence) {
  const evidence = [];

  for (const [category, phrases] of Object.entries(matches)) {
    if (!phrases.length) {
      continue;
    }

    evidence.push({
      key: category,
      title: `${titleCase(category)} signals detected`,
      detail: `Matched phrases: ${phrases.slice(0, 4).join(", ")}.`,
    });
  }

  return [...evidence, ...urlEvidence];
}

function buildActions(score, patterns) {
  const actions = [
    {
      title: "Pause before responding",
      detail: "Do not click links, send money, or share credentials until you verify the sender through an official channel.",
    },
  ];

  if (patterns.credentials > 30) {
    actions.push({
      title: "Protect account access",
      detail: "If you already clicked or shared anything, change passwords and enable multi-factor authentication immediately.",
    });
  }

  if (patterns.payment > 30) {
    actions.push({
      title: "Do not send payment",
      detail: "Legitimate organizations rarely demand urgent transfers, deposits, or fees over text or direct message.",
    });
  }

  if (patterns.impersonation > 28 || patterns.linkRisk > 28) {
    actions.push({
      title: "Verify with the real organization",
      detail: "Use the official app, website, or phone number you already trust, not the one inside the suspicious message.",
    });
  }

  if (score > 75) {
    actions.push({
      title: "Report and warn others",
      detail: "Take a screenshot, report the sender on the platform, and warn family or classmates if the scam appears targeted.",
    });
  }

  return actions.slice(0, 4);
}

function buildSafeReply(score) {
  if (score > 75) {
    return "I will not continue this conversation through this link or account. If this request is legitimate, contact me through an official verified channel.";
  }

  if (score > 45) {
    return "Before I take any action, I need to verify this request independently using the official website or phone number.";
  }

  return "I’m verifying this message before responding. Please wait while I confirm through an official source.";
}

function buildHeadline(score, dominantPattern) {
  const normalizedPattern = dominantPattern.replace(/^suspicious\s+/, "");

  if (score > 80) {
    return `Likely high-confidence ${normalizedPattern} scam`;
  }
  if (score > 55) {
    return `Strong warning signs of ${normalizedPattern}`;
  }
  if (score > 30) {
    return dominantPattern.startsWith("suspicious ")
      ? `Caution: ${dominantPattern} detected`
      : `Caution: suspicious ${dominantPattern} behavior`;
  }
  return "Some risk signals detected";
}

function buildSummary(score, patterns, evidenceCount) {
  const dominantPattern = Object.entries(patterns).sort((a, b) => b[1] - a[1])[0][0];
  const dominantLabel =
    patternDefinitions.find((definition) => definition.key === dominantPattern)?.label.toLowerCase() ||
    dominantPattern;

  const base =
    score > 80
      ? "This content combines multiple classic scam signals."
      : score > 55
        ? "This content shows strong scam indicators and should not be trusted without independent verification."
        : score > 30
          ? "This content shows enough suspicious behavior to require verification."
          : "The content is not clearly safe and should still be verified.";

  return {
    headline: buildHeadline(score, dominantLabel),
    detail: `${base} The strongest signals point to ${dominantLabel}, with ${evidenceCount} explainable red flags surfaced by TrustLens.`,
    dominantPattern,
  };
}

export function generateReport(result) {
  return [
    `TrustLens risk score: ${result.score}/100 (${result.label})`,
    `Primary risk pattern: ${result.primaryLabel}`,
    `Why it was flagged: ${result.summary.detail}`,
    `Top evidence: ${result.evidence.slice(0, 3).map((item) => item.title).join("; ") || "No major evidence"}`,
    `Recommended action: ${result.actions[0]?.detail || "Verify independently before acting."}`,
  ].join("\n");
}

export function analyzeContent({ text = "", url = "", ocrText = "" }) {
  const mergedText = normalizeText([text, ocrText].filter(Boolean).join(" "));
  const lowered = mergedText.toLowerCase();

  const matches = {
    urgency: matchPhrases(lowered, phraseGroups.urgency),
    payment: matchPhrases(lowered, phraseGroups.payment),
    credentials: matchPhrases(lowered, phraseGroups.credentials),
    impersonation: matchPhrases(lowered, phraseGroups.impersonation),
    emotion: matchPhrases(lowered, phraseGroups.emotion),
  };

  const extractedUrl =
    url ||
    mergedText.match(/https?:\/\/\S+/)?.[0] ||
    mergedText.match(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/i)?.[0] ||
    "";

  const urlSignals = analyzeUrl(extractedUrl);
  const patterns = {
    urgency: clamp(matches.urgency.length * 13, 0, 100),
    payment: clamp(matches.payment.length * 15, 0, 100),
    credentials: clamp(matches.credentials.length * 18, 0, 100),
    impersonation: clamp(matches.impersonation.length * 12, 0, 100),
    linkRisk: clamp(urlSignals.score, 0, 100),
    emotion: clamp(matches.emotion.length * 10, 0, 100),
  };

  const contextualBoost =
    (patterns.linkRisk > 15 && patterns.urgency > 20 ? 10 : 0) +
    (patterns.linkRisk > 15 && patterns.payment > 15 ? 10 : 0) +
    (patterns.impersonation > 20 && patterns.urgency > 20 ? 10 : 0) +
    (patterns.credentials > 15 && patterns.linkRisk > 10 ? 18 : 0) +
    (patterns.credentials > 35 && patterns.urgency > 10 ? 8 : 0) +
    (patterns.payment > 15 && patterns.impersonation > 10 ? 10 : 0) +
    (patterns.payment > 15 && patterns.emotion > 10 ? 8 : 0) +
    (patterns.payment > 15 && /\$\d+/.test(mergedText) ? 6 : 0) +
    (patterns.linkRisk > 20 && patterns.urgency > 20 && /(?:pay now|failure to pay|avoid suspension|final notice|last warning)/.test(lowered) ? 14 : 0) +
    (patterns.impersonation > 10 && patterns.linkRisk > 20 && /\b(?:toll|dmv|student|grant|bank|recruiter|landlord|internship)\b/.test(lowered) ? 10 : 0) +
    (/\btelegram\b|\bwhatsapp\b|\bkindly\b|\bremote internship\b|\bonboarding fee\b/.test(lowered) ? 18 : 0) +
    (/\brefundable onboarding fee\b|\blose (?:my|your) slot\b|\btonight\b/.test(lowered) ? 8 : 0) +
    (/\babroad\b|\bcourier the keys\b|\bcannot show it in person\b/.test(lowered) ? 18 : 0) +
    (/\btoll\b|\bdmv\b|\bstudent portal\b|\bgrant\b|\blandlord\b|\bmanager\b/.test(lowered) ? 8 : 0) +
    ((mergedText.match(/https?:\/\//g) || []).length ? 4 : 0);

  const weightedScore = clamp(
    Math.round(
      patterns.urgency * 0.24 +
        patterns.payment * 0.28 +
        patterns.credentials * 0.34 +
        patterns.impersonation * 0.2 +
        patterns.linkRisk * 0.3 +
        patterns.emotion * 0.12 +
        (mergedText.split("!").length - 1) * 2 +
        contextualBoost
    ),
    0,
    100
  );

  const evidence = buildEvidence(matches, urlSignals.evidence);
  const summary = buildSummary(weightedScore, patterns, evidence.length);
  const primaryLabel =
    patternDefinitions.find((definition) => definition.key === summary.dominantPattern)?.label ||
    "Suspicious behavior";
  const label =
    weightedScore > 80
      ? "Critical risk"
      : weightedScore > 55
        ? "High risk"
        : weightedScore > 30
          ? "Needs verification"
          : "Low confidence warning";

  return {
    score: weightedScore,
    label,
    primaryLabel,
    patterns,
    evidence,
    summary,
    actions: buildActions(weightedScore, patterns),
    reply: buildSafeReply(weightedScore),
  };
}

function parseCloudPayload(payload) {
  if (!payload) {
    return null;
  }

  return typeof payload.result === "object" ? payload.result : payload;
}

export async function enrichWithCloudProxy({ proxyUrl, model, content, heuristics }) {
  if (!proxyUrl) {
    return null;
  }

  const normalizedUrl = proxyUrl.replace(/\/+$/, "");
  const response = await fetch(normalizedUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      content,
      heuristics,
    }),
  });

  if (!response.ok) {
    throw new Error(`Proxy inference failed with status ${response.status}`);
  }

  const payload = await response.json();
  return parseCloudPayload(payload);
}

export async function enrichWithGroq({ apiKey, model, content, heuristics }) {
  if (!apiKey) {
    return null;
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are TrustLens, an explainable consumer safety AI. Return concise JSON with keys verdict, explanation, actions, safeReply.",
        },
        {
          role: "user",
          content: JSON.stringify({
            content,
            heuristics,
            instruction:
              "Assess scam risk for a general audience. Be practical and plain-spoken. Output JSON only.",
          }),
        },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(`Cloud inference failed with status ${response.status}`);
  }

  const payload = await response.json();
  const parsed = JSON.parse(payload.choices?.[0]?.message?.content || "{}");
  return parseCloudPayload(parsed);
}
