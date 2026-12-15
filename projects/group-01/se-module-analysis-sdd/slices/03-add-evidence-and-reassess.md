# SDD 03: Add Evidence and Reassess

**Parent** [Module-Level SE Analysis Overview](../README.md)<br>
**Shared rules** [SE Analysis Protocol](../analysis-protocol.md)<br>
**Depends on** [SDD 01: Upload and Analyse](01-upload-and-analyse.md) and [SDD 02: Inspect Source Evidence](02-inspect-source-evidence.md)<br>
**Status** Specified. Acceptance cases are planned.

## One-page specification

| 填空项 / Field | 本轮约定 / Your agreement |
| --- | --- |
| 谁做什么 / Who does what | A module leader adds a relevant brief, rubric or other supporting document to an existing review and sees how it affects the SE feedback. |
| 本轮只做到哪 / Scope for this round | Start with a completed report. End with a revised report and a clear comparison showing the earlier finding, the new evidence and the resulting judgement. Both versions are available in the current review. |
| 一条约束 / One constraint | A judgement can change only when the new evidence justifies it. Keep each report and both visuals tied to the exact documents used for that revision. |
| 看到什么算过 / Observable acceptance | Add a current assessment brief that introduces testing against stated criteria and requires students to submit evidence of revision. The report identifies the change and its effect on the indicative level, and the earlier report still opens with its original sources. |

## User scenario and testing

**P1 — Reassess my module with new evidence.** As a module leader, I want to see whether a new brief or rubric changes the analysis and know exactly why.

**Independent test.** Open a prepared report with its original source. Upload one supplementary file and request a reassessment. Compare the two outputs within the same review. [SDD 04](04-reopen-saved-reviews.md) covers reopening versions across sessions.

## Requirements

| ID | Behaviour |
| --- | --- |
| FR-01 | Let the educator add one text-readable supplementary PDF per reassessment and identify its role, such as an assessment brief or rubric. Allow a short note about which finding to revisit or which document the new evidence supersedes. Use a readable file for the same module and flag an unclear module association before reassessing. |
| FR-02 | Reassess affected findings against the combined source set and the shared protocol. Check whether the new evidence changes the rationale, indicative level, priorities or visuals. Treat a revised brief or rubric as evidence of design. Attribute any claim about actual student performance to separate evidence that supports it. |
| FR-03 | Show the previous finding, the decisive new passage with its locator, and the result. State whether the level changed and why. If the new document confirms the earlier judgement, explain what it confirms. List the documents used for each report and preserve the earlier text, visuals and source links. |
| FR-04 | When sources materially conflict and precedence is unclear, identify both passages and ask which document applies to the module offering. Keep the prior completed report accessible while the conflict is resolved. If the new file cannot be read or reassessment fails, show the issue and let the educator replace the file or retry. |

## Success criteria

| ID | Observable result | Acceptance case |
| --- | --- | --- |
| SC-01 | New evidence that changes the documented design changes the relevant findings and visuals. It changes the level only where the Guide supports the new judgement. | A |
| SC-02 | The comparison shows the old finding, the new passage and the reason for any change or retention. Both reports retain their original source references and visuals. | A, B |
| SC-03 | Material conflicts and unusable uploads preserve access to the last completed version and show an actionable next step. | C |

## Worked acceptance example

Use the campus wayfinding examples from [SDD 01](01-upload-and-analyse.md#worked-acceptance-example) after an educator reviews the expected judgements. Preserve the original L3 report from A1 and use an assessment brief containing the A2 changes as the supplementary source.

| Case | Input and operation | Expected result | Requirements |
| --- | --- | --- | --- |
| A. A new brief changes the design | Upload a dated brief for the same module that explicitly supersedes the A1 testing and rubric instructions. It requires on-site tests against stated criteria, followed by revision, retesting and an assessed justification. Reassess. | The comparison links the earlier internal testing and final-product-only rubric to the new requirements and shows why the revised design supports provisional L4. The review makes no claim that students have already demonstrated the learning. The earlier report still shows L3 and opens its original evidence. | FR-01–03, SC-01–02 |
| B. Extra evidence confirms the finding | Starting from the original A1 review, upload a timetable that confirms an existing tutor critique without changing the way students validate or submit their work. Reassess. | The change summary cites the timetable and explains why the provisional level remains L3. The prior report is still inspectable. | FR-01–03, SC-02 |
| C. Sources conflict or cannot be read | Submit a brief for the same offering that explicitly prohibits a revised submission, contrary to the primary specification, with no indication of which governs. Repeat with an unreadable supplementary PDF. | The first attempt shows both passages and requests clarification on which applies. The second identifies the unreadable file and allows replacement. Neither attempt replaces the prior completed report. | FR-04, SC-03 |

**Run record.** Cases A–C are **not executed**. Record the report and source versions, the cited passages, the observed results and the verdict.
