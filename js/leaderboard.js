/* ==========================================================================
   leaderboard.js — logic for leaderboard.html
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const tableBody = document.getElementById('leaderboard-body');
  const emptyState = document.getElementById('leaderboard-empty');
  const table = document.getElementById('leaderboard-table');
  const filterSelect = document.getElementById('filter-difficulty');
  const clearBtn = document.getElementById('clear-leaderboard-btn');

  function render() {
    const filter = filterSelect.value;
    let scores = Store.get('leaderboard', []);

    if (filter !== 'all') {
      scores = scores.filter((s) => s.difficulty === filter);
    }

    scores.sort((a, b) => b.wpm - a.wpm);

    tableBody.innerHTML = '';

    if (scores.length === 0) {
      table.style.display = 'none';
      emptyState.style.display = 'block';
      return;
    }

    table.style.display = 'table';
    emptyState.style.display = 'none';

    scores.slice(0, 50).forEach((score, index) => {
      const rank = index + 1;
      const row = document.createElement('tr');
      const rankBadgeClass = rank <= 3 ? `rank-badge rank-${rank}` : 'rank-badge';
      const date = score.date ? new Date(score.date).toLocaleDateString() : '-';

      row.innerHTML = `
        <td><span class="${rankBadgeClass}">${rank}</span></td>
        <td>${escapeHtml(score.name)}</td>
        <td>${score.wpm}</td>
        <td>${score.accuracy}%</td>
        <td><span class="difficulty-pill ${score.difficulty}">${score.difficulty}</span></td>
        <td>${date}</td>
      `;
      tableBody.appendChild(row);
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  filterSelect.addEventListener('change', render);

  clearBtn.addEventListener('click', () => {
    if (confirm('Clear all leaderboard scores? This cannot be undone.')) {
      Store.remove('leaderboard');
      render();
    }
  });

  render();
});
