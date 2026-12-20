#!/usr/bin/env node
/**
 * build-voice-manifest.mjs — 导出《呼噜宝侦探》v2 增量语音清单（共享语音池 + 按内容哈希去重）
 *
 * 使用方式：
 *   node scripts/build-voice-manifest.mjs --shared-only          # 仅导出 14 条高频共享侦探语音
 *   node scripts/build-voice-manifest.mjs --seasons 1-6          # 导出共享池 + 第 1~6 季（EP01–EP60）
 *   node scripts/build-voice-manifest.mjs --seasons 7-12         # 导出共享池 + 第 7~12 季（按季增量）
 *   node scripts/build-voice-manifest.mjs --bonus                # 导出共享池 + 12 篇特别番外篇
 *   node scripts/build-voice-manifest.mjs --all                  # 导出全量（共享池 + 300 主线 + 12 番外）
 *   node scripts/build-voice-manifest.mjs --seasons 1-6 --out /tmp/manifest.v2.json
 */

import { registerHooks } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !specifier.endsWith('.ts') &&
      !specifier.endsWith('.js')
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const tsCandidate = path.resolve(parentDir, specifier + '.ts');
      if (existsSync(tsCandidate)) {
        return { url: pathToFileURL(tsCandidate).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});

const {
  SHARED_VOICE_POOL,
  SHARED_VOICE_KEYS,
  normalizeVoiceText,
  hashVoiceText,
  buildSharedVoicePath,
  buildHashedVoicePath,
} = await import('../assets/scripts/core/VoiceCatalog.ts');
const { EPISODES } = await import('../assets/scripts/core/EpisodeData.ts');
const { BONUS_EPISODES } = await import('../assets/scripts/core/BonusEpisodes.ts');

const ROLE_TO_VOICE = {
  pupu: 'zh-CN-YunxiaNeural',
  brown: 'zh-CN-YunyangNeural',
  police: 'zh-CN-YunjianNeural',
  thief: 'zh-CN-YunxiNeural',
  baker: 'zh-CN-YunjianNeural',
  suspect: 'zh-CN-YunxiNeural',
  narrator: 'zh-CN-XiaoxiaoNeural',
};

function roleFromSpeaker(speaker, npcKey = '') {
  const s = `${npcKey} ${speaker}`.toLowerCase();
  if (s.includes('pupu') || s.includes('呼噜宝') || s.includes('噗噗')) return 'pupu';
  if (s.includes('brown') || s.includes('布朗')) return 'brown';
  if (s.includes('police') || s.includes('警官') || s.includes('局长') || s.includes('保安') || s.includes('门卫')) return 'police';
  if (s.includes('baker') || s.includes('老板') || s.includes('馆长') || s.includes('园长')) return 'baker';
  if (s.includes('thief') || s.includes('怪盗')) return 'thief';
  if (npcKey) return 'suspect';
  return 'narrator';
}

function parseSeasonSet(expr) {
  const set = new Set();
  for (const part of String(expr).split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.includes('-')) {
      const [a, b] = trimmed.split('-').map((n) => parseInt(n.trim(), 10));
      if (!Number.isNaN(a) && !Number.isNaN(b)) {
        for (let s = Math.min(a, b); s <= Math.max(a, b); s++) set.add(s);
      }
    } else {
      const n = parseInt(trimmed, 10);
      if (!Number.isNaN(n)) set.add(n);
    }
  }
  return set;
}

function parseArgs(argv) {
  const opts = {
    seasons: null,
    all: false,
    bonus: false,
    sharedOnly: false,
    out: 'remote_bundles/audio/voice/manifest.v2.json',
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') opts.all = true;
    else if (a === '--bonus') opts.bonus = true;
    else if (a === '--shared-only') opts.sharedOnly = true;
    else if (a === '--seasons' && argv[i + 1]) {
      opts.seasons = parseSeasonSet(argv[++i]);
    } else if (a === '--out' && argv[i + 1]) {
      opts.out = argv[++i];
    }
  }
  if (!opts.all && !opts.bonus && !opts.sharedOnly && !opts.seasons) {
    // Default: Seasons 1-6 + Bonus
    opts.seasons = parseSeasonSet('1-6');
    opts.bonus = true;
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
const entries = [];
const hashedMap = new Map();
let rawEpisodeLines = 0;

// 1. Always include Shared Voice Pool (14 reusable high-frequency detective lines)
for (const key of SHARED_VOICE_KEYS) {
  const item = SHARED_VOICE_POOL[key];
  const text = normalizeVoiceText(item.text);
  entries.push({
    id: `shared_${key}`,
    kind: 'shared',
    sharedKey: key,
    role: item.role,
    voice: ROLE_TO_VOICE[item.role] || ROLE_TO_VOICE.narrator,
    text,
    path: buildSharedVoicePath(key),
  });
}

function addHashedLine(role, rawText, meta) {
  const text = normalizeVoiceText(rawText);
  if (!text) return;
  rawEpisodeLines += 1;
  const hash = hashVoiceText(role, text);
  const dedupKey = `${role}_${hash}`;
  const existing = hashedMap.get(dedupKey);
  if (existing) {
    existing.refCount += 1;
    if (meta.epId && !existing.epIds.includes(meta.epId)) {
      existing.epIds.push(meta.epId);
    }
    return;
  }
  const entry = {
    id: dedupKey,
    kind: 'hashed',
    hash,
    role,
    voice: ROLE_TO_VOICE[role] || ROLE_TO_VOICE.narrator,
    text,
    path: buildHashedVoicePath(role, text),
    season: meta.season || 0,
    epIds: meta.epId ? [meta.epId] : [],
    refCount: 1,
  };
  hashedMap.set(dedupKey, entry);
  entries.push(entry);
}

function collectEpisodeLines(ep) {
  const meta = { epId: ep.id, season: ep.season || 0 };
  addHashedLine('pupu', `${ep.title}。${ep.hook || ep.subtitle || ''}`, meta);

  for (const b of ep.introBeats || []) {
    addHashedLine(roleFromSpeaker(b.speaker || '', b.key || ''), b.text, meta);
  }
  for (const t of ep.testimonies || []) {
    const r = roleFromSpeaker(t.speaker || '', t.spriteKey || t.npcKey || '');
    addHashedLine(r, t.quote, meta);
    if (t.followUp) addHashedLine(r, t.followUp, meta);
  }
  for (const c of ep.clues || []) {
    const label = c.label || c.name || '';
    const note = c.note || c.detail || '';
    if (label || note) {
      addHashedLine('pupu', `发现${label}：${note}`, meta);
      addHashedLine('pupu', `${label}：${note}`, meta);
    }
  }
  if (ep.deduction) {
    addHashedLine('pupu', ep.deduction.question || ep.deduction.prompt || '', meta);
    for (const o of ep.deduction.options || []) {
      if (o.explain) addHashedLine('pupu', o.explain, meta);
    }
  }
  const culpritRole = roleFromSpeaker(ep.culpritName || '', ep.culpritKey || 'suspect');
  for (const round of ep.contraRounds || []) {
    addHashedLine(culpritRole, round.lie, meta);
    if (round.rebuttal) addHashedLine('pupu', round.rebuttal, meta);
    for (const ev of round.evidences || []) {
      if (ev.explain) addHashedLine('pupu', ev.explain, meta);
    }
  }
  if (ep.continuityTease) {
    addHashedLine('pupu', `案情大白！${ep.title}顺利结案！${ep.continuityTease}`, meta);
  }
}

const selectedEpisodes = [];
if (!opts.sharedOnly) {
  for (const ep of EPISODES) {
    if (opts.all || (opts.seasons && opts.seasons.has(ep.season))) {
      selectedEpisodes.push(ep);
    }
  }
  if (opts.all || opts.bonus) {
    for (const b of BONUS_EPISODES) {
      selectedEpisodes.push(b);
    }
  }
  for (const ep of selectedEpisodes) {
    collectEpisodeLines(ep);
  }
}

const uniqueHashed = hashedMap.size;
const dedupSaved = rawEpisodeLines > 0 ? ((1 - uniqueHashed / rawEpisodeLines) * 100).toFixed(1) : '0.0';
// Average Chinese line (~22 chars at +4% rate ≈ 3.8s); at 24kbps mono MP3 ≈ 3.0 KB/s ≈ 11.5 KB/clip
const estTotalMB = ((entries.length * 11.5) / 1024).toFixed(2);

const manifest = {
  schemaVersion: 2,
  bitrate: '24k',
  sampleRate: 22050,
  channels: 1,
  generatedAt: new Date().toISOString(),
  stats: {
    episodesIncluded: selectedEpisodes.length,
    sharedEntries: SHARED_VOICE_KEYS.length,
    rawEpisodeLines,
    uniqueHashedEntries: uniqueHashed,
    dedupSavedPct: Number(dedupSaved),
    totalEntries: entries.length,
    estimatedSizeMBAt24k: Number(estTotalMB),
  },
  entries,
};

const outPath = path.resolve(opts.out);
mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(manifest, null, 2), 'utf-8');

console.log(`[build-voice-manifest] Wrote ${outPath}`);
console.log(
  `  Episodes: ${selectedEpisodes.length} | Shared: ${SHARED_VOICE_KEYS.length} | Raw lines: ${rawEpisodeLines} -> Unique hashed: ${uniqueHashed} (dedup saved ${dedupSaved}%)`
);
console.log(`  Total entries: ${entries.length} | Est. 24kbps mono MP3 size: ~${estTotalMB} MB`);
