App({
  globalData: {
    activeGameId: '',
    activeCaseId: 'case_01',
    lastResult: null,
    sessionState: null
  },
  onLaunch() {
    // 主包保持极简，各游戏分包按需加载
  }
});
