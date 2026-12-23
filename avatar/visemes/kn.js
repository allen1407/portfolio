/**
 * kn.js — Kannada phoneme → viseme mapper
 * Script: U+0C80–0CFF
 * 14 vowels + 13 matras + 36 consonants + diacritics
 * Rules (same family as Telugu / Tamil):
 *   - NO schwa deletion — virama ್ explicit
 *   - Inherent vowel (ಅ) after every consonant without virama/matra
 *   - Geminate detection: C + ್ + same-C → 1.6x duration
 *   - No systematic allophony (consonants stable across positions)
 *   - Full aspirate series (like Telugu, unlike Tamil)
 *   - ಳ retroflex lateral approximant (shared with Telugu ళ)
 *   - ಱ archaic trill (rare, literary Kannada)
 *   - Anunaasika ಁ and anusvara ಂ both nasalise preceding vowel
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  'ಅ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // short a
  'ಆ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },  // long aa
  'ಇ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short i
  'ಈ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ii
  'ಉ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short u
  'ಊ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },  // long uu
  'ಋ': { v:'viseme_D', w:0.80, dur:0.09, type:'vowel' },  // syllabic r
  'ೠ': { v:'viseme_D', w:1.00, dur:0.12, type:'vowel' },  // long syllabic r
  'ಌ': { v:'viseme_H', w:0.75, dur:0.09, type:'vowel' },  // syllabic l (rare)
  'ಎ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short e
  'ಏ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ee
  'ಐ': { v:'viseme_C', w:0.95, dur:0.11, type:'vowel' },  // ai
  'ಒ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short o
  'ಓ': { v:'viseme_B', w:1.00, dur:0.12, type:'vowel' },  // long oo
  'ಔ': { v:'viseme_B', w:0.95, dur:0.11, type:'vowel' },  // au

  // ── Vowel matras ────────────────────────────────────────────────
  'ಾ': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },  // aa matra
  'ಿ': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // i matra
  'ೀ': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },  // ii matra
  'ು': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // u matra
  'ೂ': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },  // uu matra
  'ೃ': { v:'viseme_D', w:0.80, dur:0.09, type:'matra' },  // syllabic r matra
  'ೄ': { v:'viseme_D', w:1.00, dur:0.12, type:'matra' },  // long syllabic r matra
  'ೆ': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // e matra
  'ೇ': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },  // ee matra
  'ೈ': { v:'viseme_C', w:0.95, dur:0.11, type:'matra' },  // ai matra
  'ೊ': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // o matra
  'ೋ': { v:'viseme_B', w:1.00, dur:0.12, type:'matra' },  // oo matra
  'ೌ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },  // au matra

  // ── Diacritics ──────────────────────────────────────────────────
  '್': { v:'viseme_X', w:0.00, dur:0.00, type:'pulli'     }, // virama (halant)
  'ಂ': { v:'viseme_X', w:0.70, dur:0.07, type:'diacritic'  }, // anusvara — nasal close
  'ಃ': { v:'viseme_E', w:0.60, dur:0.06, type:'diacritic'  }, // visarga — breathy h
  'ಁ': { v:'viseme_D', w:0.50, dur:0.06, type:'diacritic'  }, // chandrabindu — nasal open

  // ── Consonants: Velars ──────────────────────────────────────────
  'ಕ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // k
  'ಖ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // kh (aspirated)
  'ಗ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // g
  'ಘ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // gh (aspirated)
  'ಙ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // ṅ (velar nasal)

  // ── Consonants: Palatals ────────────────────────────────────────
  'ಚ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // ch
  'ಛ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // chh (aspirated)
  'ಜ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // j
  'ಝ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // jh (aspirated)
  'ಞ': { v:'viseme_H', w:0.60, dur:0.07, type:'consonant' }, // ñ (palatal nasal)

  // ── Consonants: Retroflexes ─────────────────────────────────────
  'ಟ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṭ
  'ಠ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ṭh (aspirated)
  'ಡ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ḍ
  'ಢ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ḍh (aspirated)
  'ಣ': { v:'viseme_H', w:0.70, dur:0.07, type:'consonant' }, // ṇ (retroflex nasal)

  // ── Consonants: Dentals ─────────────────────────────────────────
  'ತ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // t
  'ಥ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // th (aspirated)
  'ದ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // d
  'ಧ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // dh (aspirated)
  'ನ': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // n (dental)

  // ── Consonants: Bilabials ───────────────────────────────────────
  'ಪ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // p
  'ಫ': { v:'viseme_G', w:0.85, dur:0.09, type:'consonant' }, // ph/f
  'ಬ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // b
  'ಭ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' }, // bh (aspirated)
  'ಮ': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // m

  // ── Consonants: Approximants ────────────────────────────────────
  'ಯ': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // y
  'ರ': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // r (flap)
  'ಲ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // l (dental)
  'ವ': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' }, // v (labiodental)
  'ಳ': { v:'viseme_D', w:0.80, dur:0.09, type:'consonant' }, // ḷ (retroflex lateral approx — shared with Telugu)
  'ಱ': { v:'viseme_D', w:0.70, dur:0.08, type:'consonant' }, // ṟ (archaic trill, literary Kannada)

  // ── Consonants: Sibilants (3) ───────────────────────────────────
  'ಶ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ś (palatal sibilant)
  'ಷ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṣ (retroflex sibilant)
  'ಸ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // s (dental sibilant)

  // ── Consonants: Glottal / Other ─────────────────────────────────
  'ಹ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // h

  // ── Kannada-specific / extended ────────────────────────────────
  'ೞ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ḻ (archaic retroflex lateral — rare)
};

const INHERENT_VOWEL  = { v:'viseme_D', w:0.70, dur:0.07 };
const GEMINATE_SCALE  = 1.6;

// ─── GEMINATE DETECTOR ───────────────────────────────────────────
function markGeminates(tokens) {
  for (let i = 0; i < tokens.length - 2; i++) {
    if (tokens[i].type === 'consonant' &&
        tokens[i+1].type === 'pulli' &&
        tokens[i+2].type === 'consonant' &&
        tokens[i].char === tokens[i+2].char) {
      tokens[i+2].geminate = true;
    }
  }
  return tokens;
}

// ─── TOKENISER ────────────────────────────────────────────────────
function tokenise(text) {
  return [...text].flatMap(ch => {
    if (CHAR_MAP[ch]) return [{ char: ch, ...CHAR_MAP[ch], geminate: false }];
    if (/\s/.test(ch)) return [{ char: ch, type:'space', v:'viseme_X', w:0, dur:0.06 }];
    if (/[,.!?;:]/.test(ch)) return [{ char: ch, type:'punct', v:'viseme_X', w:0, dur:0.12 }];
    return [];
  });
}

// ─── KEYFRAME GENERATOR ───────────────────────────────────────────
export function textToKeyframes(text, totalDuration = null) {
  const tokens = markGeminates(tokenise(text));
  const kfs = [];
  let t = 0.04;
  kfs.push({ t:0, v:'viseme_X', w:1.0 });

  for (let i = 0; i < tokens.length; i++) {
    const tok  = tokens[i];
    const next = tokens[i+1];

    if (tok.type === 'space')     { kfs.push({ t, v:'viseme_X', w:0.8 }); t += 0.08; continue; }
    if (tok.type === 'punct')     { kfs.push({ t, v:'viseme_X', w:1.0 }); t += tok.dur; continue; }
    if (tok.type === 'pulli')     continue;
    if (tok.type === 'diacritic') { kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue; }
    if (tok.type === 'vowel' || tok.type === 'matra') {
      kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue;
    }

    if (tok.type === 'consonant') {
      const dur = tok.geminate ? tok.dur * GEMINATE_SCALE : tok.dur;
      kfs.push({ t, v:tok.v, w:tok.w });
      t += dur;
      const suppress  = next && (next.type === 'pulli' || next.type === 'matra');
      const wordFinal = !next || next.type === 'space' || next.type === 'punct';
      if (!suppress) {
        if (!wordFinal) { kfs.push({ t, v:INHERENT_VOWEL.v, w:INHERENT_VOWEL.w }); t += INHERENT_VOWEL.dur; }
        else            { kfs.push({ t, v:'viseme_X', w:0.5 }); t += 0.04; }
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