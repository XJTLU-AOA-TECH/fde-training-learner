(() => {
const { focusMinute, focusDuration, focusStateLabels, createFocusSession, formatFocusTime } = typeof module !== 'undefined' && module.exports ? require('./rules.js') : globalThis.FocusRules;
function runFocusCase(test) {
  let clock = 0;
  const session = createFocusSession(() => clock);
  const advance = milliseconds => { clock += milliseconds; };
  return test(session, advance);
}

const focusAcceptanceCases = [
  {
    id: 'A · R1',
    name: '空任务 / Empty task',
    expected: '填写提示 / Task prompt · 25:00 · 0 轮 / rounds',
    run: () => runFocusCase(session => {
      session.start('   ');
      const result = session.read();
      return {
        passed: Boolean(result.error) && result.state === 'ready' &&
          result.remaining === focusDuration && result.completed === 0,
        actual: (result.error || '无提示 / No prompt') + ' · ' +
          formatFocusTime(result.remaining) + ' · ' + result.completed + ' 轮 / rounds'
      };
    })
  },
  {
    id: 'B · R2',
    name: '暂停与继续 / Pause and resume',
    expected: '20:00 → 20:00 → 19:00',
    run: () => runFocusCase((session, advance) => {
      session.start('练习比例题');
      advance(5 * focusMinute);
      session.pauseOrResume();
      const before = session.read();
      advance(3 * focusMinute);
      const paused = session.read();
      session.pauseOrResume();
      advance(focusMinute);
      const resumed = session.read();
      return {
        passed: before.remaining === 20 * focusMinute && paused.state === 'paused' &&
          paused.remaining === before.remaining && resumed.state === 'running' &&
          resumed.remaining === 19 * focusMinute,
        actual: [before, paused, resumed].map(result => formatFocusTime(result.remaining)).join(' → ')
      };
    })
  },
  {
    id: 'C · R3',
    name: '到点完成 / Completion',
    expected: '00:00 · 本轮完成 / Completed · 1 → 1 轮 / rounds',
    run: () => runFocusCase((session, advance) => {
      session.start('练习比例题');
      advance(25 * focusMinute);
      const atDeadline = session.read();
      advance(1000);
      const afterDeadline = session.read();
      return {
        passed: atDeadline.state === 'completed' && atDeadline.remaining === 0 &&
          atDeadline.completed === 1 && afterDeadline.state === 'completed' &&
          afterDeadline.remaining === 0 && afterDeadline.completed === 1,
        actual: formatFocusTime(afterDeadline.remaining) + ' · ' + focusStateLabels[afterDeadline.state] +
          ' · ' + atDeadline.completed + ' → ' + afterDeadline.completed + ' 轮 / rounds'
      };
    })
  },
  {
    id: 'D · R4',
    name: '提前结束 / Early end',
    expected: '25:00 · 本轮已结束 / Ended early · 0 轮 / rounds',
    run: () => runFocusCase((session, advance) => {
      session.start('练习比例题');
      advance(5 * focusMinute);
      session.end();
      const result = session.read();
      return {
        passed: result.state === 'ended' && result.remaining === focusDuration && result.completed === 0,
        actual: formatFocusTime(result.remaining) + ' · ' + focusStateLabels[result.state] +
          ' · ' + result.completed + ' 轮 / rounds'
      };
    })
  }
];
const api = { focusAcceptanceCases };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else globalThis.FocusCases = api;
})();
