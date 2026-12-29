# BriefReady — Round 1 plan

## Problem and evidence

Freelancers and small teams receive project requests through chat or email. A phrase such as “Build a modern website quickly” leaves pages, behavior, content ownership and the deadline unresolved. A builder who guesses can deliver something the client did not intend.

The organizer’s [problem statement](https://docs.google.com/document/d/1eaj1BcBkqxv03VBtTcBCkiPiOsy82leh/edit) identifies these gaps and gives the example above. This is the evidence available for the plan. No interviews or survey results are claimed. Before the next round, ask several freelancers to review anonymized requests and record whether the generated questions capture the decisions they actually need.

## Users and setting

The primary user is a freelancer or small-team project lead reviewing a request before estimating work. The client receives a short set of questions and can clarify the scope. A project manager can use the resulting checklist to coordinate delivery.

## Proposed solution

BriefReady accepts one pasted request and produces an evidence-linked review. It separates explicit statements from uncertain wording and missing decisions. The user edits the draft, checks the deliverables and copies questions to the client. The tool avoids filling gaps with invented facts.

## Workflow

1. Paste the original request.
2. Review the extracted findings and their source excerpts.
3. Correct labels and inspect missing decisions.
4. Edit the brief and checklist.
5. Select and copy the highest-priority client questions.
6. Copy or download the brief after human review.

## Features and scope

- One text input with a loadable example.
- Confirmed, Unclear and Missing findings with source excerpts.
- Review areas for deliverables, features, constraints, timeline, content, responsibilities and acceptance.
- Editable brief and deliverables checklist.
- Editable client questions and text export.
- Responsive layout and keyboard-accessible controls.

The first version is a single-user browser workspace. Accounts, collaborative editing and external integrations are outside the initial scope.

## Technical plan

Use HTML, CSS and JavaScript for a lightweight static application. A deterministic review engine matches requirement categories and uncertainty phrases. Source offsets allow the interface to highlight evidence. Browser memory holds the working draft. Node’s test runner checks the engine and Playwright checks desktop and mobile workflows. No external model, dataset or paid API is required.

The main challenge is distinguishing an explicit statement from a vague or tentative one. Keep original excerpts, use conservative rules, mark missing information and let a person correct the output. Rule coverage will need to expand through real examples.

## Three proposed improvements

1. Evidence traceability with source highlighting and editable finding labels.
2. An editable draft and checklist with copy and text download.
3. Prioritized, editable client questions that can be copied separately.

These are proposed milestones. If a different set was submitted in Round 1, use that actual set when reporting Round 2 progress.

## Responsible design

Keep requests in browser memory for the initial version. Avoid collecting client data automatically. Make uncertainty visible and require the user to review generated content. Use labeled controls, keyboard navigation, visible focus and responsive layouts. Test with anonymized material and gather feedback on accessibility and wording.

## Development plan

| Round | Planned work |
| --- | --- |
| 1 — Plan | Confirm scope, users, evidence, proposed workflow and responsibilities. Record actual team details. |
| 2 — Build | Implement input, evidence review, editable brief, checklist and questions. Run engine and browser tests. Record actual contributions. |
| 3 — Finish | Address feedback, test edge cases, refine accessibility and documentation, and present the final product and limitations. |

## Expected impact

The intended benefit is fewer assumptions during scoping and a faster path to a shared understanding. Validate this by measuring clarification coverage and time to prepare a brief with consenting users. No measured impact is claimed yet.

## Prototype verification

The current prototype passes 76 automated engine tests and desktop and mobile browser workflow checks. The portable HTML also passes a local browser check. The engine matched 70 of 70 labeled examples and 28 of 28 challenge examples. These synthetic examples were developed alongside the rules and do not measure accuracy on unseen client requests. Independent user validation remains planned.

## Future scope

Evaluate broader language coverage, optional collaborative review and a history of approved revisions after validating the core workflow. Each addition should be tested with real user feedback.

## Team and participant details

Complete these fields with the actual participants before submission.

| Field | Actual information |
| --- | --- |
| Team name | To be confirmed |
| Participant full names | To be confirmed |
| Individual roles | To be confirmed |
| Individual contributions | To be confirmed |
| Submission links | To be confirmed |

## Attribution and evidence

An AI coding assistant contributed to this prototype, tests and documentation. The organizer’s brief is the source of the problem description. No external model, dataset or paid service is used by the application. Record any additional tools, templates or reused code actually used by the team.
