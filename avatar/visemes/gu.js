/**
 * gu.js — Gujarati phoneme → viseme mapper
 * Script: U+0A80–0AFF
 * 14 vowels + 12 matras + 36 consonants + diacritics
 * Rules (Western Indo-Aryan — hi.js schwa deletion architecture):
 *   - Schwa deletion: CC-environment rules (same as hi.js)
 *   - Virama ્ (U+0ACD) suppresses inherent vowel
 *   - Inherent vowel is /ə/ (schwa) — same as Hindi
 *   - NO shirshasana (headline bar) — Gujarati derived from Devanagari
 *     but dropped the horizontal head-stroke
 *   - ળ retroflex lateral approximant (shared with Dravidian / Odia)
 *   - ઍ (short e) and ઑ (short o) — English loan vowel letters
 *   - ઋ syllabic r (Sanskrit loans)
 *   - Nukta consonants for Persian/English loans: ક઼ ખ઼ ગ઼ જ઼ ફ઼
 *   - Anusvara ં and chandrabindu ઁ both present
 *   - Visarga ઃ present
 *   - /v/ and /w/ not phonemically distinct — વ covers both
 *   - Full aspirate series (like Hindi)
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  'અ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // short a /ə/
  'આ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },  // long aa /aː/
  'ઇ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short i
  'ઈ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ii
  'ઉ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short u
  'ઊ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },  // long uu
  'ઋ': { v:'viseme_D', w:0.80, dur:0.09, type:'vowel' },  // syllabic r (Sanskrit)
  'ઍ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short e /æ/ (English loans)
  'એ': { v:'viseme_C', w:0.90, dur:0.10, type:'vowel' },  // e /e/
  'ઐ': { v:'viseme_C', w:0.95, dur:0.11, type:'vowel' },  // ai /əi/
  'ઑ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short o /ɔ/ (English loans)
  'ઓ': { v:'viseme_B', w:0.90, dur:0.10, type:'vowel' },  // o /o/
  'ઔ': { v:'viseme_B', w:0.95, dur:0.11, type:'vowel' },  // au /əu/

  // ── Vowel matras ────────────────────────────────────────────────
  'ા': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },  // aa matra
  'િ': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // i matra
  'ી': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },  // ii matra
  'ુ': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // u matra
  'ૂ': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },  // uu matra
  'ૃ': { v:'viseme_D', w:0.80, dur:0.09, type:'matra' },  // syllabic r matra
  'ૅ': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // short e matra (English loans)
  'ે': { v:'viseme_C', w:0.90, dur:0.10, type:'matra' },  // e matra
  'ૈ': { v:'viseme_C', w:0.95, dur:0.11, type:'matra' },  // ai matra
  'ૉ': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // short o matra (English loans)
  'ો': { v:'viseme_B', w:0.90, dur:0.10, type:'matra' },  // o matra
  'ૌ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },  // au matra

  // ── Diacritics ──────────────────────────────────────────────────
  '્': { v:'viseme_X', w:0.00, dur:0.00, type:'halant'    }, // virama — suppresses inherent vowel
  'ં': { v:'viseme_X', w:0.70, dur:0.07, type:'diacritic' }, // anusvara — nasal
  'ઃ': { v:'viseme_E', w:0.60, dur:0.06, type:'diacritic' }, // visarga — breathy h
  'ઁ': { v:'viseme_D', w:0.50, dur:0.06, type:'diacritic' }, // chandrabindu — nasalises vowel

  // ── Consonants: Velars ──────────────────────────────────────────
  'ક': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // k
  'ખ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // kh (aspirated)
  'ગ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // g
  'ઘ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // gh (aspirated)
  'ઙ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // ṅ (velar nasal)

  // ── Consonants: Palatals ────────────────────────────────────────
  'ચ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // ch
  'છ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // chh (aspirated)
  'જ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // j
  'ઝ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // jh (aspirated)
  'ઞ': { v:'viseme_H', w:0.60, dur:0.07, type:'consonant' }, // ñ (palatal nasal)

  // ── Consonants: Retroflexes ─────────────────────────────────────
  'ટ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṭ
  'ઠ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ṭh (aspirated)
  'ડ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ḍ
  'ઢ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ḍh (aspirated)
  'ણ': { v:'viseme_H', w:0.70, dur:0.07, type:'consonant' }, // ṇ (retroflex nasal)

  // ── Consonants: Dentals ─────────────────────────────────────────
  'ત': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // t
  'થ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // th (aspirated)
  'દ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // d
  'ધ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // dh (aspirated)
  'ન': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // n

  // ── Consonants: Bilabials ───────────────────────────────────────
  'પ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // p
  'ફ': { v:'viseme_G', w:0.85, dur:0.09, type:'consonant' }, // ph/f
  'બ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // b
  'ભ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' }, // bh (aspirated)
  'મ': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // m

  // ── Consonants: Approximants ────────────────────────────────────
  'ય': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // y
  'ર': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // r (flap)
  'લ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // l
  'વ': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' }, // v/w (labiodental/labiovelar)
  'ળ': { v:'viseme_D', w:0.80, dur:0.09, type:'consonant' }, // ḷ retroflex lateral approximant

  // ── Consonants: Sibilants ───────────────────────────────────────
  'શ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ś (palatal)
  'ષ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṣ (retroflex)
  'સ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // s (dental)

  // ── Consonants: Glottal ─────────────────────────────────────────
  'હ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // h

  // ── Nukta consonants (Persian / English loans) ──────────────────
  'ક઼': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // q (uvular)
  'ખ઼': { v:'viseme_E', w:0.75, dur:0.08, type:'consonant' }, // x (velar fricative)
  'ગ઼': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // ġ (voiced velar fricative)
  'જ઼': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // z
  'ફ઼': { v:'viseme_G', w:0.80, dur:0.08, type:'consonant' }, // f (labiodental fricative)
};

const INHERENT_SCHWA = { v:'viseme_D', w:0.65, dur:0.07 };

// ─── SCHWA DELETION (hi.js CC-environment rules) ─────────────────
function markSchwaDeletion(tokens) {
  const n = tokens.length;
  for (let i = 0; i < n; i++) {
    const tok  = tokens[i];
    if (tok.type !== 'consonant') continue;
    const next = tokens[i + 1];
    if (next && next.type === 'halant')    { tok.deleteSchwa = true; continue; }
    if (next && next.type === 'diacritic') { tok.deleteSchwa = true; continue; }
    if (next && next.type === 'matra')     { tok.deleteSchwa = true; continue; }
    if (!next || next.type === 'space' || next.type === 'punct') {
      tok.deleteSchwa = true; continue;
    }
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
    if (tok.type === 'consonant') {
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