// rules.js
// Each rule: an id, a pattern to search for, a weight added to the score when it matches,
// and the plain-language message shown to the user.
// To add a rule, copy one entry, give it a new id, and add it to the list.

const RULES = [
  {
    id: "urgency",
    pattern: /\b(urgent|immediately|act now|last warning|within 24 hours|expires today)\b/i,
    weight: 2,
    message: "Uses urgent or pressure language, a common scam tactic."
  },
  {
    id: "account-threat",
    pattern: /\b(account (will be|has been|is) (blocked|suspended|closed|frozen)|kyc (update|expired|pending))\b/i,
    weight: 3,
    message: "Threatens to block or freeze your account, often to force a quick reaction."
  },
  {
    id: "credential-request",
    pattern: /\b(share|send|enter|provide|tell|reply with)\b.{0,30}\b(otp|pin|cvv|password|card number|net banking)\b/i,
    weight: 4,
    message: "Asks for an OTP, PIN, password, or card details. Legitimate banks never ask for these."
  },
  {
    id: "prize-claim",
    pattern: /\b(you('ve| have)? won|lottery|lucky draw|prize money|claim your reward)\b/i,
    weight: 3,
    message: "Claims you have won a prize you never entered, a classic bait."
  },
  {
    id: "shortened-link",
    pattern: /\b(bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly)\/\S+/i,
    weight: 2,
    message: "Uses a shortened link, which hides the real destination."
  },
  {
    id: "ip-link",
    pattern: /https?:\/\/\d{1,3}(\.\d{1,3}){3}/i,
    weight: 3,
    message: "Links to a raw IP address instead of a named website, which is unusual for real services."
  },
  {
    id: "lookalike-domain",
    pattern: /\b(paypa1|amaz0n|g00gle|faceb00k|sbi-?secure|hdfc-?verify|kotak-?verify)\b/i,
    weight: 3,
    message: "Uses a lookalike domain name that imitates a known brand."
  },
  {
    id: "gift-or-crypto-payment",
    pattern: /\b(gift cards?|google play card|itunes card|bitcoin|usdt|upi collect|pay .{0,20}to (unlock|claim|receive))\b/i,
    weight: 3,
    message: "Asks for payment by gift card, crypto, or UPI collect, which is hard to reverse."
  },
  {
    id: "remote-access",
    pattern: /\b(anydesk|teamviewer|quicksupport|quick support|screen share|share your screen)\b/i,
    weight: 4,
    message: "Asks you to install remote-access software. Scammers use it to take over your phone or bank app."
  },
  {
    id: "app-install",
    pattern: /\b(install (this|the) app|download (the|this) apk|apk file)\b/i,
    weight: 3,
    message: "Asks you to install an app from outside the official app store, a common way to steal banking details."
  },
  {
    id: "refund-bait",
    pattern: /\b(claim|receive|get) your refund\b/i,
    weight: 3,
    message: "Offers a refund you did not ask for, often to lead you to a fake payment page."
  }
];

// Scores a piece of text.
// Returns { score, level, reasons }, where level is "Low", "Medium" or "High".
function scoreText(text) {
  const reasons = [];
  let score = 0;

  for (const rule of RULES) {
    const match = text.match(rule.pattern);
    if (match) {
      score += rule.weight;
      reasons.push({
        id: rule.id,
        message: rule.message,
        weight: rule.weight,
        matched: match[0]
      });
    }
  }

  let level = "Low";
  if (score >= 6) level = "High";
  else if (score >= 3) level = "Medium";

  return { score, level, reasons };
}
