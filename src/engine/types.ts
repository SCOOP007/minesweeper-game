export type CellState = {
  /** Whether this cell hides a mine. */
  mine: boolean;
  /** Whether the player has revealed this cell. */
  revealed: boolean;
  /** Whether the player has flagged this cell. */
  flagged: boolean;
  /** Number of mines in the 8 neighbouring cells (only meaningful for safe cells). */
  adjacent: number;
};

export type Board = {
  rows: number;
  cols: number;
  /** Configured mine count for this board. */
  mines: number;
  /** cells[row][col] */
  cells: CellState[][];
};

export type Position = { row: number; col: number };

export type GameStatus = 'ready' | 'playing' | 'won' | 'lost';

export type Difficulty = 'beginner' | 'intermediate' | 'expert';
