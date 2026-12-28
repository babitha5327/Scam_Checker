// test/run-samples.js
// Runs every labelled message in sample-messages.txt through the rules and prints accuracy.
// Usage: node test/run-samples.js
// No packages needed. Requires Node.js 14 or newer.

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");

// Load rules.js into a sandbox so the browser code is tested exactly as written.
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(
  fs.readFileSync(path.join(root, "rules.js"), "utf8") + "\nthis.scoreText = scoreText;",
  sandbox
);

const lines = fs
  .readFileSync(path.join(root, "sample-messages.txt"), "utf8")
  .split(/\r?\n/)
  .filter((line) => /^(SCAM|SAFE)\s*\|/.test(line));

let correct = 0;
let misses = 0;
let falseAlarms = 0;

console.log("Label  Result   Score  Message");
console.log("-----  -------  -----  -------");

for (const line of lines) {
  const cut = line.indexOf("|");
  const label = line.slice(0, cut).trim();
  const message = line.slice(cut + 1).trim();
  const { level, score } = sandbox.scoreText(message);

  // A message counts as flagged when it is Medium or High.
  const flagged = level !== "Low";
  const isCorrect = label === "SCAM" ? flagged : !flagged;

  if (isCorrect) correct++;
  else if (label === "SCAM") misses++;
  else falseAlarms++;

  const verdict = isCorrect ? "ok" : label === "SCAM" ? "MISS" : "FALSE ALARM";
  console.log(
    label.padEnd(5) + "  " + level.padEnd(7) + "  " + String(score).padStart(5) + "  " +
    message.slice(0, 60) + "  [" + verdict + "]"
  );
}

const total = lines.length;
const pct = total ? ((correct / total) * 100).toFixed(1) : "0.0";

console.log("");
console.log("Total messages: " + total);
console.log("Correct:        " + correct + " (" + pct + "%)");
console.log("Misses:         " + misses + " (scam shown as Low)");
console.log("False alarms:   " + falseAlarms + " (safe shown as Medium or High)");
