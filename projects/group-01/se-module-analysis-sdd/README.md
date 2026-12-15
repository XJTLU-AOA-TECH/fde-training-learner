# Module-level Syntegrative Education analysis

**Created** 9 December 2026<br>
**FDE extract** 15 December 2026<br>
**Status** SDDs 01–04 are specified. Implementation and acceptance runs are pending.<br>
**Project** [AI Curriculum Mapping Platform](../README.md)

## Purpose and scope

Module-level Syntegrative Education (SE) analysis is the first component of the curriculum mapping web app. A module leader uploads their own specification and receives concise feedback on the indicative SE level, the evidence supporting it, and practical priorities for improvement. A level diagram and an evidence map help the educator understand and verify the written feedback. The educator retains responsibility for interpreting the evidence and deciding what to change.

The component reviews one credit-bearing module at a time. It uses XJTLU's SE Practical Guide Part 1 V2.0, revised 23 November 2026. Programme-wide mapping, cross-module comparisons, other curriculum lenses, automated rewriting, shared editing and formal SE panel validation sit outside this component.

## Feature sequence

| SDD | Educator journey | Observable outcome | Status |
| --- | --- | --- | --- |
| [01. Upload and analyse one module](slices/01-upload-and-analyse.md) | Upload a readable module specification and start analysis. | A concise report explains the indicative SE level and up to two improvements. Written findings, source references, the level diagram and the evidence map reflect the uploaded document. | Specified |
| [02. Inspect source evidence](slices/02-inspect-source-evidence.md) | Select a finding in the report or evidence map. | Open the corresponding passages in the uploaded source and return to the same finding. | Specified |
| [03. Add evidence and reassess](slices/03-add-evidence-and-reassess.md) | Upload a relevant assessment brief, rubric or other supporting document for the same module. | The revision shows the previous finding, the new evidence and the resulting judgement. The earlier report and its source set remain accessible in the current review. | Specified |
| [04. Reopen saved reviews](slices/04-reopen-saved-reviews.md) | Sign in and return to a previous review. | Reopen the latest report, earlier revisions and their cited sources across sessions. Access is limited to the review owner. | Specified |

Each feature SDD uses the four-field teaching template and includes a testable teacher journey and a worked acceptance example. The later slices reuse the campus wayfinding example to test continuity from the first analysis through evidence review, reassessment and reopening.

## Shared analysis protocol

The [SE analysis protocol](analysis-protocol.md) applies across the slices. It describes how to link an uploaded passage to an SE finding, distinguish required learning activities from explicitly assessed evidence, justify an indicative level, and keep the written report and both visuals in agreement. The protocol uses the existing SE skill and the Guide rather than reproducing their full criteria in every feature specification.

## How to check a module judgement

Start with [the two versions of the campus wayfinding task](slices/01-upload-and-analyse.md#worked-acceptance-example). Keep the filename and module code identical. In A1, the task requires internal testing and revision, while the rubric grades the final product alone. In A2, students test on site against stated criteria, revise and retest, and submit an assessed justification. The expected design judgements are provisional L3 and L4 respectively, subject to educator review.

Check the task and rubric in each upload against the report, level marker and evidence map. Explain any difference using the Guide descriptors. A level describes the available evidence of development. It is neither a quality grade nor proof that students achieved the intended outcomes.

## References and checks

- [SE analysis skill](../se-module-spec-analysis/SKILL.md) and [Guide criteria and page references](../se-module-spec-analysis/references/se-framework.md)
- [Day 2 specification template](../../../day2/规格模板.md) and [practice instructions](../../../day2/操作单.md)
- [Specification quality checklist for SDD 01](checklists/requirements.md). Each of the four feature documents includes its own acceptance cases and run record.
