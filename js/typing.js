/* ==========================================================================
   typing.js — core logic for the typing test page (test.html)
   ========================================================================== */

// Fallback paragraphs used if data/paragraphs.json can't be fetched
// (e.g. when opening the file directly from disk instead of a server).
const FALLBACK_PARAGRAPHS = [
  { id: 1, difficulty: 'easy', text: 'Practice typing every day to improve your speed and accuracy.' },
  { id: 2, difficulty: 'medium', text: 'Learning consistently is one of the best ways to build valuable skills.' },
  { id: 3, difficulty: 'hard', text: 'Technology continues to evolve rapidly, creating new opportunities every year.' },
];

const els = {
  paragraphBox: document.getElementById('paragraph-display'),
  input: document.getElementById('typing-input'),
  timerDisplay: document.getElementById('timer-display'),
  wpmDisplay: document.getElementById('live-wpm'),
  accDisplay: document.getElementById('live-accuracy'),
  errorsDisplay: document.getElementById('live-errors'),
  difficultySelect: document.getElementById('difficulty-select'),
  durationSelect: document.getElementById('duration-select'),
  restartBtn: document.getElementById('restart-btn'),
  overlayMsg: document.getElementById('overlay-msg'),
};

let paragraphs = [];
let currentText = '';
let startTime = null;
let timer = null;
let finished = false;
let totalTyped = 0;
let totalErrors = 0;

async function loadParagraphs() {
  try {
    const res = await fetch('data/paragraphs.json');
    if (!res.ok) throw new Error('bad response');
    paragraphs = await res.json();
  } catch (e) {
    paragraphs = FALLBACK_PARAGRAPHS;
  }
}

function pickParagraph(difficulty) {
  const pool = paragraphs.filter((p) => p.difficulty === difficulty);
  const list = pool.length ? pool : paragraphs;
  const choice = list[Math.floor(Math.random() * list.length)];
  return choice ? choice.text : FALLBACK_PARAGRAPHS[0].text;
}

function renderParagraph(text) {
  els.paragraphBox.innerHTML = '';
  text.split('').forEach((char) => {
    const span = document.createElement('span');
    span.textContent = char;
    els.paragraphBox.appendChild(span);
  });
  if (els.paragraphBox.firstChild) {
    els.paragraphBox.firstChild.classList.add('current');
  }
}

function setupTest() {
  finished = false;
  startTime = null;
  totalTyped = 0;
  totalErrors = 0;
  els.input.value = '';
  els.input.disabled = false;
  els.overlayMsg.textContent = 'Click the box below and start typing to begin the test.';

  const duration = parseInt(els.durationSelect.value, 10) || 60;
  currentText = pickParagraph(els.difficultySelect.value);
  renderParagraph(currentText);

  if (timer) timer.stop();
  timer = new Timer(els.timerDisplay, duration);
  timer.onTick = () => updateLiveStats();
  timer.onEnd = () => finishTest();
  timer.reset(duration);

  els.wpmDisplay.textContent = '0';
  els.accDisplay.textContent = '100%';
  els.errorsDisplay.textContent = '0';

  els.input.focus();
}

function updateLiveStats() {
  if (!startTime) return;
  const elapsedMinutes = (Date.now() - startTime) / 60000;
  const correctChars = totalTyped - totalErrors;
  const wpm = elapsedMinutes > 0 ? Math.max(0, Math.round((correctChars / 5) / elapsedMinutes)) : 0;
  const accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 100;

  els.wpmDisplay.textContent = wpm;
  els.accDisplay.textContent = `${accuracy}%`;
  els.errorsDisplay.textContent = totalErrors;
}

function handleInput() {
  if (finished) return;

  if (!startTime) {
    startTime = Date.now();
    timer.start();
  }

  const typed = els.input.value;
  const spans = els.paragraphBox.querySelectorAll('span');
  totalTyped = typed.length;
  totalErrors = 0;

  spans.forEach((span, i) => {
    span.classList.remove('correct', 'incorrect', 'current');
    if (i < typed.length) {
      if (typed[i] === span.textContent) {
        span.classList.add('correct');
      } else {
        span.classList.add('incorrect');
        totalErrors += 1;
      }
    } else if (i === typed.length) {
      span.classList.add('current');
    }
  });

  updateLiveStats();

  if (typed.length >= currentText.length) {
    finishTest();
  }
}

function finishTest() {
  if (finished) return;
  finished = true;
  timer.stop();
  els.input.disabled = true;

  const elapsedSeconds = startTime ? Math.max(1, Math.round((Date.now() - startTime) / 1000)) : timer.elapsedSeconds();
  const elapsedMinutes = elapsedSeconds / 60;
  const correctChars = Math.max(0, totalTyped - totalErrors);
  const wpm = Math.max(0, Math.round((correctChars / 5) / elapsedMinutes));
  const accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 100;

  const result = {
    wpm,
    accuracy,
    errors: totalErrors,
    time: elapsedSeconds,
    difficulty: els.difficultySelect.value,
    date: new Date().toISOString(),
  };

  Store.set('lastResult', result);
  els.overlayMsg.textContent = 'Test complete! Redirecting to your results...';
  setTimeout(() => {
    window.location.href = 'result.html';
  }, 700);
}

async function init() {
  await loadParagraphs();
  setupTest();

  els.input.addEventListener('input', handleInput);
  els.restartBtn.addEventListener('click', setupTest);
  els.difficultySelect.addEventListener('change', setupTest);
  els.durationSelect.addEventListener('change', setupTest);
}

document.addEventListener('DOMContentLoaded', init);
