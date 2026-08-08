/* ==========================================================================
   result.js — logic for result.html
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const result = Store.get('lastResult', null);

  const wpmEl = document.getElementById('res-wpm');
  const accEl = document.getElementById('res-accuracy');
  const timeEl = document.getElementById('res-time');
  const errEl = document.getElementById('res-errors');
  const diffEl = document.getElementById('res-difficulty');
  const emptyMsg = document.getElementById('no-result-msg');
  const resultCard = document.getElementById('result-card');
  const saveForm = document.getElementById('save-form');
  const nameInput = document.getElementById('player-name');
  const saveBtn = document.getElementById('save-score-btn');
  const savedMsg = document.getElementById('saved-msg');

  if (!result) {
    if (resultCard) resultCard.style.display = 'none';
    if (saveForm) saveForm.style.display = 'none';
    if (emptyMsg) emptyMsg.style.display = 'block';
    return;
  }

  wpmEl.textContent = result.wpm;
  accEl.textContent = `${result.accuracy}%`;
  timeEl.textContent = formatTime(result.time);
  errEl.textContent = result.errors;
  diffEl.textContent = result.difficulty;

  saveBtn.addEventListener('click', () => {
    const name = (nameInput.value || 'Anonymous').trim().slice(0, 20) || 'Anonymous';
    const leaderboard = Store.get('leaderboard', []);

    leaderboard.push({
      name,
      wpm: result.wpm,
      accuracy: result.accuracy,
      difficulty: result.difficulty,
      date: result.date,
    });

    Store.set('leaderboard', leaderboard);
    saveBtn.disabled = true;
    nameInput.disabled = true;
    savedMsg.textContent = 'Score saved to leaderboard!';
    savedMsg.style.display = 'block';
  });
});
