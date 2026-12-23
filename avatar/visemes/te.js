/**
 * te.js — Telugu phoneme → viseme mapper
 * Script: U+0C00–0C7F
 * 12 vowels + 11 matras + 36 consonants + diacritics
 * Rules (same family as Tamil):
 *   - NO schwa deletion — pulli ్ explicit
 *   - Inherent vowel (అ) after every consonant without pulli/matra
 *   - Geminate detection: C + ్ + same-C → 1.6x duration
 *   - No allophony (unlike Tamil — consonants stable across positions)
 *   - Full aspirate series (unlike Tamil)
 *   - ళ unique retroflex lateral approximant
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  'అ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // short a
  'ఆ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },  // long aa
  'ఇ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short i
  'ఈ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ii
  'ఉ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short u
  'ఊ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },  // long uu
  'ఎ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short e
  'ఏ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ee
  'ఐ': { v:'viseme_C', w:0.95, dur:0.11, type:'vowel' },  // ai
  'ఒ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short o
  'ఓ': { v:'viseme_B', w:1.00, dur:0.12, type:'vowel' },  // long oo
  'ఔ': { v:'viseme_B', w:0.95, dur:0.11, type:'vowel' },  // au
  'ఋ': { v:'viseme_D', w:0.80, dur:0.09, type:'vowel' },  // syllabic r

  // ── Vowel matras ────────────────────────────────────────────────
  'ా': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },
  'ి': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },
  'ీ': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },
  'ు': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },
  'ూ': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },
  'ె': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },
  'ే': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },
  'ై': { v:'viseme_C', w:0.95, dur:0.11, type:'matra' },
  'ొ': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },
  'ో': { v:'viseme_B', w:1.00, dur:0.12, type:'matra' },
  'ౌ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },
  'ృ': { v:'viseme_D', w:0.80, dur:0.09, type:'matra' },  // syllabic r matra

  // ── Diacritics ──────────────────────────────────────────────────
  '్': { v:'viseme_X', w:0.00, dur:0.00, type:'pulli'    }, // pulli/virama
  'ం': { v:'viseme_X', w:0.70, dur:0.07, type:'diacritic' }, // sunna (anusvara) — nasal close
  'ః': { v:'viseme_E', w:0.60, dur:0.06, type:'diacritic' }, // visarga — breathy h
  'ఁ': { v:'viseme_D', w:0.50, dur:0.06, type:'diacritic' }, // chandrabindu — nasal open

  // ── Consonants: Velars ──────────────────────────────────────────
  'క': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // k
  'ఖ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // kh (aspirated)
  'గ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // g
  'ఘ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // gh (aspirated)
  'ఙ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // ṅ (nasal velar)

  // ── Consonants: Palatals ────────────────────────────────────────
  'చ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // ch
  'ఛ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // chh (aspirated)
  'జ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // j
  'ఝ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // jh (aspirated)
  'ఞ': { v:'viseme_H', w:0.60, dur:0.07, type:'consonant' }, // ñ (palatal nasal)

  // ── Consonants: Retroflexes ─────────────────────────────────────
  'ట': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṭ
  'ఠ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ṭh (aspirated)
  'డ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ḍ
  'ఢ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ḍh (aspirated)
  'ణ': { v:'viseme_H', w:0.70, dur:0.07, type:'consonant' }, // ṇ (retroflex nasal)

  // ── Consonants: Dentals ─────────────────────────────────────────
  'త': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // t
  'థ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // th (aspirated)
  'ద': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // d
  'ధ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // dh (aspirated)
  'న': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // n (dental)

  // ── Consonants: Bilabials ───────────────────────────────────────
  'ప': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // p
  'ఫ': { v:'viseme_G', w:0.85, dur:0.09, type:'consonant' }, // ph/f
  'బ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // b
  'భ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' }, // bh (aspirated)
  'మ': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // m

  // ── Consonants: Approximants ────────────────────────────────────
  'య': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // y
  'ర': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // r (flap)
  'ల': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // l (dental)
  'వ': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' }, // v (labiodental)
  'ళ': { v:'viseme_D', w:0.80, dur:0.09, type:'consonant' }, // ḷ (retroflex lat. approx — unique Telugu)

  // ── Consonants: Sibilants (3) ───────────────────────────────────
  'శ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ś (palatal)
  'ష': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṣ (retroflex)
  'స': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // s (dental)

  // ── Consonants: Others ──────────────────────────────────────────
  'హ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // h
  'ఱ': { v:'viseme_D', w:0.70, dur:0.08, type:'consonant' }, // ṟ (archaic strong r)
  'ఴ': { v:'viseme_D', w:0.75, dur:0.09, type:'consonant' }, // ẓ (archaic retroflex approx)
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

    if (tok.type === 'space') { kfs.push({ t, v:'viseme_X', w:0.8 }); t += 0.08; continue; }
    if (tok.type === 'punct') { kfs.push({ t, v:'viseme_X', w:1.0 }); t += tok.dur; continue; }
    if (tok.type === 'pulli') continue;
    if (tok.type === 'diacritic') { kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue; }
    if (tok.type === 'vowel' || tok.type === 'matra') { kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue; }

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