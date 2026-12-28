# Scam Checker

A browser-based tool that scores a suspicious message, link or phone number for scam warning signs, and explains each one in plain language.

Built for CODESHIELD 2026, Domain 3 (Digital Forensics, Privacy & Cloud Security), Problem Statement 5: Cybercrime Awareness and Online Scam Prevention Platform.

- Runs entirely in the browser. No server, database or login.
- Nothing the user pastes is stored or sent anywhere.
- Rule-based: it catches the wording its rules know, so it can miss new scams.

## Run it

Option 1: open `index.html` in Chrome or Edge by double-clicking it.

Option 2: serve the folder locally:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

## Measure accuracy

```bash
node test/run-samples.js
```

This runs every labelled message in `sample-messages.txt` through the same rules the page uses, and prints correct answers, misses and false alarms. Requires Node.js 14 or newer. No packages to install.

Note: the sample messages were written alongside the rules, so the result is optimistic. For an honest measure, add 10 to 20 new messages you have not used while writing rules, and report the result for those.

## Project structure

```
scam-checker/
├── index.html              Page structure, sidebar, sections
├── style.css               Layout, colours, risk meter, checklist
├── rules.js                Scam-pattern rules and the scoring function
├── app.js                  Connects the page to the rules and shows results
├── sample-messages.txt     Labelled test messages (SCAM / SAFE)
├── test/
│   └── run-samples.js      Accuracy test, run with Node
└── README.md
```

## How the score works

Each rule in `rules.js` has a weight. When its pattern matches, the weight is added to the score.

| Score | Level |
|-------|-------|
| 6 or more | High |
| 3 to 5 | Medium |
| 0 to 2 | Low ("No known scam signs"; this does not mean safe) |

Every result also shows a manual checklist, so users still have questions to ask when no rule matches.

## Add or change a rule

Open `rules.js` and add an entry:

```javascript
{
  id: "my-new-rule",
  pattern: /\b(some phrase|another phrase)\b/i,
  weight: 3,
  message: "Explain to the user why this is a warning sign."
}
```

- `id` must be unique.
- `pattern` is a regular expression. The `i` flag makes it case-insensitive.
- `weight` is usually 2 to 4.
- After any change, run `node test/run-samples.js` and check that accuracy has not dropped.

## Limits

- It only finds wording its rules know. A new scam with different wording can get Low.
- A message with no matches is not proven safe.
- Some normal messages that use words like "urgent" can be flagged.
- For real money loss, call the cybercrime helpline 1930 or report at https://cybercrime.gov.in

## Publish on GitHub

```bash
git init
git add .
git commit -m "Initial commit: Scam Checker prototype"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/scam-checker.git
git push -u origin main
```

To get a public link with GitHub Pages: repository Settings, then Pages, then choose "Deploy from a branch", branch `main`, folder `/ (root)`.

## Licence

This project is licensed under the MIT Licence. See the [LICENSE](LICENSE) file for details.
