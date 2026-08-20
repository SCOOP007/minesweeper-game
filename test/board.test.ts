import { describe, expect, it } from 'vitest';
import { createRng } from '../src/engine/rng';
import {
  computeAdjacentCounts,
  countFlags,
  createBoard,
  inBounds,
  isWin,
  neighbors,
  placeMines,
  reveal,
  revealAllMines,
  toggleFlag,
} from '../src/engine/board';

describe('createBoard', () => {
  it('builds the requested dimensions with zeroed cells', () => {
    const b = createBoard(4, 5, 3);
    expect(b.rows).toBe(4);
    expect(b.cols).toBe(5);
    expect(b.mines).toBe(3);
    expect(b.cells).toHaveLength(4);
    expect(b.cells[0]).toHaveLength(5);
    for (const row of b.cells) {
      for (const cell of row) {
        expect(cell).toEqual({ mine: false, revealed: false, flagged: false, adjacent: 0 });
      }
    }
  });

  it('throws for invalid dimensions', () => {
    expect(() => createBoard(0, 5, 1)).toThrow();
    expect(() => createBoard(5, -1, 1)).toThrow();
    expect(() => createBoard(2.5, 3, 1)).toThrow();
  });

  it('throws when mines exceed cells - 1', () => {
    expect(() => createBoard(2, 2, 4)).toThrow();
  });
});

describe('neighbors / inBounds', () => {
  it('returns up to 8 neighbours and respects edges', () => {
    const b = createBoard(3, 3, 0);
    expect(neighbors(b, { row: 1, col: 1 })).toHaveLength(8);
    expect(neighbors(b, { row: 0, col: 0 })).toHaveLength(3);
    expect(inBounds(b, { row: 3, col: 0 })).toBe(false);
    expect(inBounds(b, { row: 0, col: 0 })).toBe(true);
  });
});

describe('computeAdjacentCounts', () => {
  it('counts neighbouring mines correctly', () => {
    const b = createBoard(3, 3, 0);
    b.cells[0][0].mine = true;
    b.cells[1][1].mine = true;
    computeAdjacentCounts(b);
    expect(b.cells[0][1].adjacent).toBe(2);
    expect(b.cells[0][2].adjacent).toBe(1);
    expect(b.cells[1][0].adjacent).toBe(2);
    expect(b.cells[1][2].adjacent).toBe(1);
    expect(b.cells[2][0].adjacent).toBe(1);
    expect(b.cells[2][1].adjacent).toBe(1);
    expect(b.cells[2][2].adjacent).toBe(1);
    expect(b.cells[0][0].adjacent).toBe(0); // mine cell
  });
});

describe('placeMines', () => {
  it('places exactly mineCount mines', () => {
    const b = createBoard(9, 9, 10);
    placeMines(b, { row: 4, col: 4 }, createRng(42));
    let count = 0;
    for (const row of b.cells) for (const cell of row) if (cell.mine) count++;
    expect(count).toBe(10);
  });

  it('keeps the first-clicked cell and its neighbours mine-free', () => {
    const b = createBoard(9, 9, 10);
    placeMines(b, { row: 4, col: 4 }, createRng(42));
    expect(b.cells[4][4].mine).toBe(false);
    for (const n of neighbors(b, { row: 4, col: 4 })) {
      expect(b.cells[n.row][n.col].mine).toBe(false);
    }
  });

  it('is always safe across many seeds', () => {
    for (let seed = 0; seed < 60; seed++) {
      const b = createBoard(16, 16, 40);
      placeMines(b, { row: 8, col: 8 }, createRng(seed));
      expect(b.cells[8][8].mine).toBe(false);
      for (const n of neighbors(b, { row: 8, col: 8 })) {
        expect(b.cells[n.row][n.col].mine).toBe(false);
      }
    }
  });
});

describe('reveal', () => {
  it('floods a connected region of zeros', () => {
    const b = createBoard(3, 3, 0);
    computeAdjacentCounts(b);
    const res = reveal(b, { row: 0, col: 0 });
    expect(res.hitMine).toBe(false);
    expect(res.revealedCount).toBe(9);
    for (const row of b.cells) for (const cell of row) expect(cell.revealed).toBe(true);
  });

  it('reveals only a numbered cell itself', () => {
    const b = createBoard(3, 3, 0);
    b.cells[0][0].mine = true;
    computeAdjacentCounts(b);
    const res = reveal(b, { row: 0, col: 1 }); // adjacent === 1
    expect(res.revealedCount).toBe(1);
    expect(b.cells[0][1].revealed).toBe(true);
    expect(b.cells[1][1].revealed).toBe(false);
  });

  it('reports a hit when revealing a mine', () => {
    const b = createBoard(3, 3, 0);
    b.cells[1][1].mine = true;
    computeAdjacentCounts(b);
    const res = reveal(b, { row: 1, col: 1 });
    expect(res.hitMine).toBe(true);
    expect(b.cells[1][1].revealed).toBe(true);
  });

  it('does nothing on an already-revealed or flagged cell', () => {
    const b = createBoard(3, 3, 0);
    computeAdjacentCounts(b);
    b.cells[0][0].revealed = true;
    expect(reveal(b, { row: 0, col: 0 }).revealedCount).toBe(0);
    toggleFlag(b, { row: 1, col: 1 });
    expect(reveal(b, { row: 1, col: 1 }).revealedCount).toBe(0);
  });
});

describe('toggleFlag / countFlags', () => {
  it('toggles and refuses to flag revealed cells', () => {
    const b = createBoard(3, 3, 0);
    expect(toggleFlag(b, { row: 0, col: 0 })).toBe(true);
    expect(toggleFlag(b, { row: 0, col: 0 })).toBe(false);
    b.cells[1][1].revealed = true;
    expect(toggleFlag(b, { row: 1, col: 1 })).toBe(false);
    expect(countFlags(b)).toBe(0);
  });
});

describe('isWin / revealAllMines', () => {
  it('wins only when every safe cell is revealed', () => {
    const b = createBoard(3, 3, 0);
    b.cells[0][0].mine = true;
    computeAdjacentCounts(b);
    expect(isWin(b)).toBe(false);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (!b.cells[r][c].mine) b.cells[r][c].revealed = true;
      }
    }
    expect(isWin(b)).toBe(true);
  });

  it('revealAllMines exposes every mine', () => {
    const b = createBoard(3, 3, 0);
    b.cells[0][0].mine = true;
    b.cells[2][2].mine = true;
    revealAllMines(b);
    expect(b.cells[0][0].revealed).toBe(true);
    expect(b.cells[2][2].revealed).toBe(true);
  });
});
