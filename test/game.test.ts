import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, MinesweeperGame } from '../src/engine/game';
import type { Position } from '../src/engine/types';

describe('MinesweeperGame', () => {
  it('starts in the ready state', () => {
    const g = new MinesweeperGame(DIFFICULTIES.beginner);
    expect(g.status).toBe('ready');
    expect(g.flagsUsed).toBe(0);
    expect(g.remainingMines()).toBe(DIFFICULTIES.beginner.mines);
  });

  it('places mines and starts playing on the first reveal', () => {
    const g = new MinesweeperGame({ rows: 9, cols: 9, mines: 10, seed: 5 });
    g.revealAt({ row: 4, col: 4 });
    expect(g.status).toBe('playing');
    let count = 0;
    for (const row of g.board.cells) for (const c of row) if (c.mine) count++;
    expect(count).toBe(10);
  });

  it('first click is always safe (many seeds, corner and center)', () => {
    const spots: Position[] = [
      { row: 0, col: 0 },
      { row: 8, col: 8 },
      { row: 4, col: 4 },
    ];
    for (let seed = 0; seed < 40; seed++) {
      for (const spot of spots) {
        const g = new MinesweeperGame({ rows: 9, cols: 9, mines: 10, seed });
        g.revealAt(spot);
        expect(g.board.cells[spot.row][spot.col].mine).toBe(false);
      }
    }
  });

  it('loses when a mine is revealed and exposes all mines', () => {
    // 9x9/10 is large enough that the first flood-fill cannot auto-win.
    const g = new MinesweeperGame({ rows: 9, cols: 9, mines: 10, seed: 12345 });
    g.revealAt({ row: 4, col: 4 });
    expect(g.status).toBe('playing');
    let mine: Position | null = null;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (g.board.cells[r][c].mine) mine = { row: r, col: c };
      }
    }
    expect(mine).not.toBeNull();
    g.revealAt(mine!);
    expect(g.status).toBe('lost');
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (g.board.cells[r][c].mine) expect(g.board.cells[r][c].revealed).toBe(true);
      }
    }
  });

  it('wins when every safe cell is revealed', () => {
    const g = new MinesweeperGame({ rows: 3, cols: 3, mines: 1, seed: 12345 });
    g.revealAt({ row: 0, col: 0 });
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (!g.board.cells[r][c].mine) g.revealAt({ row: r, col: c });
      }
    }
    expect(g.status).toBe('won');
  });

  it('auto-flags mines on win', () => {
    const g = new MinesweeperGame({ rows: 3, cols: 3, mines: 1, seed: 12345 });
    g.revealAt({ row: 0, col: 0 });
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (!g.board.cells[r][c].mine) g.revealAt({ row: r, col: c });
      }
    }
    expect(g.flagsUsed).toBe(1);
    expect(g.remainingMines()).toBe(0);
  });

  it('tracks flags and remaining mines', () => {
    const g = new MinesweeperGame({ rows: 9, cols: 9, mines: 10, seed: 1 });
    g.revealAt({ row: 4, col: 4 }); // start playing
    g.toggleFlagAt({ row: 0, col: 0 });
    g.toggleFlagAt({ row: 0, col: 1 });
    expect(g.flagsUsed).toBe(2);
    expect(g.remainingMines()).toBe(8);
    g.toggleFlagAt({ row: 0, col: 0 }); // unflag
    expect(g.flagsUsed).toBe(1);
  });

  it('does not allow flagging before the first reveal', () => {
    const g = new MinesweeperGame(DIFFICULTIES.beginner);
    g.toggleFlagAt({ row: 0, col: 0 });
    expect(g.flagsUsed).toBe(0);
  });

  it('ignores input after the game ends', () => {
    const g = new MinesweeperGame({ rows: 9, cols: 9, mines: 10, seed: 12345 });
    g.revealAt({ row: 4, col: 4 });
    expect(g.status).toBe('playing');
    let mine: Position | null = null;
    for (let r = 0; r < 9; r++)
      for (let c = 0; c < 9; c++) if (g.board.cells[r][c].mine) mine = { row: r, col: c };
    g.revealAt(mine!);
    expect(g.status).toBe('lost');
    g.revealAt({ row: 2, col: 2 });
    g.toggleFlagAt({ row: 1, col: 1 });
    expect(g.flagsUsed).toBe(0);
  });

  it('reset returns to a fresh ready board', () => {
    const g = new MinesweeperGame(DIFFICULTIES.intermediate);
    g.revealAt({ row: 8, col: 8 });
    g.toggleFlagAt({ row: 0, col: 0 });
    g.reset();
    expect(g.status).toBe('ready');
    expect(g.flagsUsed).toBe(0);
    for (const row of g.board.cells) {
      for (const cell of row) {
        expect(cell.revealed).toBe(false);
        expect(cell.flagged).toBe(false);
        expect(cell.mine).toBe(false);
      }
    }
  });
});
