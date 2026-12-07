const test = require('node:test');
const assert = require('node:assert/strict');
const { createFocusSession, focusMinute, focusDuration, formatFocusTime } = require('./rules.js');
const { focusAcceptanceCases } = require('./cases.js');

for (const scenario of focusAcceptanceCases) {
  test(scenario.id + ' ' + scenario.name, () => {
    const result = scenario.run();
    assert.equal(result.passed, true, 'Expected ' + scenario.expected + ', actual ' + result.actual);
  });
}

test('Repeated start keeps the original deadline and one completion', () => {
  let now = 0;
  const session = createFocusSession(() => now);
  session.start('练习比例题');
  now = 5 * focusMinute;
  session.start('重复点击');
  assert.equal(session.read().remaining, 20 * focusMinute);
  now = focusDuration;
  session.end();
  assert.equal(session.read().state, 'completed');
  assert.equal(session.read().completed, 1);
});

test('Finishing a second round and ending a third preserves accumulated rounds', () => {
  let now = 0;
  const session = createFocusSession(() => now);
  for (let round = 1; round <= 2; round += 1) {
    session.start('练习比例题');
    now += focusDuration;
    assert.equal(session.read().completed, round);
  }
  session.start('第三轮');
  now += focusMinute;
  session.pauseOrResume();
  session.end();
  assert.equal(session.read().state, 'ended');
  assert.equal(session.read().remaining, focusDuration);
  assert.equal(session.read().completed, 2);
});

test('Empty and whitespace tasks can be corrected without restarting the session', () => {
  const session = createFocusSession(() => 0);
  for (const task of ['', ' ', '\n\t', '\u3000']) {
    session.start(task);
    assert.equal(session.read().state, 'ready');
    assert.ok(session.read().error);
  }
  session.start('  练习比例题  ');
  assert.equal(session.read().state, 'running');
  assert.equal(session.read().error, '');
});

test('Subsecond timing rounds up until the deadline, then stays at zero', () => {
  let now = 0;
  const session = createFocusSession(() => now);
  session.start('练习比例题');
  now = focusDuration - 1;
  assert.equal(formatFocusTime(session.read().remaining), '00:01');
  now = focusDuration;
  assert.equal(formatFocusTime(session.read().remaining), '00:00');
  now += focusDuration;
  assert.equal(session.read().completed, 1);
  assert.equal(session.read().remaining, 0);
});
