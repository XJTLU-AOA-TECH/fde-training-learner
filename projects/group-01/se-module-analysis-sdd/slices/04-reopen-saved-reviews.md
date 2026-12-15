# SDD 04: Reopen Saved Reviews

**Parent** [Module-Level SE Analysis Overview](../README.md)<br>
**Shared rules** [SE Analysis Protocol](../analysis-protocol.md)<br>
**Depends on** [SDD 01: Upload and Analyse](01-upload-and-analyse.md), [SDD 02: Inspect Source Evidence](02-inspect-source-evidence.md) and [SDD 03: Add Evidence and Reassess](03-add-evidence-and-reassess.md)<br>
**Status** Specified. Acceptance cases are planned.

## One-page specification

| 填空项 / Field | 本轮约定 / Your agreement |
| --- | --- |
| 谁做什么 / Who does what | A signed-in module leader returns to a review after another session and reopens its report, revisions and supporting sources. |
| 本轮只做到哪 / Scope for this round | Begin with a review completed by a signed-in educator. Cover saving, listing, reopening and deleting that educator's reviews. |
| 一条约束 / One constraint | Only the signed-in owner can retrieve a saved review, its revisions, visuals or uploaded sources. Each revision opens with the findings and exact source versions used when it was completed. |
| 看到什么算过 / Observable acceptance | The owner signs out and back in, then opens the latest version and an earlier version with the correct sources. A different account cannot access them. A review disappears from the app after the owner confirms deletion. |

## User scenario and testing

**P1 — Resume a previous review.** As a module leader, I want to reopen the report I used in a curriculum discussion and see the same judgement and evidence.

**Independent test.** Use a prepared owner account with a saved review and two completed revisions, and a second account with its own review. Check listing, reopening and access in separate signed-in sessions without running a new analysis. The pilot assumes personal reviews. Shared workspaces and account-to-account transfers sit outside this slice.

## Requirements

| ID | Behaviour |
| --- | --- |
| FR-01 | Save each completed analysis or revision for the educator who is signed in when the review is created. Confirm when saving succeeds. If saving fails, explain the failure and offer a retry while keeping the last completed saved revision accessible. |
| FR-02 | List the educator's saved reviews with module code, title and last update. Open the latest completed saved revision by default. Let the owner select earlier revisions, each with its own report, visuals, evidence and original source versions. Reopening shows the saved judgement and does not recalculate it. |
| FR-03 | Require a signed-in owner for every saved review, revision, visual and source, including when a link is opened directly. A signed-out or different account must receive no review contents or identifying details from that request. |
| FR-04 | Let the owner confirm or cancel deletion. On confirmation, remove the review from the list and remove access through the app to its report, revisions and sources. Keep the review available if deletion is cancelled. |

## Success criteria

| ID | Observable result | Acceptance case |
| --- | --- | --- |
| SC-01 | A completed report is available in a new signed-in session with its original evidence and visuals. The latest completed saved revision opens first. An earlier revision retains its own documents and judgement. | A |
| SC-02 | Opening a saved review or source link from a different account or signed-out session reveals no review data. | B |
| SC-03 | After the owner confirms deletion, the review disappears and its previous links return no report, revisions or sources. Cancelling leaves it available. | C |
| SC-04 | A failed save is visible. Retrying saves the revision when the failure is resolved, while the previous saved report stays available. | D |

## Worked acceptance example

| Case | Input and operation | Expected result | Requirements |
| --- | --- | --- | --- |
| A. Reopen two revisions | Use a signed-in owner who completed the [SDD 03 L3-to-L4 reassessment](03-add-evidence-and-reassess.md#worked-acceptance-example) and saved both versions. Sign out, sign back in, and open the review from the saved list. Then select its earlier version. | The list shows the intended module and last update. The review opens at L4 with the supplement. Selecting the earlier version shows L3 and the original source material. Both levels and the evidence map match the saved reports. | FR-01–02, SC-01 |
| B. Check owner access | From a fresh session as a second signed-in educator, and separately from a signed-out session, try to open the owner's report, its earlier revision and a source link. | The second account sees only its own saved reviews. The three links reveal no report text, module details, visuals or source content in either session. | FR-03, SC-02 |
| C. Cancel and confirm deletion | As the owner, cancel a deletion request. Confirm deletion on a second attempt, then check the saved list and prior links. | Cancelling leaves the review available. Confirming removes it from the list and the report, revision and source links no longer open through the app. | FR-04, SC-03 |
| D. Recover from a failed save | Start from a review with one saved version. Simulate failure when saving a new completed revision, then retry after the issue clears. | The app reports that the new version has not been saved. The prior version still opens. Once retry succeeds, the new revision appears as the latest version. | FR-01–02, SC-04 |

**Run record.** Cases A–D are **not executed**. Record the accounts used, the saved versions and sources, the outcome of each access check and the verdict.

## Institutional pilot

Use the approved internal entry point and sign-in arrangement for saved reviews containing real module documents. Confirm the arrangement with university IT before the staff pilot. Sign-in identifies the educator. The app still checks who owns each review and who can open its sources. Before a staff pilot, agree hosting and identify who handles support, access, source retention and outages.
