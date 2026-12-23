/* Fixture content for the SDD 01 worked acceptance example.
   A1 and A2 share the same module code and filename on purpose (SC-02 / SC-04). */
window.SE = window.SE || {};

SE.levels = [
  { id: 'L1', name: 'Not Yet Evident', short: 'Content / task based' },
  { id: 'L2', name: 'Applied Tasks', short: 'Guided authentic tasks' },
  { id: 'L3', name: 'Structured Development', short: 'Internal iteration' },
  { id: 'L4', name: 'Iterative and Validated Practice', short: 'Tested against criteria' },
  { id: 'L5', name: 'Integrated Professional Judgement', short: 'Independent framing' }
];

SE.featureNames = [
  'Authentic Context',
  'Problem / Opportunity Framing',
  'Iterative Development',
  'Validation',
  'Value Creation',
  'Professional Judgement'
];

SE.dimensionNames = [
  'Problem / Opportunity Framing',
  'Iterative Development',
  'Validation',
  'Professional Judgement & Value Creation'
];

/* ---------- synthetic source documents ---------- */
SE.docs = {
  A1: {
    id: 'A1',
    code: 'ARC301',
    title: 'Campus Wayfinding and Accessible Design',
    filename: 'ARC301-Module-Spec.pdf',
    pages: [
      { n: 1, text: 'ARC301  Campus Wayfinding and Accessible Design\nCredit-bearing module, 15 credits, Year 2. Educational purpose: apply design methods to an authentic accessibility problem in a defined campus setting. Module learning outcomes: interpret user needs; develop and refine a design proposal; justify design decisions. Staff set the brief, the site and the scope of the task.' },
      { n: 2, text: 'Assessment task. Students aim to design an accessible route across the campus for users with limited mobility. Students submit a first proposal, discuss it at a tutor critique, test it in an internal studio simulation, and submit a revised proposal. The internal simulation uses a staff-provided scenario rather than on-site users.' },
      { n: 3, text: 'Submission requirements. One final proposal document (route map, accessibility notes and design rationale). The first proposal and the tutor critique record are required checkpoints but are not submitted for grading. Learning activities: studio critique, internal simulation, individual reflection.' },
      { n: 4, text: 'Assessment rubric. Criterion 1: quality and clarity of the final route proposal (60%). Criterion 2: accessibility reasoning in the design rationale (25%). Criterion 3: presentation and referencing (15%). The rubric assesses only the quality of the final proposal; testing and revision records are not assessed.' }
    ]
  },
  A2: {
    id: 'A2',
    code: 'ARC301',
    title: 'Campus Wayfinding and Accessible Design',
    filename: 'ARC301-Module-Spec.pdf',
    pages: [
      { n: 1, text: 'ARC301  Campus Wayfinding and Accessible Design\nCredit-bearing module, 15 credits, Year 2. Educational purpose: apply design methods to an authentic accessibility problem in a defined campus setting. Module learning outcomes: interpret user needs; develop and refine a design proposal; justify design decisions. Staff set the brief, the site and the scope of the task.' },
      { n: 2, text: 'Assessment task. Students aim to design an accessible route across the campus for users with limited mobility. Students test their first proposal on site with users against supplied wayfinding and accessibility criteria, revise it, and retest. Staff continue to set the brief and scope. Learning activities: on-site user testing, revision studio, retesting.' },
      { n: 3, text: 'Submission requirements. Students submit test results and a rationale for their revisions, together with the final route map and accessibility notes. Test evidence and the revision rationale are required submissions, not optional checkpoints.' },
      { n: 4, text: 'Assessment rubric. Criterion 1: use of test evidence to justify changes (40%). Criterion 2: quality and clarity of the final route proposal (30%). Criterion 3: accessibility reasoning and response to user feedback (20%). Criterion 4: presentation and referencing (10%). The rubric assesses the use of test evidence to justify changes.' }
    ]
  }
};

/* ---------- citations (SDD 02 case A: task on p.2, criterion on p.4) ---------- */
SE.citations = {
  A1: [
    { id: 'a1-c1', docId: 'A1', page: 2, locator: 'p.2, Assessment task', excerpt: 'submit a first proposal, discuss it at a tutor critique, test it in an internal studio simulation, and submit a revised proposal', interpretation: 'Required activity: structured draft development, feedback and revision in an internal setting.', findings: ['Iterative Development', 'Validation'] },
    { id: 'a1-c2', docId: 'A1', page: 4, locator: 'p.4, Assessment rubric', excerpt: 'The rubric assesses only the quality of the final proposal; testing and revision records are not assessed', interpretation: 'The process evidence is not explicitly assessed. This is the key L3/L4 boundary.', findings: ['Validation'] },
    { id: 'a1-c3', docId: 'A1', page: 1, locator: 'p.1, Module context', excerpt: 'Staff set the brief, the site and the scope of the task', interpretation: 'Educator-framed problem; no independent student framing documented.', findings: ['Problem / Opportunity Framing'] }
  ],
  A2: [
    { id: 'a2-c1', docId: 'A2', page: 2, locator: 'p.2, Assessment task', excerpt: 'test their first proposal on site with users against supplied wayfinding and accessibility criteria, revise it, and retest', interpretation: 'Required activity: testing against relevant contextual and accessibility requirements followed by revision.', findings: ['Iterative Development', 'Validation'] },
    { id: 'a2-c2', docId: 'A2', page: 4, locator: 'p.4, Assessment rubric, Criterion 1', excerpt: 'use of test evidence to justify changes (40%)', interpretation: 'Explicitly assessed evidence of the testing and revision process.', findings: ['Validation', 'Professional Judgement & Value Creation'] },
    { id: 'a2-c3', docId: 'A2', page: 3, locator: 'p.3, Submission requirements', excerpt: 'Students submit test results and a rationale for their revisions', interpretation: 'Decision-making evidence is a required submission.', findings: ['Professional Judgement & Value Creation'] },
    { id: 'a2-c4', docId: 'A2', page: 1, locator: 'p.1, Module context', excerpt: 'Staff set the brief, the site and the scope of the task', interpretation: 'Guided framing remains appropriate at L4; this is not an L5 claim.', findings: ['Problem / Opportunity Framing'] }
  ]
};

/* ---------- reports (five-section feedback template) ---------- */
SE.reports = {
  A1: {
    id: 'A1', level: 'L3', levelName: 'Structured Development',
    docId: 'A1', evidenceBasis: 'Intended curriculum design (specification only)',
    headline: 'Provisional L3 — Structured Development',
    strength: 'A required first proposal, tutor critique and internal simulation give students a documented development cycle.',
    mainImprovement: 'Trial the route against user needs and accessibility criteria, and assess the resulting test and revision evidence.',
    features: [
      { name: 'Authentic Context', evidence: 'Campus accessibility route for users with limited mobility (p.1–2). Credible contextual problem, staff-scoped.' },
      { name: 'Problem / Opportunity Framing', evidence: 'Staff set the brief, site and scope (p.1). No student-defined scope documented.' },
      { name: 'Iterative Development', evidence: 'First proposal, tutor critique, internal test, revised proposal required (p.2). Structured development documented as intended design.' },
      { name: 'Validation', evidence: 'Internal studio simulation with a staff-provided scenario (p.2). No on-site or criteria-based validation documented.' },
      { name: 'Value Creation', evidence: 'Final accessible route proposal and rationale (p.3). Product-level contribution.' },
      { name: 'Professional Judgement', evidence: 'Accessibility reasoning assessed in the design rationale (p.4, Criterion 2). No evidence of justified trade-offs from test results.' }
    ],
    dimensions: [
      { name: 'Problem / Opportunity Framing', current: 'Educator-framed brief and scope.', enhancement: 'Allow students to justify priorities or assumptions within the fixed site.' },
      { name: 'Iterative Development', current: 'Required draft, critique and revision cycle; the record is not submitted for grading.', enhancement: 'Make the development log a required, inspectable submission.' },
      { name: 'Validation', current: 'Internal simulation only; the rubric grades the final proposal alone.', enhancement: 'Test on site against stated wayfinding and accessibility criteria and capture the results.' },
      { name: 'Professional Judgement & Value Creation', current: 'Reasoning assessed in the final rationale.', enhancement: 'Ask students to justify revisions against the evidence they collected.' }
    ],
    rationale: 'The specification requires drafts, tutor feedback and revision in an internal or simulated setting, which supports L3. The boundary with L4 is validation: the rubric assesses only the final proposal, so there is no documented requirement for students to test a response against relevant contextual requirements and use the results to refine their work (Table 4.2, p.10; §4.1.1).',
    retain: 'Keep the tutor critique and the required revision checkpoint; they are the strongest existing design feature.',
    priorities: [
      { area: 'Validation against relevant requirements', action: 'Replace or supplement the internal simulation with an on-site test against supplied wayfinding and accessibility criteria.', evidence: 'Test results and a short account of what changed after testing.' },
      { area: 'Assessment of the development process', action: 'Add a rubric criterion assessing how students use test evidence to justify their revisions.', evidence: 'An assessed revision rationale linked to specific test findings.' }
    ],
    direction: {
      headline: 'Retain and strengthen towards an appropriate L4 design, subject to educator review.',
      rationale: 'Fits the module purpose of applying design methods to an authentic accessibility problem without widening the staff-set scope or the assessment load beyond a criterion change.',
      verification: 'Assessment brief, full rubric, and any handbook describing the simulation and feedback arrangements.'
    },
    evidenceMap: {
      features: [
        { name: 'Authentic Context', status: 'Documented design', key: false },
        { name: 'Problem / Opportunity Framing', status: 'Educator-framed', key: false },
        { name: 'Iterative Development', status: 'Required activity', key: true },
        { name: 'Validation', status: 'Required activity · internal only', key: true },
        { name: 'Value Creation', status: 'Final product documented', key: false },
        { name: 'Professional Judgement', status: 'Reasoning assessed', key: false }
      ],
      dimensions: [
        { name: 'Problem / Opportunity Framing', status: 'Staff-set scope', key: false },
        { name: 'Iterative Development', status: 'Draft + critique + revision required', key: true },
        { name: 'Validation', status: 'Internal simulation; not assessed', key: true },
        { name: 'Professional Judgement & Value Creation', status: 'Final rationale only', key: false }
      ]
    }
  },
  A2: {
    id: 'A2', level: 'L4', levelName: 'Iterative and Validated Practice',
    docId: 'A2', evidenceBasis: 'Intended curriculum design (specification only)',
    headline: 'Provisional L4 — Iterative and Validated Practice',
    strength: 'Students test on site, revise and retest. The rubric assesses how they use test evidence to justify changes.',
    mainImprovement: 'Review how well students use the test evidence in their decisions, and keep the revision rationale specific to the evidence.',
    features: [
      { name: 'Authentic Context', evidence: 'On-site campus route for users with limited mobility (p.1–2). Authentic community context, staff-scoped.' },
      { name: 'Problem / Opportunity Framing', evidence: 'Staff set the brief and scope (p.1). Guided framing is appropriate at L4.' },
      { name: 'Iterative Development', evidence: 'Test, revise and retest required (p.2); test results and revision rationale submitted (p.3).' },
      { name: 'Validation', evidence: 'On site with users against supplied wayfinding and accessibility criteria (p.2); evidence use assessed (p.4, Criterion 1).' },
      { name: 'Value Creation', evidence: 'Final route map, accessibility notes and justified changes (p.3). Contribution to an identified user need.' },
      { name: 'Professional Judgement', evidence: 'Rationale for revisions and response to user feedback assessed (p.3–4). Trade-off justification not independently framed.' }
    ],
    dimensions: [
      { name: 'Problem / Opportunity Framing', current: 'Staff-set brief with supplied criteria.', enhancement: 'If desired later, let students justify which criteria matter most for the chosen route.' },
      { name: 'Iterative Development', current: 'Test–revise–retest cycle required; results and rationale submitted.', enhancement: 'Make explicit what changed between the two test rounds.' },
      { name: 'Validation', current: 'Explicitly assessed: use of test evidence to justify changes (40%).', enhancement: 'Keep criterion wording tied to evidence rather than to the quality of the final map.' },
      { name: 'Professional Judgement & Value Creation', current: 'Assessed rationale and response to user feedback.', enhancement: 'Ask for limitations and alternatives considered when evidence conflicts.' }
    ],
    rationale: 'Students must test a response to an authentic problem against relevant contextual and accessibility requirements and use the results to refine their work; the rubric assesses that use of evidence (Table 4.2, p.10; §4.1.1). This supports L4. The boundary with L5 is student responsibility: staff still frame the problem and supply the criteria, so independent framing and integrated judgements are not documented.',
    retain: 'Keep the assessed revision rationale and the retest requirement; together they make the iteration visible.',
    priorities: [
      { area: 'Quality of evidence use in decisions', action: 'Add short guidance and an exemplar showing how test findings should drive specific revision decisions.', evidence: 'Revision rationales that name the test result behind each change.' },
      { area: 'Handling conflicting evidence', action: 'Ask students to note where user feedback and accessibility criteria pull in different directions.', evidence: 'A brief limitations and trade-offs note within the rationale.' }
    ],
    direction: {
      headline: 'Strengthen within L4; consider evidence clarification before any L5 classification.',
      rationale: 'The module purpose and staff-set scope suit L4. Progression to L5 would require documented student responsibility for framing and validation approaches, which this specification does not describe.',
      verification: 'Full assessment brief, rubric descriptors, and examples of submitted test results and revision rationales.'
    },
    evidenceMap: {
      features: [
        { name: 'Authentic Context', status: 'Documented design', key: false },
        { name: 'Problem / Opportunity Framing', status: 'Educator-framed (L4 appropriate)', key: false },
        { name: 'Iterative Development', status: 'Required and submitted evidence', key: true },
        { name: 'Validation', status: 'Assessed evidence of testing', key: true },
        { name: 'Value Creation', status: 'Justified changes documented', key: false },
        { name: 'Professional Judgement', status: 'Assessed rationale', key: false }
      ],
      dimensions: [
        { name: 'Problem / Opportunity Framing', status: 'Staff-set scope', key: false },
        { name: 'Iterative Development', status: 'Use of test evidence assessed', key: true },
        { name: 'Validation', status: 'Explicitly assessed evidence', key: true },
        { name: 'Professional Judgement & Value Creation', status: 'Revision rationale assessed', key: false }
      ]
    }
  }
};

SE.qualification = 'The SE level reflects the available evidence and describes development; it is not a measure of module quality, and a higher level is not automatically more appropriate. This is a Part 1 developmental review, not Part 2 formal validation. The module leader decides which improvements are appropriate.';
