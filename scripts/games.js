(() => {
  'use strict';
  const sequenceGrid = document.getElementById('sequence-grid');
  const startSequence = document.getElementById('start-sequence');
  const sequenceStatus = document.getElementById('sequence-status');
  const sequenceScore = document.getElementById('sequence-score');
  const pads = sequenceGrid ? Array.from(sequenceGrid.querySelectorAll('.sequence-pad')) : [];

  if (sequenceGrid && startSequence && pads.length === 9) {
    let sequence = [], inputIndex = 0, round = 0, phase = 'idle', timers = [];
    const clearTimers = () => { timers.forEach((timer) => window.clearTimeout(timer)); timers = []; };
    const setStatus = (message) => { sequenceStatus.textContent = message; };
    const setPadsDisabled = (disabled) => pads.forEach((pad) => { pad.disabled = disabled; });
    const lightPad = (index) => {
      pads[index].classList.add('is-lit');
      timers.push(window.setTimeout(() => pads[index].classList.remove('is-lit'), 230));
    };

    function showPattern() {
      clearTimers();
      phase = 'showing';
      setPadsDisabled(true);
      inputIndex = 0;
      setStatus('OBSERVE THE SIGNAL');
      sequenceScore.textContent = 'LEVEL ' + String(round).padStart(2, '0');
      sequence.forEach((cell, index) => timers.push(window.setTimeout(() => lightPad(cell), 420 + index * 570)));
      timers.push(window.setTimeout(() => {
        phase = 'input';
        setPadsDisabled(false);
        setStatus('REPEAT THE SEQUENCE');
      }, 540 + sequence.length * 570));
    }

    function begin() {
      clearTimers();
      pads.forEach((pad) => pad.classList.remove('is-lit', 'is-wrong'));
      sequence = [];
      round = 1;
      sequence.push(Math.floor(Math.random() * 9));
      startSequence.textContent = 'Restart sequence →';
      showPattern();
    }

    function fail(index) {
      phase = 'failed';
      setPadsDisabled(true);
      pads[index].classList.add('is-wrong');
      setStatus('SIGNAL LOST / TRY AGAIN');
      startSequence.textContent = 'Try again →';
    }

    pads.forEach((pad) => pad.addEventListener('click', () => {
      if (phase !== 'input') return;
      const index = Number(pad.dataset.cell);
      if (sequence[inputIndex] !== index) { fail(index); return; }
      lightPad(index);
      inputIndex += 1;
      if (inputIndex >= sequence.length) {
        phase = 'complete';
        setPadsDisabled(true);
        setStatus('PATTERN VERIFIED');
        round += 1;
        sequenceScore.textContent = 'LEVEL ' + String(round - 1).padStart(2, '0') + ' ✓';
        timers.push(window.setTimeout(() => {
          sequence.push(Math.floor(Math.random() * 9));
          showPattern();
        }, 760));
      }
    }));
    startSequence.addEventListener('click', begin);
    setPadsDisabled(true);
  }

  const reflexButton = document.getElementById('reflex-button');
  const reflexConsole = document.getElementById('reflex-console');
  const reflexStatus = document.getElementById('reflex-status');
  const reflexResult = document.getElementById('reflex-result');
  const reflexBest = document.getElementById('reflex-best');

  if (reflexButton && reflexConsole && reflexStatus && reflexResult && reflexBest) {
    let phase = 'idle', startAt = 0, triggerTimer = 0, best = null;
    function resetReflex(message) {
      window.clearTimeout(triggerTimer);
      phase = 'idle';
      reflexConsole.classList.remove('is-waiting', 'is-ready');
      reflexStatus.textContent = message;
      reflexButton.innerHTML = 'Arm signal <span aria-hidden="true">→</span>';
    }
    reflexButton.addEventListener('click', () => {
      if (phase === 'idle' || phase === 'result') {
        phase = 'waiting';
        reflexConsole.classList.remove('is-ready');
        reflexConsole.classList.add('is-waiting');
        reflexResult.textContent = '—';
        reflexStatus.textContent = 'WAIT FOR THE SIGNAL';
        reflexButton.textContent = 'Wait for green…';
        triggerTimer = window.setTimeout(() => {
          phase = 'ready';
          startAt = performance.now();
          reflexConsole.classList.remove('is-waiting');
          reflexConsole.classList.add('is-ready');
          reflexStatus.textContent = 'SIGNAL ACTIVE / TAP NOW';
          reflexButton.textContent = 'TAP NOW';
        }, 1100 + Math.random() * 2200);
        return;
      }
      if (phase === 'waiting') {
        resetReflex('EARLY INPUT / TEST RESET');
        reflexResult.textContent = '—';
        return;
      }
      if (phase === 'ready') {
        const elapsed = Math.round(performance.now() - startAt);
        phase = 'result';
        reflexConsole.classList.remove('is-ready');
        reflexResult.textContent = String(elapsed);
        reflexStatus.textContent = elapsed < 220 ? 'FAST RESPONSE / VERIFIED' : 'RESPONSE RECORDED';
        if (best === null || elapsed < best) {
          best = elapsed;
          reflexBest.textContent = best + ' ms';
        }
        reflexButton.innerHTML = 'Try again <span aria-hidden="true">↻</span>';
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && phase === 'waiting') resetReflex('TEST PAUSED / RETURN TO RETRY');
    });
  }
})();