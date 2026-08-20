import { DIFFICULTIES, MinesweeperGame } from '../engine';
import type { Difficulty } from '../engine/types';
import { renderBoard } from './render';
import { attachInput } from './input';
import { formatTime, loadBest, saveBest } from './storage';

export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <main class="ms">
      <h1>Minesweeper</h1>
      <div class="controls">
        <label class="field">Difficulty
          <select id="difficulty">
            <option value="beginner">Beginner · 9×9 · 10</option>
            <option value="intermediate">Intermediate · 16×16 · 40</option>
            <option value="expert">Expert · 16×30 · 99</option>
          </select>
        </label>
        <div class="stats">
          <span class="mines" id="mine-count">💣 0</span>
          <button id="reset" class="face" type="button" aria-label="New game">🙂</button>
          <span class="timer" id="timer">⏱ 0</span>
        </div>
      </div>
      <div id="board" class="board"></div>
      <p id="status" class="status"></p>
      <p id="best" class="best"></p>
      <p class="hint">Click / tap to reveal · right-click or long-press to flag</p>
    </main>
  `;

  const difficultySel = root.querySelector<HTMLSelectElement>('#difficulty')!;
  const boardEl = root.querySelector<HTMLDivElement>('#board')!;
  const mineEl = root.querySelector<HTMLSpanElement>('#mine-count')!;
  const timerEl = root.querySelector<HTMLSpanElement>('#timer')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('#reset')!;
  const statusEl = root.querySelector<HTMLParagraphElement>('#status')!;
  const bestEl = root.querySelector<HTMLParagraphElement>('#best')!;

  let game = new MinesweeperGame(DIFFICULTIES[difficultySel.value as Difficulty]);
  let timerId: number | undefined;
  let elapsed = 0;

  const startTimer = () => {
    if (timerId !== undefined) return;
    timerId = window.setInterval(() => {
      elapsed++;
      timerEl.textContent = `⏱ ${elapsed}`;
    }, 1000);
  };

  const stopTimer = () => {
    if (timerId !== undefined) {
      window.clearInterval(timerId);
      timerId = undefined;
    }
  };

  const updateBest = () => {
    const diff = difficultySel.value as Difficulty;
    const best = loadBest(diff);
    bestEl.textContent =
      best === null
        ? `Best (${diff}): —`
        : `Best (${diff}): ${formatTime(best)}`;
  };

  const refresh = () => {
    renderBoard(boardEl, game.board);
    mineEl.textContent = `💣 ${game.remainingMines()}`;

    if (game.status === 'won') {
      resetBtn.textContent = '😎';
      statusEl.textContent = 'You won! 🎉';
      stopTimer();
      const diff = difficultySel.value as Difficulty;
      const prev = loadBest(diff);
      if (prev === null || elapsed < prev) saveBest(diff, elapsed);
    } else if (game.status === 'lost') {
      resetBtn.textContent = '💀';
      statusEl.textContent = 'Boom! 💥 Try again.';
      stopTimer();
    } else {
      resetBtn.textContent = '🙂';
      statusEl.textContent = '';
    }
    updateBest();
  };

  attachInput(boardEl, {
    reveal: (r, c) => {
      if (game.status === 'won' || game.status === 'lost') return;
      const wasReady = game.status === 'ready';
      game.revealAt({ row: r, col: c });
      if (wasReady && game.status === 'playing') {
        elapsed = 0;
        timerEl.textContent = '⏱ 0';
        startTimer();
      }
      refresh();
    },
    flag: (r, c) => {
      if (game.status === 'won' || game.status === 'lost') return;
      game.toggleFlagAt({ row: r, col: c });
      refresh();
    },
  });

  difficultySel.addEventListener('change', () => {
    game = new MinesweeperGame(DIFFICULTIES[difficultySel.value as Difficulty]);
    stopTimer();
    elapsed = 0;
    timerEl.textContent = '⏱ 0';
    refresh();
  });

  resetBtn.addEventListener('click', () => {
    game.reset();
    stopTimer();
    elapsed = 0;
    timerEl.textContent = '⏱ 0';
    refresh();
  });

  refresh();
}
