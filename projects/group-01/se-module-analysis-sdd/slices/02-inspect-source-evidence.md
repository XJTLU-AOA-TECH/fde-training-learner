# SDD 02: Inspect Source Evidence

**Parent** [Module-Level SE Analysis Overview](../README.md)<br>
**Shared rules** [SE Analysis Protocol](../analysis-protocol.md)<br>
**Depends on** [SDD 01: Upload and Analyse One Module](01-upload-and-analyse.md)<br>
**Status** Specified. Acceptance cases are planned.

## One-page specification

| 填空项 / Field | 本轮约定 / Your agreement |
| --- | --- |
| 谁做什么 / Who does what | A module leader checks why the app made an SE finding by opening its supporting passage from the report or evidence map. |
| 本轮只做到哪 / Scope for this round | Start with a completed analysis of an uploaded PDF. End when the educator can inspect its cited passages and return to the same finding. |
| 一条约束 / One constraint | Every evidence link must refer to the exact uploaded file and locator used for that report. If the app cannot open the precise passage, show what is available and identify the limitation. |
| 看到什么算过 / Observable acceptance | Open the same finding from the written report and the evidence map. Both routes lead to the cited passage in the correct PDF. Return to the finding and continue reviewing. |

## User scenario and testing

**P1 — Check a finding.** As a module leader, I want to see which words in my document support the feedback so I can decide whether I agree with it.

**Independent test.** Open a prepared report containing one finding supported by an assessment task and a rubric on different pages. Use both entry points without running a new analysis. SDD 03 covers submitting new evidence or challenging a judgement.

## Requirements

| ID | Behaviour |
| --- | --- |
| FR-01 | From a written finding and its matching evidence-map entry, let the educator open the supporting evidence. Where a finding uses multiple sources or passages, list each separately with the filename, locator and excerpt. |
| FR-02 | Open the original uploaded PDF at the cited page and identify the passage, table or criterion. Show the source passage separately from the app's interpretation. For a page with several similar passages, use the excerpt and locator to identify the intended one. |
| FR-03 | Make the evidence controls usable by keyboard. Provide a route back to the originating finding or map entry without losing the report context. |
| FR-04 | If a source cannot open or the precise locator is unavailable, explain the limitation and retain the available citation or excerpt. For a finding about missing documentation, show which sections were checked and what evidence would clarify it. |

## Success criteria

| ID | Observable result | Acceptance case |
| --- | --- | --- |
| SC-01 | The report and map lead to the same source references. The educator can open each cited PDF page and distinguish the original passage from the interpretation. | A |
| SC-02 | The educator can use only the keyboard to open evidence and return to the originating control. | A |
| SC-03 | An unavailable passage or documented evidence gap is labelled, and the available source information remains visible. | B |

## Worked acceptance example

| Case | Input and operation | Expected result | Requirements |
| --- | --- | --- | --- |
| A. Find the task and rubric | Use a completed report based on [SDD 01's A2 example](01-upload-and-analyse.md#worked-acceptance-example). Put the requirement to test, revise and retest on PDF page 2, and the criterion assessing use of test evidence on page 4. Open the Validation finding from the report, then from the evidence map using the keyboard. Open both citations and return. | Each route shows the two references. One opens page 2 and explains the required activity. The other opens page 4 and identifies the assessed evidence. Both show the exact uploaded PDF. The return control takes the educator back to the finding or map entry they used. | FR-01–03, SC-01–02 |
| B. Evidence cannot be opened | Open a prepared finding whose source preview is unavailable. Then check a finding that says the uploaded rubric does not assess revision. | The first shows the limitation and the available citation or excerpt. The second names the rubric section checked and describes the evidence that would clarify the gap. | FR-04, SC-03 |

**Run record.** Cases A and B are **not executed**. Record the input PDF, each locator opened, the observed behaviour and the verdict.
