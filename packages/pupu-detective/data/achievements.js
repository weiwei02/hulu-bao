module.exports = [
  { id: 'first_case', icon: '🏅', title: '初出茅庐', desc: '成功破解第 1 个案件', check: p => Object.keys(p.cleared || {}).length >= 1 },
  { id: 'all_cases', icon: '👑', title: '镇上的名侦探', desc: '破解当前全部 2 个案件', check: p => Object.keys(p.cleared || {}).length >= 2 },
  { id: 'rank_s', icon: '🌟', title: '完美破案', desc: '任意案件获得 S 级评级', check: p => Object.values(p.bestRanks || {}).includes('S') },
  { id: 'stamp_hunter', icon: '🐾', title: '火眼金睛', desc: '累计找到 3 个隐藏小印记', check: p => (p.totalStamps || 0) >= 3 }
];
