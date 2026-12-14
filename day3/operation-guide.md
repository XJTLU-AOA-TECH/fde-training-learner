# Session 3 operation guide · Improve a critical point and assess the MVP

[中文](操作单.md) | English

Goal: first try the agreed minimum business task end to end, choose its most important obstacle, update the SPEC before coding, then ask a different person to repeat the complete task from input to outcome and assess MVP readiness. Slide 15 defines your task, slide 16 is practice, and slide 17 is the team explanation.

## 0. Establish a starting point

Open your team’s prototype. Keep the original and its startup instructions, then work in an editable copy. Identify the user, starting point, input and expected outcome of one real task. Reuse any existing SPEC. If the project does not run yet, show a coach your screens, workflow or error and identify the smallest step your team can get working.

Keep one short improvement record per team in the existing SPEC, iteration log or optional [task card](task-card.md). Individual handwriting and a duplicate browser form are not required. Ask AI to read the project and draft the record; team members confirm the task, scope, option and preserved capabilities. Add real results only after execution and a peer trial. Label unobserved issues as hypotheses and unperformed checks as unverified or pending retest; use only authorised material.

## 1. The 40-minute practice

| Time | Action | Check and retain |
| --- | --- | --- |
| 5 min: peer trial | Give a peer the agreed minimum business task and observe independent use from input to outcome. Record the obstacle; label it a hypothesis if no trial has occurred. | Record whether the flow completes, any hesitation/misclick/help location and the before version. |
| 5 min: compare and choose | Ask AI to read the project, SPEC and constraints, then propose two options and their costs. If the core flow is broken, prioritise its critical break; otherwise choose the obstacle that most affects use. | Record the choice, rationale, preserved capabilities and acceptance conditions for the complete task and this change in the same team record; a separate two-option table is unnecessary. |
| 20 min: SPEC, then implementation | Ask AI to update the existing SPEC with the decision, scope and checks before implementing in the working copy. | Implement the critical improvement within the confirmed scope; related changes may affect several places. Preserve data and core behaviour, and start the after version. If blocked, reproduce, inspect errors/logs, narrow the change and recheck. |
| 10 min: independent retest | Ask a peer who did not make the change to proceed from input to business outcome using the same material. Check relevant data, cancel/error behaviour and phone use. | Record the complete-flow result and assess readiness for independent use. Repeat web tasks at phone width; explain checks that are not applicable. State remaining critical gaps rather than pre-filling a pass. |

Check what actually runs. If generation takes too long, keep a working version and explain your progress.

## 2. Check the change and assess the MVP end to end

- [ ] The minimum business task has a clear starting point, input and completion outcome, with its scope in the SPEC.
- [ ] The choice has a reason: explain how it supports the task and which trade-off you accepted.
- [ ] The SPEC contains this iteration's decision and checks; the before version is recoverable.
- [ ] The after version actually ran; a peer who did not make the change independently completed the agreed flow and obtained the specified business outcome.
- [ ] Relevant persistence, cancel/error and phone checks have real records, while existing critical capabilities are preserved.
- [ ] Unfinished, unverified and pending peer trials are labelled.

Use these items to guide checks rather than copy another checklist. State in the team record whether the MVP is ready for independent trial, has critical gaps or has not yet received a complete-task check. This iteration assesses only the agreed minimum flow and its necessary branches. Deployment and release are addressed in Session 4. If the 40 minutes end before completion, submit actual progress; submission does not require changing every status to passed.

## 3. The final 20 minutes

Each team has three minutes to explain/demonstrate and one minute for questions, up to five teams. Explain the minimum business task, who was stuck and why this change took priority, then show whether the peer's complete-task result meets the MVP criteria. A listener asks why; a different team member answers. If unfinished, explain actual progress, critical gaps and the next step.

## 4. Retain and share

Keep the **before version, resulting minimum business version, updated SPEC, short team improvement record, and startup instructions with unresolved work** in the project's authorised location. The record can be part of the existing SPEC or iteration log, or use the optional card. Record complete-flow results and the MVP assessment without duplicate forms or a new full PRD. If the criteria are not met, retain actual progress and gaps.

Place releasable explanations, redacted screenshots and authorised materials in `projects/group-0X/` using the existing course submission method; the coach assigns X. Keep restricted business code/data in their authorised location. Public explanations describe only shareable storage arrangements, without internal addresses, credentials or third-party private information. Team members check the release scope before submission.
