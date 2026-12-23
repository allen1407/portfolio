/**
 * bn.js — Bengali phoneme → viseme mapper
 * Script: U+0980–09FF
 * 11 vowels + 10 matras + 52 consonants + diacritics
 * Rules (Eastern Indo-Aryan — reuses hi.js schwa deletion architecture):
 *   - Schwa deletion: full CC-environment rules (same as Hindi)
 *   - Halant হসন্ত ্  suppresses inherent vowel
 *   - Inherent vowel is /ɔ/ (not /a/) — mapped to viseme_D (open-mid back)
 *   - ও vs ো: long /o/ — viseme_B; ও standalone vs matra ো split form
 *   - Nukta consonants: ড় (ṛa flap) and ঢ় (ṛha) — not in Hindi
 *   - ৎ khanda ta: word-final unaspirated t — pure consonant, no inherent vowel
 *   - ঁ chandrabindu nasalises preceding vowel (like Hindi ँ)
 *   - য-phala (্য), ব-phala (্ব), র-ফলা (্র) are conjunct forms —
 *     handled as halant + consonant sequences by the tokeniser
 *   - No separate short/long e, o distinction in modern Bengali
 *     (ই/ঈ → same /i/; উ/ঊ → same /u/)
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  'অ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // inherent /ɔ/
  'আ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },  // long aa /a/
  'ই': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short i
  'ঈ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ii (same phoneme in modern Bengali)
  'উ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short u
  'ঊ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },  // long uu (same phoneme in modern Bengali)
  'ঋ': { v:'viseme_D', w:0.80, dur:0.09, type:'vowel' },  // syllabic r (Sanskrit loan)
  'এ': { v:'viseme_C', w:0.90, dur:0.10, type:'vowel' },  // e /e/ or /æ/
  'ঐ': { v:'viseme_C', w:0.95, dur:0.11, type:'vowel' },  // oi /oj/
  'ও': { v:'viseme_B', w:0.90, dur:0.10, type:'vowel' },  // o /o/
  'ঔ': { v:'viseme_B', w:0.95, dur:0.11, type:'vowel' },  // ou /ow/

  // ── Vowel matras ────────────────────────────────────────────────
  'া': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },  // aa matra
  'ি': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // i matra
  'ী': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },  // ii matra
  'ু': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // u matra
  'ূ': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },  // uu matra
  'ৃ': { v:'viseme_D', w:0.80, dur:0.09, type:'matra' },  // syllabic r matra
  'ে': { v:'viseme_C', w:0.90, dur:0.10, type:'matra' },  // e matra
  'ৈ': { v:'viseme_C', w:0.95, dur:0.11, type:'matra' },  // oi matra
  'ো': { v:'viseme_B', w:0.90, dur:0.10, type:'matra' },  // o matra (া + ে combined)
  'ৌ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },  // ou matra

  // ── Diacritics ──────────────────────────────────────────────────
  '্': { v:'viseme_X', w:0.00, dur:0.00, type:'halant'    }, // hasanta/halant — suppresses inherent vowel
  'ং': { v:'viseme_X', w:0.70, dur:0.07, type:'diacritic' }, // anusvara — nasal close /ŋ/
  'ঃ': { v:'viseme_E', w:0.60, dur:0.06, type:'diacritic' }, // visarga — breathy h
  'ঁ': { v:'viseme_D', w:0.50, dur:0.06, type:'diacritic' }, // chandrabindu — nasalises vowel

  // ── Consonants: Velars ──────────────────────────────────────────
  'ক': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // k
  'খ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // kh (aspirated)
  'গ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // g
  'ঘ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // gh (aspirated)
  'ঙ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // ṅ (velar nasal)

  // ── Consonants: Palatals ────────────────────────────────────────
  'চ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // ch /tʃ/
  'ছ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // chh (aspirated)
  'জ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // j /dʒ/
  'ঝ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // jh (aspirated)
  'ঞ': { v:'viseme_H', w:0.60, dur:0.07, type:'consonant' }, // ñ (palatal nasal)

  // ── Consonants: Retroflexes ─────────────────────────────────────
  'ট': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṭ
  'ঠ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ṭh (aspirated)
  'ড': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ḍ
  'ঢ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ḍh (aspirated)
  'ণ': { v:'viseme_H', w:0.70, dur:0.07, type:'consonant' }, // ṇ (retroflex nasal)

  // ── Consonants: Dentals ─────────────────────────────────────────
  'ত': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // t
  'থ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // th (aspirated)
  'দ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // d
  'ধ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // dh (aspirated)
  'ন': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // n (dental)

  // ── Consonants: Bilabials ───────────────────────────────────────
  'প': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // p
  'ফ': { v:'viseme_G', w:0.85, dur:0.09, type:'consonant' }, // ph/f
  'ব': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // b
  'ভ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' }, // bh (aspirated)
  'ম': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // m

  // ── Consonants: Approximants ────────────────────────────────────
  'য': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // y /dʒ/ (word-initial) or /j/ (medial)
  'র': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // r (uvular /ɾ/ or trill)
  'ল': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // l
  'শ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ś /ʃ/ (palatal — merges with ষ/স in Bengali)
  'ষ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṣ /ʃ/ (retroflex — same as শ in Bengali)
  'স': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // s /s/ (dental)
  'হ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // h

  // ── Bengali-unique consonants ───────────────────────────────────
  'ড়': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // ṛa — flap /ɽ/ (nukta ড)
  'ঢ়': { v:'viseme_D', w:0.75, dur:0.08, type:'consonant' }, // ṛha — aspirated flap (nukta ঢ)
  'য়': { v:'viseme_C', w:0.70, dur:0.07, type:'consonant' }, // antahstha ya /j/ (nukta য — distinct from য)
  'ৎ': { v:'viseme_H', w:0.75, dur:0.07, type:'khanda'    }, // khanda ta — word-final /t/, NO inherent vowel ever

  // ── Bengali-specific digits/currency — skip in phoneme stream ──
  // (handled by tokeniser as unknown → silently dropped)
};

// Inherent vowel is /ɔ/ in Bengali (not /a/ like Hindi)
const INHERENT_SCHWA = { v:'viseme_D', w:0.65, dur:0.07 };

// ─── SCHWA DELETION (hi.js CC-environment rules) ─────────────────
/**
 * Same ruleset as hi.js:
 * 1. Word-final consonant → delete schwa
 * 2. Pre-cluster C₁C₂ → delete schwa of C₁
 * 3. Explicit halant follows → delete schwa
 * 4. Diacritic (anusvara/chandrabindu) after consonant → delete schwa
 * 5. Matra follows → consonant takes that vowel, no separate schwa
 *
 * Bengali-specific addition:
 * 6. 'khanda' type (ৎ) → always deleteSchwa (never has inherent vowel)
 */
function markSchwaDeletion(tokens) {
  const n = tokens.length;
  for (let i = 0; i < n; i++) {
    const tok = tokens[i];
    if (tok.type !== 'consonant' && tok.type !== 'khanda') continue;

    // Rule 6: khanda ta never has inherent vowel
    if (tok.type === 'khanda') { tok.deleteSchwa = true; continue; }

    const next = tokens[i + 1];

    // Rule 3: explicit halant
    if (next && next.type === 'halant') { tok.deleteSchwa = true; continue; }

    // Rule 4: diacritic immediately after
    if (next && next.type === 'diacritic') { tok.deleteSchwa = true; continue; }

    // Rule 5: matra follows
    if (next && next.type === 'matra') { tok.deleteSchwa = true; continue; }

    // Rule 1: word-final
    if (!next || next.type === 'space' || next.type === 'punct') {
      tok.deleteSchwa = true; continue;
    }

    // Rule 2: pre-cluster
    if (next && next.type === 'consonant') {
      const afterNext = tokens[i + 2];
      const nextHasExplicitVowel = afterNext
        && (afterNext.type === 'matra' || afterNext.type === 'vowel');
      if (!nextHasExplicitVowel) {
        tok.deleteSchwa = true;
      }
      continue;
    }
  }
  return tokens;
}

// ─── TOKENISER ────────────────────────────────────────────────────
function tokenise(text) {
  return [...text].flatMap(ch => {
    if (CHAR_MAP[ch]) return [{ char: ch, ...CHAR_MAP[ch], deleteSchwa: false }];
    if (/\s/.test(ch)) return [{ char: ch, type:'space', v:'viseme_X', w:0, dur:0.06 }];
    if (/[।॥,.!?;:]/.test(ch)) return [{ char: ch, type:'punct', v:'viseme_X', w:0, dur:0.12 }];
    return [];
  });
}

// ─── KEYFRAME GENERATOR ───────────────────────────────────────────
export function textToKeyframes(text, totalDuration = null) {
  const tokens = markSchwaDeletion(tokenise(text));
  const kfs = [];
  let t = 0.04;
  kfs.push({ t:0, v:'viseme_X', w:1.0 });

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];

    if (tok.type === 'space')     { kfs.push({ t, v:'viseme_X', w:0.8 }); t += 0.08; continue; }
    if (tok.type === 'punct')     { kfs.push({ t, v:'viseme_X', w:1.0 }); t += tok.dur; continue; }
    if (tok.type === 'halant')    continue;
    if (tok.type === 'diacritic') { kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue; }
    if (tok.type === 'matra' || tok.type === 'vowel') {
      kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue;
    }

    if (tok.type === 'consonant' || tok.type === 'khanda') {
      kfs.push({ t, v:tok.v, w:tok.w });
      t += tok.dur;
      if (!tok.deleteSchwa) {
        kfs.push({ t, v:INHERENT_SCHWA.v, w:INHERENT_SCHWA.w });
        t += INHERENT_SCHWA.dur;
      }
    }
  }

  kfs.push({ t, v:'viseme_X', w:1.0 });
  const natural = t + 0.1;
  if (totalDuration && totalDuration > 0) {
    const scale = (totalDuration * 0.90) / natural;
    kfs.forEach(kf => { kf.t = +(kf.t * scale).toFixed(4); });
    return { kfs, duration: totalDuration };
  }
  return { kfs, duration: natural };
}