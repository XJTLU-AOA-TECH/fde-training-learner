(() => {
const focusMinute = 60_000;
const focusDuration = 25 * focusMinute;
const focusStateLabels = {
  ready: '待开始 / Ready',
  running: '专注中 / Focusing',
  paused: '已暂停 / Paused',
  completed: '本轮完成 / Completed',
  ended: '本轮已结束 / Ended early'
};

// A supplied clock lets the live UI and acceptance cases use the same timer rules.
function createFocusSession(now) {
  let state = 'ready';
  let remaining = focusDuration;
  let deadline = 0;
  let completed = 0;
  let error = '';

  function synchronize() {
    if (state !== 'running') return;
    remaining = Math.max(0, deadline - now());
    if (remaining === 0) {
      state = 'completed';
      completed += 1;
    }
  }

  return {
    read() {
      synchronize();
      return { state, remaining, completed, error };
    },
    start(task) {
      synchronize();
      if (state === 'running' || state === 'paused') return;
      if (!task.trim()) {
        error = '请先填写学习任务 / Enter a learning task';
        return;
      }
      error = '';
      remaining = focusDuration;
      deadline = now() + remaining;
      state = 'running';
    },
    pauseOrResume() {
      synchronize();
      if (state === 'running') {
        state = 'paused';
      } else if (state === 'paused') {
        deadline = now() + remaining;
        state = 'running';
      }
    },
    end() {
      synchronize();
      if (state !== 'running' && state !== 'paused') return;
      state = 'ended';
      remaining = focusDuration;
    }
  };
}

function formatFocusTime(milliseconds) {
  const seconds = Math.ceil(milliseconds / 1000);
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  return minutes + ':' + String(seconds % 60).padStart(2, '0');
}
const api = { focusMinute, focusDuration, focusStateLabels, createFocusSession, formatFocusTime };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else globalThis.FocusRules = api;
})();
