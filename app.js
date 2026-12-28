// app.js
// Connects the page to scoreText() and RULES from rules.js. Load rules.js first.

const $ = (id) => document.getElementById(id);
const input = $("input");
const result = $("result");

const LEVEL_LABEL = {
  Low: "No known scam signs",
  Medium: "Medium risk",
  High: "High risk"
};

const LEVEL_INFO = {
  Low: {
    advice: "No known scam wording was found. This does not mean the message is safe.",
    next: "Use the checklist below before you click, reply or pay."
  },
  Medium: {
    advice: "Some warning signs found. Treat this message as suspicious until you verify it.",
    next: "Do not click the link or reply. Contact the organisation through its official website or the number on your card."
  },
  High: {
    advice: "Strong warning signs found. This looks like a scam.",
    next: "Do not click, pay or share any code. If you already shared details, call your bank now and report at cybercrime.gov.in or call 1930."
  }
};

// Questions that work even when no rule matches. They cover scams the rules don't know yet.
const CHECKLIST = [
  "Did you expect this message from this sender?",
  "Does it ask for money, a code, a PIN or your details?",
  "Does it rush you or threaten you with a deadline?",
  "Does the link go to the official website you already know?",
  "Can you confirm it by calling the official number on your card or the organisation's website?"
];

const SEGMENT_LIMIT = 10; // score that fills the gauge completely

// Helper to build elements. Text is set with textContent, so pasted text is never run as HTML.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Returns [start, end] ranges for every match of every rule, so matches can be highlighted.
function findRanges(text) {
  const ranges = [];
  for (const rule of RULES) {
    const flags = rule.pattern.flags.includes("g") ? rule.pattern.flags : rule.pattern.flags + "g";
    const re = new RegExp(rule.pattern.source, flags);
    let m;
    while ((m = re.exec(text)) !== null) {
      if (m[0].length === 0) { re.lastIndex++; continue; }
      ranges.push([m.index, m.index + m[0].length]);
    }
  }
  return ranges;
}

// Writes the message into a container, wrapping matched text in <mark>.
function renderHighlighted(container, text) {
  const hit = new Array(text.length).fill(false);
  for (const [start, end] of findRanges(text)) {
    for (let i = start; i < end; i++) hit[i] = true;
  }
  let i = 0;
  while (i < text.length) {
    const flagged = hit[i];
    let j = i;
    while (j < text.length && hit[j] === flagged) j++;
    const chunk = text.slice(i, j);
    container.appendChild(flagged ? el("mark", "hl", chunk) : document.createTextNode(chunk));
    i = j;
  }
}

// Builds the score gauge. Only numbers and fixed level names go into the markup.
function gaugeNode(score, level) {
  const C = 2 * Math.PI * 68;
  const pct = Math.min(score / SEGMENT_LIMIT, 1);
  const wrap = el("div", "gauge-wrap");
  wrap.innerHTML =
    '<svg class="gauge ' + level + '" viewBox="0 0 160 160" aria-hidden="true">' +
    '<circle class="track" cx="80" cy="80" r="68"></circle>' +
    '<circle class="value" cx="80" cy="80" r="68" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + (C * (1 - pct)).toFixed(2) + '"></circle>' +
    "</svg>" +
    '<div class="gauge-score"><span>' + score + "</span><small>score</small></div>";
  return wrap;
}

// Builds the manual checklist shown under every result.
function checklistNode() {
  const box = el("div", "checklist");
  box.appendChild(el("p", "msg-label", "Check it yourself"));
  const list = el("ul", "checklist-items");
  for (const question of CHECKLIST) {
    list.appendChild(el("li", "", question));
  }
  box.appendChild(list);
  return box;
}

function render(text) {
  result.replaceChildren();
  result.hidden = false;

  if (!text.trim()) {
    result.appendChild(el("p", "empty", "Paste something to check first."));
    return;
  }

  const { score, level, reasons } = scoreText(text);

  const verdict = el("div", "verdict");
  verdict.appendChild(gaugeNode(score, level));

  const summary = el("div", "summary");
  summary.appendChild(el("span", "level-pill " + level, LEVEL_LABEL[level]));
  summary.appendChild(el("p", "advice", LEVEL_INFO[level].advice));
  summary.appendChild(el("p", "next", "Next step: " + LEVEL_INFO[level].next));
  verdict.appendChild(summary);
  result.appendChild(verdict);

  result.appendChild(el("p", "msg-label", "Your message, with warning signs highlighted"));
  const preview = el("p", "msg-preview");
  renderHighlighted(preview, text);
  result.appendChild(preview);

  if (reasons.length === 0) {
    result.appendChild(el("p", "empty", "No known scam patterns matched. Check the message yourself using the questions below."));
  } else {
    result.appendChild(el("p", "msg-label", "Why it was flagged"));
    const list = el("ul", "reasons");
    for (const r of reasons) {
      const li = el("li", "", r.message);
      const meta = el("div", "meta");
      meta.appendChild(el("span", "chip", "Weight " + r.weight));
      li.appendChild(meta);
      li.appendChild(el("span", "matched", 'Matched text: "' + r.matched + '"'));
      list.appendChild(li);
    }
    result.appendChild(list);
  }

  result.appendChild(checklistNode());
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Events

input.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") render(input.value);
});

$("check-btn").addEventListener("click", () => render(input.value));

$("clear-btn").addEventListener("click", () => {
  input.value = "";
  result.replaceChildren();
  result.hidden = true;
  input.focus();
});

$("sample-scam").addEventListener("click", () => {
  input.value = "URGENT: Your account will be blocked today. Share your OTP at bit.ly/verify123 to complete KYC.";
  render(input.value);
});

$("sample-safe").addEventListener("click", () => {
  input.value = "Lunch at 1pm tomorrow? Let me know if that works for you.";
  render(input.value);
});

// Live demo for presenting: shows a scam, pauses so the audience can read it, then shows a safe message.
$("demo-btn").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  $("sample-scam").click();
  await wait(4000);
  $("sample-safe").click();
  await wait(2500);
  btn.disabled = false;
});

$("copy-btn").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  const text = result.innerText;
  if (!text.trim()) return;
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = "Copied";
  } catch (err) {
    btn.textContent = "Copy failed";
  }
  setTimeout(() => { btn.textContent = "Copy result"; }, 1500);
});
