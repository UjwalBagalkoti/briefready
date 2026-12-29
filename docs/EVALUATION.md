# Extraction evaluation

## Method

Run `npm run evaluate` from the project directory. The script evaluates two sets of synthetic, manually labeled examples across seven review areas. Each example specifies one target field and its expected status.

For each example, the evaluator compares the target field’s status with the expected label. If several findings exist for the field, Confirmed takes precedence over Unclear, then Missing. Vague-wording annotations are excluded from this field-level score.

The examples and rules were developed together. The results are a regression check, not an estimate of accuracy on unseen client messages. The evaluator does not score every extracted phrase, completeness, question quality or user satisfaction.

## Results

The initial engine matched 62 of 70 labeled examples (88.6%). The revised engine is evaluated against the same 70 examples and 28 additional challenge examples. Run the evaluator for the current results and any mismatches. The challenge set is also synthetic and has been inspected during development.

The project includes unit tests for source offsets, uncertain timelines, independent clauses, question priority, multi-feature completeness, exclusions, conflicting deadlines and draft generation. Browser checks cover editing, checklist completion, source viewing and responsive layout.

Additional regression tests cover explicit corrections, replacements, optional-versus-required scope, mixed certainty and the word “copy” in content requests.

Realistic wording tests also check feature qualifiers, file formats, budgets, exclusions, phased scope, alternative dates and short references. These tests assert extracted values and clarification behavior as well as status. They are examples developed alongside the rules and do not establish performance on unseen requests.

Additional tests cover unfamiliar feature lists, distinct search criteria, approval dependencies and currency formats. Mobile browser checks exercise editing, text download, checklist completion and questions.

Precision tests cover overlapping exclusions, removal of unfamiliar features, budget inclusions, feature modifiers, separate responsibilities and launch-date conflicts. Overlapping criteria are withheld from the confirmed draft for clarification.

Conditional wording, restored features, full dates, hosting cost ambiguity and accessibility constraints have additional regression tests. The cost rule requests clarification about the quoted budget and does not establish who actually pays.

Date tests cover equivalent ISO and written dates, compatible partial dates, explicit corrections and genuinely different dates. Numeric dates with ambiguous day and month ordering still need review.

Calendar validation checks impossible days, leap years and stated weekdays. Update prefixes supersede earlier dates, and incomparable date descriptions prompt for a full date.

## Limitations and next validation

The rules can miss unfamiliar terminology, incorrectly group clauses or overstate a statement’s certainty. A human should review the source and draft. To measure real-world performance, collect consenting users’ anonymized requests, have independent reviewers label them and compare results without tuning on that evaluation set. Record time saved and disagreements as well as classification accuracy.

Explicit correction handling is limited to recognizable language and matching feature terms. Complex references and implicit changes still require human review.
