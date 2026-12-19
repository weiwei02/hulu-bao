import fs from 'node:fs';
import path from 'node:path';

const BUNDLES_DIR = path.resolve(process.cwd(), 'assets/bundles');

function findJsonFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) findJsonFiles(full, acc);
    else if (entry.name.endsWith('.json')) acc.push(full);
  }
  return acc;
}

function verifyMaze(maze) {
  const { width, height, grid, start, goal, gimmicks = [] } = maze;
  if (grid.length !== height || grid.some((row) => row.length !== width)) {
    return { ok: false, reason: 'Grid dimensions do not match width/height' };
  }
  const opened = new Set(gimmicks.filter((g) => g.initialOpen).map((g) => g.id));
  const key = (x, y) => `${x},${y}`;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let changed = true;
  while (changed) {
    changed = false;
    const queue = [{ ...start }];
    const visited = new Set([key(start.x, start.y)]);
    while (queue.length > 0) {
      const cur = queue.shift();
      if (cur.x === goal.x && cur.y === goal.y) {
        return { ok: true };
      }
      for (const g of gimmicks) {
        if (g.coord.x !== cur.x || g.coord.y !== cur.y) continue;
        if ((g.type === 'switch' || g.type === 'excavator') && Array.isArray(g.linkedIds)) {
          for (const lid of g.linkedIds) {
            if (!opened.has(lid)) {
              opened.add(lid);
              changed = true;
            }
          }
        }
        if (g.type === 'lift' && g.targetCoord) {
          const tk = key(g.targetCoord.x, g.targetCoord.y);
          if (!visited.has(tk)) {
            visited.add(tk);
            queue.push({ ...g.targetCoord });
          }
        }
      }
      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        if (grid[ny][nx] === '#') continue;
        const blocked = gimmicks.some(
          (g) =>
            (g.type === 'gate' || g.type === 'laser') &&
            g.coord.x === nx &&
            g.coord.y === ny &&
            !opened.has(g.id)
        );
        if (blocked) continue;
        const nk = key(nx, ny);
        if (!visited.has(nk)) {
          visited.add(nk);
          queue.push({ x: nx, y: ny });
        }
      }
    }
  }
  return { ok: false, reason: 'Goal unreachable from start' };
}

let checked = 0;
let failed = 0;
for (const file of findJsonFiles(BUNDLES_DIR)) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!data || !data.maze) continue;
  checked += 1;
  const res = verifyMaze(data.maze);
  if (res.ok) {
    console.log(`[PASS] ${path.relative(process.cwd(), file)} (${data.maze.width}x${data.maze.height})`);
  } else {
    failed += 1;
    console.error(`[FAIL] ${path.relative(process.cwd(), file)}: ${res.reason}`);
  }
}

console.log(`Checked ${checked} maze(s), failed ${failed}.`);
process.exit(failed > 0 ? 1 : 0);
