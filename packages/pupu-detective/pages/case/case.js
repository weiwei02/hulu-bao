const CASES = require('../../data/cases');
const engine = require('../../engine/caseEngine');

Page({
  data: { caseData: null, session: null, cluesView: [], stampsView: [], witnessQuote: '', feedback: '', flash: false, canDeduce: false, deduceMessage: '' },
  onLoad(options) {
    const app = getApp();
    const id = (options && options.caseId) || app.globalData.activeCaseId || CASES[0].id;
    const caseData = CASES.find(c => c.id === id) || CASES[0];
    const session = engine.createSession(caseData);
    app.globalData.activeCaseId = caseData.id;
    app.globalData.sessionState = session;
    wx.setNavigationBarTitle({ title: `第${caseData.number}话 · ${caseData.title}` });
    this.syncView(caseData, session);
  },
  syncView(caseData, session) {
    this.setData({
      caseData, session,
      cluesView: caseData.clues.map(c => ({ ...c, found: session.foundClues.includes(c.id) })),
      stampsView: caseData.stamps.map(s => ({ ...s, found: session.foundStamps.includes(s.id) })),
      canDeduce: engine.canEnterDeduce(session, caseData)
    });
    getApp().globalData.sessionState = session;
  },
  showFeedback(msg) {
    this.setData({ feedback: msg });
    clearTimeout(this._fbTimer);
    this._fbTimer = setTimeout(() => this.setData({ feedback: '' }), 2200);
  },
  onUnload() { clearTimeout(this._fbTimer); },
  onStartInvestigate() { this.syncView(this.data.caseData, engine.advanceFromIntro(this.data.session)); },
  onTapClue(e) {
    const res = engine.discoverClue(this.data.session, this.data.caseData, e.currentTarget.dataset.id);
    if (!res.clue) return;
    this.setData({ flash: true });
    setTimeout(() => this.setData({ flash: false }), 180);
    this.syncView(this.data.caseData, res.session);
    this.showFeedback(res.added ? `📸 拍到线索：${res.clue.name}！` : `${res.clue.name}：${res.clue.desc}`);
  },
  onTapStamp(e) {
    const res = engine.discoverStamp(this.data.session, this.data.caseData, e.currentTarget.dataset.id);
    if (!res.stamp) return;
    this.syncView(this.data.caseData, res.session);
    this.showFeedback(res.added ? `🐾 发现隐藏彩蛋：${res.stamp.label}！` : '这个印记已经收集啦');
  },
  onAskWitness(e) {
    const res = engine.askWitness(this.data.session, this.data.caseData, e.currentTarget.dataset.id);
    if (!res.witness) return;
    this.syncView(this.data.caseData, res.session);
    this.setData({ witnessQuote: `${res.witness.name}：${res.witness.line}` });
  },
  onGoDeduce() {
    const res = engine.enterDeduce(this.data.session, this.data.caseData);
    if (!res.ok) { this.showFeedback('还有线索没拍全哦，再仔细找找！'); return; }
    this.setData({ deduceMessage: '' });
    this.syncView(this.data.caseData, res.session);
  },
  onPickOption(e) {
    const res = engine.submitDeduce(this.data.session, this.data.caseData, e.currentTarget.dataset.id);
    this.syncView(this.data.caseData, res.session);
    if (res.correct) {
      this.setData({ deduceMessage: this.data.caseData.deduction.successText });
      setTimeout(() => wx.redirectTo({ url: `/packages/pupu-detective/pages/maze/maze?caseId=${this.data.caseData.id}` }), 900);
    } else {
      this.setData({ deduceMessage: this.data.caseData.deduction.wrongText });
    }
  }
});
