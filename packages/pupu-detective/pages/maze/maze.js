const CASES = require('../../data/cases');
const mazeEngine = require('../../engine/maze');
const caseEngine = require('../../engine/caseEngine');

Page({
  data: { caseData: null, mazeState: null, timeLeft: 0, piesCollected: 0, totalPies: 0, hint: '', statusText: '' },
  onLoad(options) {
    const app = getApp();
    const id = (options && options.caseId) || app.globalData.activeCaseId || CASES[0].id;
    const caseData = CASES.find(c => c.id === id) || CASES[0];
    const mazeState = mazeEngine.createMazeState(caseData.maze);
    wx.setNavigationBarTitle({ title: caseData.maze.title });
    this.setData({ caseData, mazeState, timeLeft: mazeState.timeLeft, piesCollected: mazeState.piesCollected, totalPies: mazeState.totalPies, hint: caseData.maze.hint });
  },
  onReady() {
    this.initCanvas();
    this._timer = setInterval(() => {
      if (!this.data.mazeState || this.data.mazeState.status !== 'playing') return;
      const next = mazeEngine.tickMaze(this.data.mazeState, 1);
      this.setData({ mazeState: next, timeLeft: next.timeLeft });
      this.drawMaze();
      if (next.status === 'lost') this.finishMaze(next, '⏰ 时间到啦！怪盗差点就溜走了，再去复盘一次吧');
    }, 1000);
  },
  onUnload() { clearInterval(this._timer); clearTimeout(this._doneTimer); },
  initCanvas() {
    this.createSelectorQuery().select('#mazeCanvas').fields({ node: true, size: true }).exec(res => {
      if (!res || !res[0] || !res[0].node) return;
      const canvas = res[0].node;
      const dpr = (wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 1) || 1;
      this._canvas = canvas; this._ctx = canvas.getContext('2d');
      this._width = res[0].width; this._height = res[0].height;
      canvas.width = Math.round(this._width * dpr); canvas.height = Math.round(this._height * dpr);
      this._ctx.scale(dpr, dpr); this.drawMaze();
    });
  },
  drawMaze() {
    const ctx = this._ctx, state = this.data.mazeState;
    if (!ctx || !state) return;
    const w = this._width, h = this._height;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#FFF9EE'; ctx.fillRect(0, 0, w, h);
    const cellSize = Math.floor(Math.min(w / state.cols, h / state.rows));
    const offsetX = Math.floor((w - cellSize * state.cols) / 2);
    const offsetY = Math.floor((h - cellSize * state.rows) / 2);
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const ch = state.grid[r][c], x = offsetX + c * cellSize, y = offsetY + r * cellSize;
        if (ch === '#') { ctx.fillStyle = '#785A3D'; ctx.fillRect(x, y, cellSize, cellSize); ctx.fillStyle = '#9A7452'; ctx.fillRect(x + 2, y + 2, cellSize - 4, cellSize - 6); }
        else { ctx.fillStyle = (r + c) % 2 === 0 ? '#FFF3DC' : '#FDECC8'; ctx.fillRect(x, y, cellSize, cellSize); }
        if (ch === '*') { ctx.font = `${Math.floor(cellSize * 0.62)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🍠', x + cellSize / 2, y + cellSize / 2 + 1); }
        else if (ch >= 'a' && ch <= 'z') {
          ctx.fillStyle = state.openGates.includes(ch) ? '#86EFAC' : '#FBBF24';
          ctx.beginPath(); ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize * 0.34, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#3D2B1F'; ctx.font = `bold ${Math.floor(cellSize * 0.4)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, x + cellSize / 2, y + cellSize / 2 + 1);
        } else if (ch >= 'A' && ch <= 'Z' && !state.openGates.includes(ch.toLowerCase())) {
          ctx.fillStyle = '#EF4444'; ctx.fillRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
          ctx.fillStyle = '#FFFFFF'; ctx.font = `bold ${Math.floor(cellSize * 0.42)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, x + cellSize / 2, y + cellSize / 2 + 1);
        }
      }
    }
    ctx.font = `${Math.floor(cellSize * 0.72)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🎩', offsetX + state.culprit.c * cellSize + cellSize / 2, offsetY + state.culprit.r * cellSize + cellSize / 2 + 1);
    ctx.fillText('🕵️', offsetX + state.player.c * cellSize + cellSize / 2, offsetY + state.player.r * cellSize + cellSize / 2 + 1);
  },
  onMove(e) {
    const res = mazeEngine.movePlayer(this.data.mazeState, e.currentTarget.dataset.dir);
    if (!res.moved) { if (res.event === 'blocked') this.setData({ statusText: '前面是墙或关闭的机关门，先找开关哦！' }); return; }
    let statusText = '';
    if (res.event === 'pie') statusText = '🍠 捡到一颗甜蜜红薯派！';
    if (res.event === 'switch') statusText = '🔓 咔哒！机关门打开了！';
    this.setData({ mazeState: res.state, piesCollected: res.state.piesCollected, statusText });
    this.drawMaze();
    if (res.state.status === 'won') this.finishMaze(res.state, '🎉 抓到你啦！');
  },
  finishMaze(finalMazeState, msg) {
    clearInterval(this._timer);
    this.setData({ statusText: msg });
    const app = getApp();
    app.globalData.sessionState = caseEngine.finishMaze(app.globalData.sessionState || caseEngine.createSession(this.data.caseData), finalMazeState);
    this._doneTimer = setTimeout(() => wx.redirectTo({ url: `/packages/pupu-detective/pages/result/result?caseId=${this.data.caseData.id}` }), 650);
  }
});
