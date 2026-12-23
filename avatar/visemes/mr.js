/**
 * mr.js — Marathi (Devanagari) phoneme → viseme mapper
 * Extends hi.js with:
 *   1. ळ (retroflex lateral) — unique to Marathi
 *   2. More aggressive schwa deletion
 *   3. Slightly more open ए weight (Marathi ए is broader)
 *   4. ऑ vowel common in Marathi loanwords
 */

import { CHAR_MAP as HI_CHAR_MAP, textToKeyframes as hiTextToKeyframes } from './hi.js';

// ─── MARATHI CHARACTER MAP (overrides + additions) ────────────────
export const CHAR_MAP = {
  ...HI_CHAR_MAP,

  // ळ — retroflex lateral approximant (unique to Marathi, not in standard Hindi)
  'ळ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' },

  // ऑ — open back rounded vowel (common in English loanwords in Marathi)
  'ऑ': { v:'viseme_B', w:0.95, dur:0.10, type:'vowel' },

  // Marathi ए is slightly more open than Hindi ए — override weight
  'ए': { v:'viseme_C', w:0.95, dur:0.10, type:'vowel' },
  'े': { v:'viseme_C', w:0.95, dur:0.10, type:'matra' },

  // Marathi uses ऐ less often but when used it's wider
  'ऐ': { v:'viseme_C', w:1.00, dur:0.11, type:'vowel' },
  'ै': { v:'viseme_C', w:1.00, dur:0.11, type:'matra' },
};

// ─── MARATHI SCHWA DELETION (more aggressive than Hindi) ─────────
/**
 * Marathi schwa deletion rules — superset of Hindi rules:
 *
 * All Hindi rules PLUS:
 * 1. Penultimate schwa deletion: in a CVCV word where the final
 *    syllable has no matra, both schwas after C1 and C2 are deleted
 *    e.g. करतो = k-r-t-o (schwa after क and र deleted)
 * 2. Suffix schwas: common Marathi suffixes like ला, ना, ते
 *    drop their inherent schwa before the suffix vowel
 * 3. Consecutive consonant clusters: Marathi allows longer clusters
 *    than Hindi — all intermediate schwas deleted
 *    e.g. त्र, क्ष, ज्ञ clusters
 */
function markSchwaDeletionMarathi(tokens) {
  const n = tokens.length;

  for (let i = 0; i < n; i++) {
    const tok = tokens[i];
    if (tok.type !== 'consonant') continue;

    const next  = tokens[i + 1];
    const next2 = tokens[i + 2];
    const next3 = tokens[i + 3];

    // Rule: explicit halant → no schwa
    if (next && next.type === 'halant') {
      tok.deleteSchwa = true;
      continue;
    }

    // Rule: diacritic (anusvara etc.) after consonant → schwa replaced
    if (next && next.type === 'diacritic') {
      tok.deleteSchwa = true;
      continue;
    }

    // Rule: matra follows → consonant takes that vowel
    if (next && next.type === 'matra') {
      tok.deleteSchwa = true;
      continue;
    }

    // Rule: word-final consonant
    if (!next || next.type === 'space' || next.type === 'punct') {
      tok.deleteSchwa = true;
      continue;
    }

    // Rule: pre-cluster (next is consonant)
    if (next && next.type === 'consonant') {
      tok.deleteSchwa = true;
      continue;
    }

    // Marathi extra: penultimate deletion
    // Pattern: C(schwa)C(matra/vowel) — delete the first schwa
    // e.g. करतो: क→र→त→ो  →  k·r·t·o  (schwa after क and र deleted)
    if (
      next && next.type === 'consonant' &&
      next2 && (next2.type === 'matra' || next2.type === 'vowel')
    ) {
      tok.deleteSchwa = true;
      continue;
    }

    // Marathi extra: three-consonant cluster — delete all intermediate schwas
    if (
      next && next.type === 'consonant' &&
      next2 && next2.type === 'consonant'
    ) {
      tok.deleteSchwa = true;
      continue;
    }
  }

  return tokens;
}

// ─── TOKENISER (same logic as Hindi, uses Marathi CHAR_MAP) ──────
function tokenise(text) {
  const tokens = [];
  for (const ch of text) {
    if (CHAR_MAP[ch]) {
      tokens.push({ char: ch, ...CHAR_MAP[ch], deleteSchwa: false });
    } else if (/[\s]/.test(ch)) {
      tokens.push({ char: ch, type: 'space', v: 'viseme_X', w: 0, dur: 0.06 });
    } else if (/[।॥,.!?;:]/.test(ch)) {
      tokens.push({ char: ch, type: 'punct', v: 'viseme_X', w: 0, dur: 0.12 });
    }
  }
  return tokens;
}

const INHERENT_SCHWA = { v:'viseme_D', w:0.60, dur:0.06 }; // slightly shorter than Hindi

// ─── KEYFRAME GENERATOR ───────────────────────────────────────────
export function textToKeyframes(text, totalDuration = null) {
  const tokens = markSchwaDeletionMarathi(tokenise(text));

  const kfs = [];
  let t = 0.0;

  kfs.push({ t: 0, v: 'viseme_X', w: 1.0 });
  t = 0.04;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];

    if (tok.type === 'space') {
      kfs.push({ t, v: 'viseme_X', w: 0.8 });
      t += 0.08;
      continue;
    }
    if (tok.type === 'punct') {
      kfs.push({ t, v: 'viseme_X', w: 1.0 });
      t += tok.dur;
      continue;
    }
    if (tok.type === 'halant') continue;

    if (tok.type === 'diacritic') {
      kfs.push({ t, v: tok.v, w: tok.w });
      t += tok.dur;
      continue;
    }
    if (tok.type === 'matra' || tok.type === 'vowel') {
      kfs.push({ t, v: tok.v, w: tok.w });
      t += tok.dur;
      continue;
    }
    if (tok.type === 'consonant') {
      kfs.push({ t, v: tok.v, w: tok.w });
      t += tok.dur;
      if (!tok.deleteSchwa) {
        kfs.push({ t, v: INHERENT_SCHWA.v, w: INHERENT_SCHWA.w });
        t += INHERENT_SCHWA.dur;
      }
      continue;
    }
  }

  kfs.push({ t, v: 'viseme_X', w: 1.0 });
  const naturalDuration = t + 0.1;

  if (totalDuration && totalDuration > 0) {
    const scale = (totalDuration * 0.90) / naturalDuration;
    kfs.forEach(kf => { kf.t = +(kf.t * scale).toFixed(4); });
    return { kfs, duration: totalDuration };
  }

  return { kfs, duration: naturalDuration };
}