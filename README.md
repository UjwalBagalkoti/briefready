# BriefReady

BriefReady turns a pasted client request into an editable project brief. It separates confirmed details, unclear wording and missing decisions, links findings to the original text, and produces a checklist and client questions.

## Run locally

Requirements are Python 3 and a modern browser. Node 20 or newer is needed for the Playwright test dependency.

```sh
python -m http.server 8000
```

Run the command from this directory and open http://localhost:8000. The site uses JavaScript modules, so serve the directory over HTTP rather than opening the HTML file directly.

For a portable version, run `python build.py` and open `dist/briefready.html` directly in a browser. The generated file includes the styles and scripts.

## Try the workflow

1. Paste one client request into Original request or load the bakery example.
2. Select Review request.
3. Inspect Confirmed, Unclear and Missing findings. View source highlights the supporting excerpt. Change a finding’s label after reviewing it.
4. Open Brief to edit the draft. Unresolved fields start as “To be confirmed”.
5. Edit the checklist and mark completed items.
6. Select and edit client questions. Copy the questions or the complete brief. Download a text copy from the Brief tab.
7. Use New request to start again. Edited reviews prompt before replacement.

## How it works

The application is a static website with HTML, CSS and JavaScript. The review engine splits the input into excerpts, matches requirement categories and flags tentative, negative or vague wording. Features in a list are retained individually with their qualifiers and file formats. Findings retain exact source offsets. Explicit exclusions and budgets appear as scope constraints. Recognized project phases are reviewed separately. Conflicting feature instructions, alternative deadlines and ambiguous references require clarification. A person can review labels and edit the resulting brief.

The engine uses deterministic rules. It does not call an external AI model or API. The browser keeps the current review in memory. Refreshing the page clears it. Copy or download the brief before leaving.

### Components

| File | Responsibility |
| --- | --- |
| index.html | Accessible page structure and workspace controls |
| styles.css | Responsive layout, visual states and focus styles |
| engine.js | Finding extraction, evidence, draft generation and export |
| app.js | Review controls, editing, source highlighting and clipboard |
| tests/*.test.js | Engine, correction and realistic wording regression tests |
| tests/browser.cjs | Desktop and mobile browser workflow checks |
| tests/review-cases.js | 70 labeled synthetic classification examples |
| tests/challenge-cases.js | 28 additional mixed and varied examples |
| tests/evaluate.js | Reproducible single-field evaluation report |
| docs/EVALUATION.md | Results, methodology and limitations |
| docs/ROUND1_PLAN.md | Proposed scope, evidence, roles and round plan |
| docs/CONTRIBUTIONS.md | Team contribution template |

## Example

Input

> Build a modern website quickly. Include a menu. The client will provide photos.

The website and menu can be identified as stated deliverables or features. “Modern” and “quickly” need clarification. A concrete delivery date and definition of done remain to be confirmed. Review the evidence before relying on the draft.

## Testing

```sh
npm test
npm install
npx playwright install chromium
npm run test:browser
npm run evaluate
```

The browser test starts an isolated local server and exercises editing, checklist completion, questions, replacement confirmation, source viewing and mobile layout. To use installed Google Chrome instead of bundled Chromium, set BROWSER_CHANNEL to chrome before running the browser test.

## Design decisions and limits

- Source excerpts make each finding reviewable.
- The seven review areas cover deliverables, features, constraints, timeline, content, responsibilities and acceptance.
- Rules can miss unusual wording or interpret a sentence too broadly. Review and correct the labels and draft before sharing.
- Contradiction detection covers recognized feature terms and explicitly named project deadlines. It cannot detect every semantic conflict.
- Simple references to a preceding feature can be resolved when there is one clear candidate. Multiple candidates are flagged for review. Unfamiliar phrases and longer references may need manual correction.
- Unrecognized items in explicit feature lists are surfaced for review. They remain unconfirmed until a person checks their meaning and priority.
- Search qualifiers are compared separately, and common currency amounts and approval responsibilities are recognized.
- The tool does not independently verify client statements. A Confirmed label means the wording is explicit under the current rules.
- No accounts, server database, integrations or external model are required. Reviews are not shared between browsers.
- Questions prioritize deliverables, features, acceptance and timeline. Unclear findings include a short source excerpt in the question.
- Independent clauses are reviewed separately where recognizable. A date or duration must be present before a timeline is confirmed.

## Responsible use

Only paste client material you are permitted to use. The current implementation processes it in the browser and does not send it to a model service. Review generated wording and remove private details before sharing an exported brief. Keyboard controls, visible focus, labels and responsive layouts support common accessibility needs. Further user testing is recommended.

## Attribution

The event problem statement is [BriefReady Project Brief Review](https://docs.google.com/document/d/1eaj1BcBkqxv03VBtTcBCkiPiOsy82leh/edit). An AI coding assistant generated and helped test the implementation and documentation. Team members should record their actual individual contributions and any other reused materials or services before submission.
