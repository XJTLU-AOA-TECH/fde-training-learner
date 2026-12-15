# SDD 01: Upload and Analyse One Module

**Parent** [Module-Level SE Analysis Overview](../README.md)<br>
**Shared rules** [SE Analysis Protocol](../analysis-protocol.md)<br>
**Status** Agreed scope. Acceptance cases are planned.

## One-page specification

| 填空项 / Field | 本轮约定 / Your agreement |
| --- | --- |
| 谁做什么 / Who does what | A module leader uploads their own module specification and receives concise SE feedback they can use to plan an improvement. |
| 本轮只做到哪 / Scope for this round | Begin with one readable specification for one credit-bearing module and finish with its written report, a simple level diagram and an evidence map. A readable PDF is the first pilot format. |
| 一条约束 / One constraint | The level, written findings and visuals must describe the same evidence from the file submitted for this run. Every substantive finding must include a checkable source locator. |
| 看到什么算过 / Observable acceptance | Upload two educator-reviewed versions of the same module with meaningfully different assessment requirements. Check that each report cites its own file and that the indicative level, rationale, improvement priorities and visuals reflect its evidence. |

## User scenario and testing

**P1 — Get feedback on my module.** As a module leader, I want to upload my specification and see the indicative SE level, why it fits, and what I could improve.

**Independent test.** From a new analysis, upload the pilot PDF and start analysis. Check the report and visuals against that file and the worked example below. Source excerpts and locators are visible in this slice. Direct passage navigation, supplementary uploads, revision history, sign-in and saved reviews are handled in later SDDs.

## Requirements

| ID | Behaviour |
| --- | --- |
| FR-01 | Let the educator select one text-readable PDF, see the selected filename and replace it before starting analysis. Confirm that the file is being analysed. If no file is selected or the PDF cannot be read, explain the issue and let the educator select a readable copy. |
| FR-02 | Analyse relevant sections, tables and appendices from the uploaded PDF. Apply the shared protocol to produce findings backed by excerpts or faithful paraphrases and precise source locators. Each submission uses the exact file provided for that run, including when two uploads have the same filename and module code. |
| FR-03 | Give concise feedback following the existing five-section template. Summarise the indicative level, one strength and the main improvement near the top. Include the evidence basis, the reasons for the judgement, and up to two actions tied to expected student evidence. For a finding that relies on assessment, identify the intended learning, what students are required to do and submit, and which criterion assesses that work, where documented. State when the specification describes an activity but leaves how it is assessed unclear. |
| FR-04 | Present a simple diagram with L1–L5 in Guide order and a clear marker for the current indicative level. Present a compact evidence map covering the six SE features and four SE-DE dimensions, with written labels for the evidence status. Both visuals must agree with the report and be understandable without colour. |

## Success criteria

| ID | Observable result | Acceptance case |
| --- | --- | --- |
| SC-01 | The teacher can upload their own PDF and see a complete, module-specific report. A missing or unreadable upload produces an actionable message and no report. | A, B |
| SC-02 | The two versions receive the respective indicative judgements. Each decisive claim can be checked at its cited location in the corresponding upload. Recommendations reflect each version's needs. | A |
| SC-03 | The level diagram matches the written judgement. The evidence map matches the written findings about testing and revision in both versions. | A |
| SC-04 | The report and evidence map distinguish a required activity from evidence explicitly assessed. They show testing and revision in both versions, with the evidence from that process explicitly assessed only in A2. | A |

## Worked acceptance example

**A. Same module, different assessment design.** Prepare two synthetic PDF specifications with the same module code and filename. Both describe a credit-bearing module where staff set the scope of an authentic campus wayfinding task. Put the requirements below in the assessment section of each PDF. Have an educator review the expected judgements against Guide V2.0 before the run.

| Version | Key assessment requirements to include | Expected report and visuals |
| --- | --- | --- |
| A1 | Students aim to design an accessible route. They submit a first proposal, discuss it at a tutor critique, test it in an internal studio simulation and submit a revised proposal. The rubric assesses only the quality of the final proposal. | **Provisional L3 — Structured Development.** Cite both the task and the rubric. Show that internal testing and revision are required, while the rubric assesses the final proposal alone. Recommend trialling a route against user needs and relevant accessibility criteria and assessing the resulting test and revision evidence. The level diagram marks L3 and the map reflects both findings. |
| A2 | Students aim to design an accessible route. They test their first proposal on site with users against supplied wayfinding and accessibility criteria, revise it and retest. They submit test results and a rationale for their revisions. The rubric assesses the use of test evidence to justify changes. Staff continue to set the brief and scope. | **Provisional L4 — Iterative and Validated Practice.** Cite the task, the required test results and rationale, and the rubric criterion. Explain how testing against relevant criteria informs revision within a staff-framed task. Prioritise reviewing how well students use that evidence in their decisions. The level diagram marks L4 and the map shows that the design explicitly assesses evidence of testing and revision. |

Upload A1 and A2 separately through the teacher workflow. Verify that both reports cite their own submissions even though their filenames and module codes match. Check that both judgements refer to the documented design. Claims about actual student performance would require additional evidence. This exercises FR-01–04 and SC-01–04.

**B. Missing or unreadable upload.** Try to start without a file, then with a PDF whose contents cannot be read. Check that the app identifies the issue, allows selection of a readable replacement and generates no report from either attempt. This exercises FR-01 and SC-01.

**Run record.** Cases A and B are **not executed**. Record the exact inputs, observed report or error, and pass/fail result when the feature is available. After the controlled comparison, use an authorised, de-identified module specification for a realistic walkthrough and ask an educator to assess whether the report is useful. Do not preset a level for that walkthrough.

## Pilot assumptions

Choose readable, credit-bearing module specifications with enough design evidence to support an indicative level. Readable PDF is the first format because a real PDF example is already available for the pilot. The broader component can add DOCX support after this upload-to-report journey has been checked.
