import type { Board, CellState, Position } from './types';
import type { Rng } from './rng';

export function inBounds(board: Board, pos: Position): boolean {
  return (
    pos.row >= 0 &&
    pos.row < board.rows &&
    pos.col >= 0 &&
    pos.col < board.cols
  );
}

/** The up-to-8 orthogonal+diagonal neighbours of a cell. */
export function neighbors(board: Board, pos: Position): Position[] {
  const result: Position[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const p = { row: pos.row + dr, col: pos.col + dc };
      if (inBounds(board, p)) result.push(p);
    }
  }
  return result;
}

export function createBoard(rows: number, cols: number, mines: number): Board {
  if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows <= 0 || cols <= 0) {
    throw new Error('rows and cols must be positive integers');
  }
  const maxMines = rows * cols - 1;
  if (!Number.isInteger(mines) || mines < 0 || mines > maxMines) {
    throw new Error(`mines must be an integer between 0 and ${maxMines}`);
  }
  const cells: CellState[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: CellState[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({ mine: false, revealed: false, flagged: false, adjacent: 0 });
    }
    cells.push(row);
  }
  return { rows, cols, mines, cells };
}

/**
 * Place `mines` mines on the board, guaranteeing that `safe` and all of its
 * neighbours are mine-free (classic "first click is always safe" rule).
 * Computes the adjacent-mine counts afterwards.
 */
export function placeMines(board: Board, safe: Position, rng: Rng): void {
  const forbidden = new Set<string>();
  forbidden.add(`${safe.row},${safe.col}`);
  for (const n of neighbors(board, safe)) {
    forbidden.add(`${n.row},${n.col}`);
  }

  const candidates: Position[] = [];
  for (let r = 0; r < board.rows; r++) {
    for (let c = 0; c < board.cols; c++) {
      if (!forbidden.has(`${r},${c}`)) candidates.push({ row: r, col: c });
    }
  }

  const mineCount = Math.min(board.mines, candidates.length);
  // Partial Fisher–Yates shuffle: pick the first `mineCount` candidates.
  for (let i = 0; i < mineCount; i++) {
    const j = i + Math.floor(rng() * (candidates.length - i));
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
    const p = candidates[i];
    board.cells[p.row][p.col].mine = true;
  }

  computeAdjacentCounts(board);
}

/** Recompute every safe cell's adjacent-mine count (mutates the board). */
export function computeAdjacentCounts(board: Board): void {
  for (let r = 0; r < board.rows; r++) {
    for (let c = 0; c < board.cols; c++) {
      const cell = board.cells[r][c];
      if (cell.mine) {
        cell.adjacent = 0;
        continue;
      }
      let count = 0;
      for (const n of neighbors(board, { row: r, col: c })) {
        if (board.cells[n.row][n.col].mine) count++;
      }
      cell.adjacent = count;
    }
  }
}

export type RevealResult = {
  /** True when the revealed cell was a mine (game over). */
  hitMine: boolean;
  /** How many cells were actually revealed by this action. */
  revealedCount: number;
};

/**
 * Reveal a cell. Safe cells with zero adjacent mines trigger a flood fill that
 * reveals the connected region (plus the bordering numbered cells).
 */
export function reveal(board: Board, pos: Position): RevealResult {
  if (!inBounds(board, pos)) return { hitMine: false, revealedCount: 0 };
  const cell = board.cells[pos.row][pos.col];
  if (cell.revealed || cell.flagged) return { hitMine: false, revealedCount: 0 };

  if (cell.mine) {
    cell.revealed = true;
    return { hitMine: true, revealedCount: 1 };
  }

  let revealedCount = 0;
  const stack: Position[] = [pos];
  while (stack.length > 0) {
    const p = stack.pop() as Position;
    const cur = board.cells[p.row][p.col];
    if (cur.revealed || cur.flagged || cur.mine) continue;
    cur.revealed = true;
    revealedCount++;
    if (cur.adjacent === 0) {
      for (const n of neighbors(board, p)) {
        const nc = board.cells[n.row][n.col];
        if (!nc.revealed && !nc.flagged && !nc.mine) stack.push(n);
      }
    }
  }
  return { hitMine: false, revealedCount };
}

/** Toggle the flag on a hidden cell. Returns the new flagged state. */
export function toggleFlag(board: Board, pos: Position): boolean {
  if (!inBounds(board, pos)) return false;
  const cell = board.cells[pos.row][pos.col];
  if (cell.revealed) return false;
  cell.flagged = !cell.flagged;
  return cell.flagged;
}

/** Won when every safe cell has been revealed. */
export function isWin(board: Board): boolean {
  for (let r = 0; r < board.rows; r++) {
    for (let c = 0; c < board.cols; c++) {
      const cell = board.cells[r][c];
      if (!cell.mine && !cell.revealed) return false;
    }
  }
  return true;
}

/** Reveal every mine (used when the player loses). */
export function revealAllMines(board: Board): void {
  for (let r = 0; r < board.rows; r++) {
    for (let c = 0; c < board.cols; c++) {
      if (board.cells[r][c].mine) board.cells[r][c].revealed = true;
    }
  }
}

export function countFlags(board: Board): number {
  let n = 0;
  for (const row of board.cells) {
    for (const cell of row) {
      if (cell.flagged) n++;
    }
  }
  return n;
}
