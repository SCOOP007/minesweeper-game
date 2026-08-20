import type { Difficulty } from '../engine/types';

const KEY = 'minesweeper.best.v1';

type BestMap = Partial<Record<Difficulty, number>>;

function read(): BestMap {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as BestMap) : {};
  } catch {
    return {};
  }
}

export function loadBest(diff: Difficulty): number | null {
  const v = read()[diff];
  return typeof v === 'number' ? v : null;
}

export function saveBest(diff: Difficulty, seconds: number): void {
  const map = read();
  map[diff] = seconds;
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* storage unavailable (private mode) — ignore */
  }
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
