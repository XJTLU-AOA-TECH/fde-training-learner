(() => {
const byId = id => document.getElementById(id);
const { focusMinute, focusDuration, focusStateLabels, createFocusSession, formatFocusTime } = globalThis.FocusRules;
const { focusAcceptanceCases } = globalThis.FocusCases;
let focusTimeOffset = 0;
let focusSession = createFocusSession(() => performance.now() + focusTimeOffset);

function renderFocus() {
  const result = focusSession.read();
  const active = result.state === 'running' || result.state === 'paused';
  const values = {
    'focus-time': formatFocusTime(result.remaining),
    'focus-state': focusStateLabels[result.state],
    'focus-count': String(result.completed),
    'focus-error': result.error
  };
  for (const [id, value] of Object.entries(values)) {
    if (byId(id).textContent !== value) byId(id).textContent = value;
  }
  byId('focus-task').disabled = active;
  byId('focus-task').setAttribute('aria-invalid', String(Boolean(result.error)));
  byId('focus-start').disabled = active;
  byId('focus-pause').disabled = !active;
  byId('focus-pause').textContent = result.state === 'paused' ? '继续 / Resume' : '暂停 / Pause';
  byId('focus-end').disabled = !active;
  byId('focus-advance').disabled = !active;
  byId('focus-finish').disabled = result.state !== 'running';
}

byId('focus-start').onclick = () => {
  focusSession.start(byId('focus-task').value);
  renderFocus();
};
byId('focus-pause').onclick = () => {
  focusSession.pauseOrResume();
  renderFocus();
};
byId('focus-end').onclick = () => {
  focusSession.end();
  renderFocus();
};
byId('focus-advance').onclick = () => {
  focusTimeOffset += Number(byId('focus-step').value);
  renderFocus();
};
byId('focus-finish').onclick = () => {
  focusTimeOffset += focusSession.read().remaining;
  renderFocus();
};
byId('focus-reset').onclick = () => {
  focusTimeOffset = 0;
  focusSession = createFocusSession(() => performance.now() + focusTimeOffset);
  byId('focus-task').value = '练习比例题';
  renderFocus();
};

byId('focus-run').onclick = () => {
  let passed = 0;
  const rows = focusAcceptanceCases.map(test => {
    const result = test.run();
    if (result.passed) passed += 1;
    const row = document.createElement('li');
    const heading = document.createElement('strong');
    heading.className = result.passed ? 'test-pass' : 'test-fail';
    heading.textContent = test.id + ' · ' + test.name + ' · ' +
      (result.passed ? '通过 / PASS' : '失败 / FAIL');
    row.append(heading);
    for (const [label, value] of [['预期 / Expected', test.expected], ['实际 / Actual', result.actual]]) {
      const line = document.createElement('span');
      line.textContent = label + ' · ' + value;
      row.append(line);
    }
    return row;
  });
  byId('focus-log-rows').replaceChildren(...rows);
  byId('focus-log-status').textContent = new Date().toLocaleTimeString() + ' · ' +
    passed + '/' + focusAcceptanceCases.length + ' 通过 / passed · 固定时钟复验 / Controlled test clock · 向下滚动查看全部 / Scroll for all results';
};
renderFocus();
setInterval(renderFocus, 100);


})();
