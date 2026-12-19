// 纯逻辑网格迷宫引擎（支持机关开关门、红薯派收集、倒计时追捕、BFS 可达性校验）
const DIRS = {
  up: { dr: -1, dc: 0 },
  down: { dr: 1, dc: 0 },
  left: { dr: 0, dc: -1 },
  right: { dr: 0, dc: 1 }
};

function createMazeState(mazeConfig) {
  const rows = mazeConfig.grid.length;
  const cols = mazeConfig.grid[0].length;
  const grid = mazeConfig.grid.map(r => r.split(''));
  let player = { r: 1, c: 1 };
  let culprit = { r: rows - 2, c: cols - 2 };
  const totalPies = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c];
      if (ch === 'P') { player = { r, c }; grid[r][c] = '.'; }
      else if (ch === 'C') { culprit = { r, c }; grid[r][c] = '.'; }
      else if (ch === '*') { totalPies.push(`${r},${c}`); }
    }
  }
  return {
    rows, cols, grid, player, culprit,
    timeLeft: mazeConfig.timeLimit || 90,
    timeLimit: mazeConfig.timeLimit || 90,
    piesCollected: 0, totalPies: totalPies.length,
    openGates: [], steps: 0, status: 'playing'
  };
}
function isPassable(state, r, c) {
  if (r < 0 || c < 0 || r >= state.rows || c >= state.cols) return false;
  const ch = state.grid[r][c];
  if (ch === '#') return false;
  if (ch >= 'A' && ch <= 'Z') return state.openGates.includes(ch.toLowerCase());
  return true;
}
function movePlayer(state, dirName) {
  if (state.status !== 'playing') return { state, moved: false, event: '' };
  const d = DIRS[dirName];
  if (!d) return { state, moved: false, event: '' };
  const nr = state.player.r + d.dr;
  const nc = state.player.c + d.dc;
  if (!isPassable(state, nr, nc)) return { state, moved: false, event: 'blocked' };
  const next = {
    ...state,
    grid: state.grid.map(row => row.slice()),
    openGates: state.openGates.slice(),
    player: { r: nr, c: nc },
    steps: state.steps + 1
  };
  let event = 'move';
  const cell = next.grid[nr][nc];
  if (cell === '*') { next.grid[nr][nc] = '.'; next.piesCollected += 1; event = 'pie'; }
  else if (cell >= 'a' && cell <= 'z' && !next.openGates.includes(cell)) { next.openGates.push(cell); event = 'switch'; }
  if (nr === next.culprit.r && nc === next.culprit.c) { next.status = 'won'; event = 'caught'; }
  return { state: next, moved: true, event };
}
function tickMaze(state, dtSec) {
  if (state.status !== 'playing') return state;
  const timeLeft = Math.max(0, state.timeLeft - dtSec);
  return { ...state, timeLeft, status: timeLeft <= 0 ? 'lost' : 'playing' };
}
function isMazeSolvable(mazeConfig) {
  const startState = createMazeState(mazeConfig);
  const openSet = new Set();
  let changed = true;
  while (changed) {
    changed = false;
    const queue = [[startState.player.r, startState.player.c]];
    const seen = new Set([`${startState.player.r},${startState.player.c}`]);
    while (queue.length > 0) {
      const [r, c] = queue.shift();
      if (r === startState.culprit.r && c === startState.culprit.c) return true;
      const cell = startState.grid[r][c];
      if (cell >= 'a' && cell <= 'z' && !openSet.has(cell)) { openSet.add(cell); changed = true; }
      for (const d of Object.values(DIRS)) {
        const nr = r + d.dr, nc = c + d.dc, k = `${nr},${nc}`;
        if (seen.has(k) || nr < 0 || nc < 0 || nr >= startState.rows || nc >= startState.cols) continue;
        const ncell = startState.grid[nr][nc];
        if (ncell === '#') continue;
        if (ncell >= 'A' && ncell <= 'Z' && !openSet.has(ncell.toLowerCase())) continue;
        seen.add(k); queue.push([nr, nc]);
      }
    }
  }
  return false;
}
module.exports = { DIRS, createMazeState, isPassable, movePlayer, tickMaze, isMazeSolvable };
