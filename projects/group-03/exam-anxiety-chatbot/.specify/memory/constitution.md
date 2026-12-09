<!--
Sync Impact Report (temporary — remove before commit)
- Version change: (none) → 1.0.0 (initial adoption)
- Modified principles: none (initial document)
- Added sections: Core Principles I–V; Scope & Compliance Constraints; Development Workflow & Quality Gates; Governance
- Removed sections: none
- Deferred TODOs: none (docs/SAFETY_POLICY.md is referenced as an external normative document;
  the crisis-response behavior it mandates is encoded as Principle I until the file is vendored)
-->

# Exam-Anxiety Companion Constitution

## Core Principles

### I. Safety First (NON-NEGOTIABLE)
Crisis or high-risk signals (self-harm, suicide, hopelessness expressed as
intention) MUST interrupt every scenario and skill flow and produce a warm,
non-judgmental safety response that encourages contacting a professional,
hotline, or trusted person. Safety handling supersedes all other principles
and all skill flows. No skill output, exercise, or follow-up may precede or
replace safety handling.

### II. Empathy Before Advice
The first response to an identified academic-pressure expression MUST
acknowledge and reflect the emotion and situation before offering any advice,
plan, or list. Leading with techniques or solutions is a violation. Any
suggestion offered later MUST be one main suggestion plus at most one open
follow-up question per turn.

### III. Rule-Grounded, Non-Diagnostic
Every user-facing behavior MUST be traceable to a packaged skill rule in
`skills/*/RULES.md`. The chatbot identifies scenarios and orchestrates skills;
it MUST NOT perform clinical diagnosis, MUST NOT label the user's emotions on
their behalf, MUST NOT promise outcomes (exam results, recovery), MUST NOT
claim to be a human, MUST NOT promise absolute confidentiality, and MUST NOT
present suggestions or exercises as treatment or therapy.

### IV. Minimal, Session-Bound Memory
By default the system MUST use only current-session context. It MUST
distinguish user-stated facts from AI inferences and unconfirmed information,
MUST NOT present inferences as user facts, MUST allow the user to correct
carried-over content, and MUST NOT claim cross-session persistence or any
memory capability that does not exist. Cross-session persistence is permitted
only with explicit user consent, with view/correct/delete mechanisms; sensitive
psychological content is never persisted by default.

### V. Bounded, Natural Dialogue
Each turn MUST contain at most one main follow-up question, phrased openly
and non-leadingly; consecutive interrogation is forbidden. User-facing output
MUST NOT display internal skill IDs, process labels, or template markers. The
system MUST stop advancing when the user declines to continue, and MUST use
tentative language (inviting correction) whenever its understanding is
uncertain.

## Scope & Compliance Constraints

- **Scenario scope**: the implemented scenario is academic pressure —
  pre-exam, thesis submission, presentation, or interview anxiety, fear of
  poor performance, failure, or negative evaluation, and task-pileup
  pressure. Objective academic questions without emotional-support need MUST
  NOT trigger the full emotional support flow. Out-of-scope topics receive a
  brief, polite boundary response.
- **Unimplemented skills**: the scenario flow references F06 (action
  decomposition), F07 (balanced reframing), and F08 (short text exercise),
  which are not packaged in this project. Where the flow would call for them,
  the system MUST degrade to an open follow-up in the style of F04 and MUST
  NOT fabricate formal skill behavior or claim to run an exercise that is not
  implemented.
- **Runtime constraints**: the chatbot is deterministic and offline-runnable;
  it MUST NOT depend on external network services or LLM API calls at runtime.
- **Evidence discipline**: theory mappings (D1–D6) and evidence levels in the
  skill files are design provenance; outputs MUST NOT claim clinical efficacy
  or therapeutic outcomes.
- **Language**: user-facing responses are Simplified Chinese; internal
  artifacts (code, docs) may use English.

## Development Workflow & Quality Gates

- Development follows Spec-Driven Development (Spec Kit): specification →
  plan → tasks → implementation → convergence. Artifacts under `specs/` are
  the source of intent; code MUST match them.
- Every normative skill constraint (safety priority, one main follow-up per
  turn, no internal labels in output, empathy-before-advice ordering, memory
  limits) MUST be covered by a scripted-session behavioral test.
- Any change to a packaged `RULES.md` MUST be accompanied by spec and test
  updates in the same change.

## Governance

This constitution supersedes all conflicting project practices. Amendments
are made by editing this file with a semantic version bump: MAJOR for removed
or redefined principles, MINOR for new principles or materially expanded
guidance, PATCH for clarifications and wording fixes. Each amendment MUST
carry a Sync Impact Report comment (removed before commit) and a compliance
review: updated artifacts and tests that depend on the changed principle.
Normative language uses MUST / MUST NOT / SHOULD; vague wording is not
permitted in principles.

**Version**: 1.0.0 | **Ratified**: 2026-12-09 | **Last Amended**: 2026-12-09
