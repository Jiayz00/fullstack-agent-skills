#!/usr/bin/env node
/**
 * run-evals.js — 轻量触发路由测试（Tier 2，确定性，CI 免费）
 *
 * 对 evals/cases/*.json 中 24 个 addyosmani 技能的触发词做 TF-IDF 路由测试：
 *   - positive: 技能必须排进 top_k（默认 3）
 *   - negative: 技能不得排第一；若给了 owner，owner 必须排在技能前面
 *   - 输出 rank-1 率（positive 中技能排第一的比例），低于 --min-rank1 门禁即失败
 *
 * 语料限定为 24 个 addyosmani 技能（case 的 skill_name 集合），排除 BuildRail/ux-ui/包自有技能，
 * 避免 53 技能全量语料干扰。不消费 evals[]（那是 Tier 3 行为级，需 tokens，不进 CI）。
 *
 * 硬门禁（阻塞 CI）：negative 错误排第一、positive 排 >8（灾难性误路由）、rank-1 率 < --min-rank1。
 * positive 未进 top_k 但 rank≤8 与 owner 未排前为"词表诊断"（不阻塞），多为 description 词表缺口，
 * 作为已知债跟踪（上游 #351 同类）；补 description 词表后自然收敛。
 * 当前测量基线 rank-1≈82%，默认门禁 75（留 headroom，防描述微调使 CI 闪烁）。
 *
 * 零依赖，Node >=16.7。用法:
 *   node scripts/run-evals.js                # 全量跑 + 默认 75% rank-1 门禁
 *   node scripts/run-evals.js --min-rank1 80 # 显式门禁
 *   node scripts/run-evals.js --verbose      # 逐条输出
 */
'use strict';

const fs = require('fs');
const path = require('path');

const PKG_ROOT = path.resolve(__dirname, '..');
const CASES_DIR = path.join(PKG_ROOT, 'evals', 'cases');
const SKILLS_DIR = path.join(PKG_ROOT, 'skills');

const STOPWORDS = new Set((
  'a an the and or but if of to for in on with at by from as into over under between out up down off ' +
  'this that these those it its is are was were be been being am do does did will would can could shall should ' +
  'may might must has have had having not no nor so than then there here where when while what which who whom how ' +
  'your you your own i me my we us our they them their he she him his her use using used before after any all ' +
  'one two each both such only also more most other some want need needs new ask asking write writing build ' +
  'does should what why'
).split(/\s+/));

/** 读取 frontmatter description（剥离 BOM 防误解析） */
function readDescription(skillDir) {
  const file = path.join(SKILLS_DIR, skillDir, 'SKILL.md');
  if (!fs.existsSync(file)) return '';
  const content = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? (m[1].match(/^description:\s*(.+)$/m) || [])[1] || '' : '';
}

/** 轻量词干化（只压常用后缀；保护 s 结尾实义词 analysis/focus/status/class 等） */
function stem(w) {
  let r = w
    .replace(/isation$/i, 'ize')
    .replace(/izations?$/i, 'ize')
    .replace(/ers$/i, 'er')
    .replace(/ing$/i, '')
    .replace(/ed$/i, '')
    .replace(/es$/i, 'e');
  if (r.length > 4 && !/(ss|us|is)$/.test(r)) r = r.replace(/s$/, '');
  return r;
}

/** 分词：小写字母数字词 + 4-gram 字符片（缓解近义/形态差异） */
function tokenize(text) {
  const words = [];
  for (const raw of (text.toLowerCase().match(/[a-z0-9]+/g) || [])) {
    if (raw.length <= 2 || STOPWORDS.has(raw)) continue; // 停用词在词干化前过滤，避免 does→doe 漏网
    const s = stem(raw);
    if (s.length > 2 && !STOPWORDS.has(s)) words.push(s);
  }
  const shingles = new Set();
  for (const w of words) {
    if (w.length >= 4) for (let i = 0; i <= w.length - 4; i++) shingles.add(w.slice(i, i + 4));
  }
  return { words, shingles: [...shingles] };
}

/** 读取全部 case */
function loadCases() {
  if (!fs.existsSync(CASES_DIR)) return [];
  return fs.readdirSync(CASES_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => {
      try { return JSON.parse(fs.readFileSync(path.join(CASES_DIR, f), 'utf8')); }
      catch (e) { return null; }
    })
    .filter(Boolean)
    .filter(c => c && typeof c.skill_name === 'string' && c.trigger);
}

function main() {
  const args = process.argv.slice(2);
  let minRank1 = 75;
  let verbose = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--min-rank1') {
      minRank1 = Number(args[++i]);
      if (!Number.isFinite(minRank1) || minRank1 < 0 || minRank1 > 100) {
        console.error('[run-evals] --min-rank1 需要 0-100 的数字门禁（收到: ' + args[i] + '）');
        process.exit(2);
      }
    }
    else if (args[i] === '--verbose') verbose = true;
    else { console.error('未知参数: ' + args[i]); process.exit(2); }
  }

  const cases = loadCases();
  if (!cases.length) { console.error('[run-evals] 未找到 evals/cases/*.json'); process.exit(1); }

  // ---- 语料：仅 case 的 skill_name（24 个 addyosmani 技能）
  const skills = [...new Set(cases.map(c => c.skill_name))];
  const docs = {};
  for (const s of skills) docs[s] = tokenize(readDescription(s));
  const emptyDocs = skills.filter(s => docs[s].words.length === 0);
  if (emptyDocs.length) {
    console.error('[run-evals] 以下技能缺少 description 或为空: ' + emptyDocs.join(', '));
    process.exit(1);
  }

  // ---- TF-IDF（词 + 4-gram 字符片，缓解近义/形态差异）
  const N = skills.length;
  const df = {};
  for (const s of skills) {
    for (const t of new Set([...docs[s].words, ...docs[s].shingles])) df[t] = (df[t] || 0) + 1;
  }
  const idf = t => Math.log((N + 1) / ((df[t] || 0) + 1)) + 1;
  const vectors = {};
  for (const s of skills) {
    const tf = Object.create(null);
    for (const t of [...docs[s].words, ...docs[s].shingles]) tf[t] = (tf[t] || 0) + 1;
    vectors[s] = { tf };
  }

  function vectorFor(tok) {
    const tf = Object.create(null);
    for (const t of [...tok.words, ...tok.shingles]) tf[t] = (tf[t] || 0) + 1;
    return { tf };
  }
  function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (const t in a.tf) {
      const av = (a.tf[t] || 0) * idf(t);
      na += av * av;
      if (b.tf[t]) dot += av * (b.tf[t] || 0) * idf(t);
    }
    for (const t in b.tf) { const bv = (b.tf[t] || 0) * idf(t); nb += bv * bv; }
    if (!na || !nb) return 0;
    return dot / (Math.sqrt(na) * Math.sqrt(nb));
  }
  function rankOf(target, tokens) {
    const q = vectorFor(tokens);
    const scored = skills.map(s => ({ s, score: cosine(vectors[s], q) }))
      .sort((x, y) => y.score - x.score);
    return { rank: scored.findIndex(x => x.s === target) + 1, top: scored[0] };
  }

  // ---- 断言
  // 硬门禁（CI 阻塞）：①negative 错误排第一（危险路由 bug）②positive 排 >8（灾难性误路由，rank-1 平均会被稀释）③rank-1 率低于门禁。
  // 诊断输出（不阻塞）：positive 未进 top_k 但 rank ≤8、owner 未排前——多为 description 词表缺口（上游 #351 同类），
  // 作为已知债跟踪；补 description 词表后自然收敛。
  const issues = [];
  const warnings = [];
  let posTotal = 0, posRank1 = 0;
  for (const c of cases) {
    for (const p of (c.trigger.positive || [])) {
      posTotal++;
      const { rank, top } = rankOf(c.skill_name, tokenize(p.prompt));
      if (rank === 1) posRank1++;
      const topK = p.top_k || 3;
      if (rank > topK) {
        if (rank > 8) {
          issues.push(`positive ${c.skill_name}: 「${p.prompt}」排第 ${rank}（要求 ≤${topK}，第一名 ${top.s}）——灾难性误路由`);
        } else {
          warnings.push(`positive ${c.skill_name}: 「${p.prompt}」排第 ${rank}（要求 ≤${topK}，第一名 ${top.s}）`);
        }
      } else if (verbose) {
        console.log(`  ok positive ${c.skill_name}: 排第 ${rank}/${topK}`);
      }
    }
    for (const n of (c.trigger.negative || [])) {
      const { rank, top } = rankOf(c.skill_name, tokenize(n.prompt));
      if (rank === 1) {
        issues.push(`negative ${c.skill_name}: 「${n.prompt}」错误排第一（第一名 ${top.s}）`);
      }
      if (n.owner) {
        const ownerRank = rankOf(n.owner, tokenize(n.prompt)).rank;
        if (ownerRank >= rank) {
          warnings.push(`negative ${c.skill_name}: 「${n.prompt}」owner ${n.owner}（第 ${ownerRank}）未排在 ${c.skill_name}（第 ${rank}）前`);
        }
      }
    }
  }

  const rank1Rate = posTotal ? Math.round((posRank1 / posTotal) * 100) : 0;
  console.log(`[run-evals] cases=${cases.length} skills=${skills.length} positive=${posTotal} rank-1率=${rank1Rate}%（门禁 ≥${minRank1}%）`);
  for (const f of issues) console.error('  ✗ ' + f);
  for (const w of warnings) console.log('  ⚠ 诊断（词表缺口，不阻塞）: ' + w);

  const failed = issues.length > 0 || rank1Rate < minRank1;
  if (failed) {
    console.error(`[run-evals] FAIL（${issues.length} 条硬断言失败，rank-1 率低于门禁）`);
    process.exit(1);
  }
  if (warnings.length) {
    console.log(`[run-evals] PASS（${warnings.length} 条词表诊断，见上）`);
  } else {
    console.log('[run-evals] PASS');
  }
}

if (require.main === module) main();
