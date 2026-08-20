import type { Board } from '../engine/types';

/**
 * Render the board into `container` as a CSS grid of buttons. The board is
 * fully rebuilt on each refresh — cheap for the board sizes we use (<500 cells)
 * and keeps the code trivially correct. Event handling lives in `input.ts`
 * via delegation on the container, so it survives re-renders.
 */
export function renderBoard(container: HTMLElement, board: Board): void {
  container.style.setProperty('--cols', String(board.cols));
  container.style.setProperty('--rows', String(board.rows));
  container.replaceChildren();

  const grid = document.createElement('div');
  grid.className = 'grid';

  for (let r = 0; r < board.rows; r++) {
    for (let c = 0; c < board.cols; c++) {
      const cell = board.cells[r][c];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cell';
      btn.dataset.row = String(r);
      btn.dataset.col = String(c);

      if (cell.revealed) {
        btn.classList.add('revealed');
        if (cell.mine) {
          btn.classList.add('mine');
          btn.textContent = '💣';
        } else if (cell.adjacent > 0) {
          btn.textContent = String(cell.adjacent);
          btn.dataset.n = String(cell.adjacent);
        }
      } else if (cell.flagged) {
        btn.classList.add('flagged');
        btn.textContent = '🚩';
      }
      grid.appendChild(btn);
    }
  }

  container.appendChild(grid);
}
