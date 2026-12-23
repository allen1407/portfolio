/**
 * ml.js — Malayalam phoneme → viseme mapper
 * Script: U+0D00–0D7F
 * 17 vowels + 15 matras + 37 consonants + chillu letters + diacritics
 * Rules (Dravidian family, but distinct from Telugu/Kannada):
 *   - NO schwa — chandrakkala ്  (virama) marks explicit vowel suppression
 *   - Inherent vowel (അ) after every consonant without chandrakkala/matra
 *   - Geminate detection: C + ് + same-C → 1.6x duration
 *   - CHILLU letters: pure consonants with no inherent vowel (ൻ ർ ൽ ൾ ൺ ൿ)
 *     → treated like consonant + implicit pulli; never emit inherent vowel
 *   - ഴ (zha): unique retroflex approximant — iconic Malayalam phoneme
 *   - റ (rra): distinct trill, separate from ര (r flap)
 *   - ൺ ൻ ൽ ൾ: chillu nasals and laterals — no following vowel
 *   - Geminate /ṭṭ/, /kk/, /pp/ etc. very common in Malayalam
 *   - No aspirate distinction in inherited Dravidian words (aspirates
 *     are borrowed from Sanskrit and treated identically for visemes)
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  'അ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // short a
  'ആ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },  // long aa
  'ഇ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short i
  'ഈ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ii
  'ഉ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short u
  'ഊ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },  // long uu
  'ഋ': { v:'viseme_D', w:0.80, dur:0.09, type:'vowel' },  // syllabic r (Sanskrit loan)
  'ൠ': { v:'viseme_D', w:1.00, dur:0.12, type:'vowel' },  // long syllabic r (rare)
  'ഌ': { v:'viseme_H', w:0.75, dur:0.09, type:'vowel' },  // syllabic l (rare Sanskrit)
  'എ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short e
  'ഏ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ee
  'ഐ': { v:'viseme_C', w:0.95, dur:0.11, type:'vowel' },  // ai
  'ഒ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short o
  'ഓ': { v:'viseme_B', w:1.00, dur:0.12, type:'vowel' },  // long oo
  'ഔ': { v:'viseme_B', w:0.95, dur:0.11, type:'vowel' },  // au

  // ── Vowel matras ────────────────────────────────────────────────
  'ാ': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },  // aa matra
  'ി': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // i matra
  'ീ': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },  // ii matra
  'ു': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // u matra
  'ൂ': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },  // uu matra
  'ൃ': { v:'viseme_D', w:0.80, dur:0.09, type:'matra' },  // syllabic r matra
  'െ': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // e matra
  'േ': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },  // ee matra
  'ൈ': { v:'viseme_C', w:0.95, dur:0.11, type:'matra' },  // ai matra
  'ൊ': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // o matra (split: ൊ = െ + ാ)
  'ോ': { v:'viseme_B', w:1.00, dur:0.12, type:'matra' },  // oo matra
  'ൌ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },  // au matra (old encoding)
  'ൗ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },  // au matra (new encoding)

  // ── Diacritics ──────────────────────────────────────────────────
  '്': { v:'viseme_X', w:0.00, dur:0.00, type:'pulli'     }, // chandrakkala (virama) — suppresses vowel
  'ം': { v:'viseme_X', w:0.70, dur:0.07, type:'diacritic'  }, // anusvara — nasal close
  'ഃ': { v:'viseme_E', w:0.60, dur:0.06, type:'diacritic'  }, // visarga — breathy h

  // ── Consonants: Velars ──────────────────────────────────────────
  'ക': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // k
  'ഖ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // kh (aspirated — Sanskrit loans)
  'ഗ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // g
  'ഘ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // gh (aspirated)
  'ങ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // ṅ (velar nasal)

  // ── Consonants: Palatals ────────────────────────────────────────
  'ച': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // ch
  'ഛ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // chh (aspirated)
  'ജ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // j
  'ഝ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // jh (aspirated)
  'ഞ': { v:'viseme_H', w:0.60, dur:0.07, type:'consonant' }, // ñ (palatal nasal)

  // ── Consonants: Retroflexes ─────────────────────────────────────
  'ട': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṭ
  'ഠ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ṭh (aspirated)
  'ഡ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ḍ
  'ഢ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ḍh (aspirated)
  'ണ': { v:'viseme_H', w:0.70, dur:0.07, type:'consonant' }, // ṇ (retroflex nasal)

  // ── Consonants: Dentals ─────────────────────────────────────────
  'ത': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // t
  'ഥ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // th (aspirated)
  'ദ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // d
  'ധ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // dh (aspirated)
  'ന': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // n (dental)

  // ── Consonants: Bilabials ───────────────────────────────────────
  'പ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // p
  'ഫ': { v:'viseme_G', w:0.85, dur:0.09, type:'consonant' }, // ph/f
  'ബ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // b
  'ഭ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' }, // bh (aspirated)
  'മ': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // m

  // ── Consonants: Approximants ────────────────────────────────────
  'യ': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // y
  'ര': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // r (flap)
  'ല': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // l (dental)
  'വ': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' }, // v (labiodental)
  'ശ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ś (palatal sibilant)
  'ഷ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṣ (retroflex sibilant)
  'സ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // s (dental sibilant)
  'ഹ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // h

  // ── Malayalam-unique consonants ─────────────────────────────────
  'ള': { v:'viseme_D', w:0.80, dur:0.09, type:'consonant' }, // ḷ (retroflex lateral)
  'ഴ': { v:'viseme_D', w:0.85, dur:0.09, type:'consonant' }, // zha — UNIQUE to Malayalam/Tamil: retroflex approximant (no Sanskrit equivalent)
  'റ': { v:'viseme_D', w:0.75, dur:0.08, type:'consonant' }, // rra — distinct trill (vs ര flap); intervocalic → dental stop /d̪/

  // ── Chillu letters (pure consonants — inherent vowel NEVER emitted) ──
  // Chillus are standalone pure-consonant forms; mark as 'chillu' type
  'ൻ': { v:'viseme_H', w:0.65, dur:0.07, type:'chillu'    }, // chillu n
  'ർ': { v:'viseme_D', w:0.70, dur:0.07, type:'chillu'    }, // chillu r (trill — final position)
  'ൽ': { v:'viseme_H', w:0.70, dur:0.07, type:'chillu'    }, // chillu l
  'ൾ': { v:'viseme_D', w:0.75, dur:0.07, type:'chillu'    }, // chillu ḷ (retroflex lateral)
  'ൺ': { v:'viseme_H', w:0.65, dur:0.07, type:'chillu'    }, // chillu ṇ (retroflex nasal)
  'ൿ': { v:'viseme_E', w:0.65, dur:0.07, type:'chillu'    }, // chillu k (rare)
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

    if (tok.type === 'space')  { kfs.push({ t, v:'viseme_X', w:0.8 }); t += 0.08; continue; }
    if (tok.type === 'punct')  { kfs.push({ t, v:'viseme_X', w:1.0 }); t += tok.dur; continue; }
    if (tok.type === 'pulli')  continue;
    if (tok.type === 'diacritic') { kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue; }
    if (tok.type === 'vowel' || tok.type === 'matra') {
      kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue;
    }

    // Chillu: pure consonant, never emit inherent vowel
    if (tok.type === 'chillu') {
      kfs.push({ t, v:tok.v, w:tok.w });
      t += tok.dur;
      kfs.push({ t, v:'viseme_X', w:0.5 });
      t += 0.03;
      continue;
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