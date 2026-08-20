export type InputHandlers = {
  reveal: (row: number, col: number) => void;
  flag: (row: number, col: number) => void;
};

const LONG_PRESS_MS = 400;

function cellFromEvent(e: Event): HTMLElement | null {
  const target = e.target as HTMLElement | null;
  return target ? (target.closest('.cell') as HTMLElement | null) : null;
}

/**
 * Wire pointer input on the board container using event delegation so it keeps
 * working after every re-render:
 *  - left click / tap  → reveal
 *  - right click        → flag
 *  - long press (touch) → flag
 */
export function attachInput(container: HTMLElement, handlers: InputHandlers): void {
  let suppressClick = false;
  let touchTimer: number | undefined;
  let touchCell: HTMLElement | null = null;

  const clearTouch = () => {
    if (touchTimer !== undefined) {
      window.clearTimeout(touchTimer);
      touchTimer = undefined;
    }
    touchCell = null;
  };

  container.addEventListener('click', (e) => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    const cell = cellFromEvent(e);
    if (!cell) return;
    handlers.reveal(Number(cell.dataset.row), Number(cell.dataset.col));
  });

  container.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const cell = cellFromEvent(e);
    if (!cell) return;
    handlers.flag(Number(cell.dataset.row), Number(cell.dataset.col));
  });

  container.addEventListener(
    'touchstart',
    (e) => {
      const cell = cellFromEvent(e);
      if (!cell) return;
      touchCell = cell;
      touchTimer = window.setTimeout(() => {
        if (touchCell) {
          suppressClick = true; // prevent the trailing click from also revealing
          handlers.flag(Number(touchCell.dataset.row), Number(touchCell.dataset.col));
        }
        touchCell = null;
        touchTimer = undefined;
      }, LONG_PRESS_MS);
    },
    { passive: true },
  );

  container.addEventListener('touchend', clearTouch);
  container.addEventListener('touchmove', clearTouch);
  container.addEventListener('touchcancel', clearTouch);
}
