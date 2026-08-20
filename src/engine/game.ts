import type { Board, Difficulty, GameStatus, Position } from './types';
import { createRng, type Rng } from './rng';
import {
  countFlags,
  createBoard,
  isWin,
  placeMines,
  reveal,
  revealAllMines,
  toggleFlag,
} from './board';

export type GameOptions = {
  rows: number;
  cols: number;
  mines: number;
  /** Fixed seed makes the board reproducible (useful for tests / sharing). */
  seed?: number;
};

export const DIFFICULTIES: Record<Difficulty, { rows: number; cols: number; mines: number }> = {
  beginner: { rows: 9, cols: 9, mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert: { rows: 16, cols: 30, mines: 99 },
};

/**
 * High-level game state machine. The board generation is deferred until the
 * first reveal so the "first click is always safe" guarantee works regardless
 * of where the player clicks.
 */
export class MinesweeperGame {
  readonly rows: number;
  readonly cols: number;
  readonly mines: number;
  board: Board;
  status: GameStatus;
  flagsUsed: number;

  private rng: Rng;
  private readonly seed?: number;

  constructor(opts: GameOptions) {
    this.rows = opts.rows;
    this.cols = opts.cols;
    this.mines = opts.mines;
    this.seed = opts.seed;
    this.rng = this.makeRng(opts.seed);
    this.board = createBoard(this.rows, this.cols, this.mines);
    this.status = 'ready';
    this.flagsUsed = 0;
  }

  private makeRng(seed?: number): Rng {
    if (seed !== undefined) return createRng(seed);
    return createRng((Math.random() * 0x100000000) >>> 0);
  }

  /** Reveal a cell. Mines are placed on the first call (first-click safety). */
  revealAt(pos: Position): void {
    if (this.status === 'won' || this.status === 'lost') return;

    if (this.status === 'ready') {
      placeMines(this.board, pos, this.rng);
      this.status = 'playing';
    }

    const cell = this.board.cells[pos.row]?.[pos.col];
    if (!cell || cell.revealed || cell.flagged) return;

    const result = reveal(this.board, pos);
    if (result.hitMine) {
      revealAllMines(this.board);
      this.status = 'lost';
      return;
    }

    if (isWin(this.board)) {
      this.status = 'won';
      // Auto-flag remaining mines as a visual reward.
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const m = this.board.cells[r][c];
          if (m.mine && !m.flagged) m.flagged = true;
        }
      }
      this.flagsUsed = countFlags(this.board);
    }
  }

  /** Place or remove a flag. Only allowed once the game is in progress. */
  toggleFlagAt(pos: Position): void {
    if (this.status !== 'playing') return;
    toggleFlag(this.board, pos);
    this.flagsUsed = countFlags(this.board);
  }

  /** Mines remaining = total mines − flags placed. */
  remainingMines(): number {
    return this.mines - this.flagsUsed;
  }

  /** Start a fresh board (new random layout unless a fixed seed was given). */
  reset(): void {
    this.rng = this.makeRng(this.seed);
    this.board = createBoard(this.rows, this.cols, this.mines);
    this.status = 'ready';
    this.flagsUsed = 0;
  }
}
