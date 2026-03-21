export const demoScenarios = [
  {
    id: "job",
    label: "Internship Scam",
    text:
      "Hello candidate, we reviewed your profile and selected you for a remote internship. Training starts tomorrow. Kindly contact our manager on Telegram and submit a refundable onboarding fee of $85 to secure your slot today.",
    url: "",
  },
  {
    id: "school",
    label: "Scholarship Phishing",
    text:
      "Congratulations. Your education grant has been approved. To release your funds, confirm your student portal password and one-time verification code at https://student-awards-check.co/login within 15 minutes.",
    url: "https://student-awards-check.co/login",
  },
  {
    id: "rental",
    label: "Rental Deposit Scam",
    text:
      "The apartment is in very high demand. I am abroad, so I cannot show it in person. To reserve the unit, send the security deposit first and I will courier the keys immediately after payment.",
    url: "",
  },
  {
    id: "toll",
    label: "Fake Toll Notice",
    text:
      "FINAL NOTICE: Your vehicle has an unpaid toll balance of $12.40. Failure to pay in 30 minutes will result in a $75 penalty and DMV suspension. Pay now at https://pay-toll-fast-help.com/verify to avoid legal action.",
    url: "https://pay-toll-fast-help.com/verify",
  },
];

export const patternDefinitions = [
  {
    key: "urgency",
    label: "Urgency pressure",
    description: "Pushes the target to act before thinking or verifying.",
  },
  {
    key: "payment",
    label: "Money extraction",
    description: "Requests payment, deposit, fees, or transfer details.",
  },
  {
    key: "credentials",
    label: "Credential theft",
    description: "Attempts to collect passwords, OTPs, or login details.",
  },
  {
    key: "impersonation",
    label: "Authority impersonation",
    description: "Pretends to be a trusted institution, recruiter, or landlord.",
  },
  {
    key: "linkRisk",
    label: "Suspicious link risk",
    description: "Uses shortened, spoofed, or unusual destination URLs.",
  },
  {
    key: "emotion",
    label: "Emotional manipulation",
    description: "Uses fear, excitement, or scarcity to reduce skepticism.",
  },
];
