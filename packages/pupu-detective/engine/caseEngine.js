// 纯逻辑案件状态机（不依赖 wx / Canvas，可在 Node 中直接单测）
// 阶段流转：intro -> investigate -> deduce -> maze -> result

function createSession(caseData) {
  if (!caseData || !caseData.id) throw new Error('Invalid caseData');
  return {
    caseId: caseData.id,
    stage: 'intro',
    foundClues: [],
    foundStamps: [],
    askedWitnesses: [],
    deduceErrors: 0,
    deduceSolved: false,
    mazeResult: null
  };
}
function advanceFromIntro(session) {
  return session.stage === 'intro' ? { ...session, stage: 'investigate' } : session;
}
function discoverClue(session, caseData, clueId) {
  const clue = (caseData.clues || []).find(c => c.id === clueId);
  if (!clue) return { session, added: false, clue: null };
  if (session.foundClues.includes(clueId)) return { session, added: false, clue };
  return { session: { ...session, foundClues: session.foundClues.concat(clueId) }, added: true, clue };
}
function discoverStamp(session, caseData, stampId) {
  const stamp = (caseData.stamps || []).find(s => s.id === stampId);
  if (!stamp) return { session, added: false, stamp: null };
  if (session.foundStamps.includes(stampId)) return { session, added: false, stamp };
  return { session: { ...session, foundStamps: session.foundStamps.concat(stampId) }, added: true, stamp };
}
function askWitness(session, caseData, witnessId) {
  const witness = (caseData.witnesses || []).find(w => w.id === witnessId);
  if (!witness) return { session, witness: null };
  const askedWitnesses = session.askedWitnesses.includes(witnessId)
    ? session.askedWitnesses
    : session.askedWitnesses.concat(witnessId);
  return { session: { ...session, askedWitnesses }, witness };
}
function canEnterDeduce(session, caseData) {
  return session.foundClues.length >= (caseData.clues || []).length;
}
function enterDeduce(session, caseData) {
  return canEnterDeduce(session, caseData)
    ? { ok: true, session: { ...session, stage: 'deduce' } }
    : { ok: false, session };
}
function submitDeduce(session, caseData, optionId) {
  const correct = caseData.deduction && optionId === caseData.deduction.answerId;
  if (correct) return { correct: true, session: { ...session, deduceSolved: true, stage: 'maze' } };
  return { correct: false, session: { ...session, deduceErrors: session.deduceErrors + 1 } };
}
function finishMaze(session, mazeResult) {
  return { ...session, mazeResult, stage: 'result' };
}
module.exports = { createSession, advanceFromIntro, discoverClue, discoverStamp, askWitness, canEnterDeduce, enterDeduce, submitDeduce, finishMaze };
