/**
 * ta.js — Tamil phoneme → viseme mapper
 * Full inventory: 12 vowels, 11 matras, 23 consonants (18 native + 5 grantha)
 * Special rules:
 *   - NO schwa deletion (pulli ் handles it explicitly)
 *   - Inherent vowel inserted after every consonant without pulli
 *   - Allophony: average weight used (k/g/h → viseme_E @ 0.65 avg)
 *   - Geminate detection: க்க → 1.6x hold duration
 *   - ழ unique retroflex approximant
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  // Tamil strictly distinguishes short (குறில்) and long (நெடில்)
  'அ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // short a
  'ஆ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },  // long aa
  'இ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short i
  'ஈ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ii
  'உ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short u
  'ஊ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },  // long uu
  'எ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short e (more open than Hindi ए)
  'ஏ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ee
  'ஐ': { v:'viseme_C', w:0.95, dur:0.11, type:'vowel' },  // diphthong ai
  'ஒ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short o (more central than long)
  'ஓ': { v:'viseme_B', w:1.00, dur:0.12, type:'vowel' },  // long oo (rounded)
  'ஔ': { v:'viseme_B', w:0.95, dur:0.11, type:'vowel' },  // diphthong au

  // ── Vowel matras (dependent) ────────────────────────────────────
  'ா': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },  // aa
  'ி': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // i
  'ீ': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },  // ii
  'ு': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // u
  'ூ': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },  // uu
  'ெ': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // short e matra
  'ே': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },  // long ee matra
  'ை': { v:'viseme_C', w:0.95, dur:0.11, type:'matra' },  // ai matra
  'ொ': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // short o matra
  'ோ': { v:'viseme_B', w:1.00, dur:0.12, type:'matra' },  // long oo matra
  'ௌ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },  // au matra

  // ── Diacritics ──────────────────────────────────────────────────
  '்': { v:'viseme_X', w:0.00, dur:0.00, type:'pulli'    }, // pulli — NO inherent vowel
  'ஂ': { v:'viseme_X', w:0.50, dur:0.05, type:'diacritic' }, // aytham — glottal
  'ஃ': { v:'viseme_E', w:0.40, dur:0.05, type:'diacritic' }, // visarga-like aspirate

  // ── Consonants: Vallinam (hard stops) ───────────────────────────
  // Allophony: weights are now computed dynamically in applyAllophony()
  // based on token position. Base entries use word-initial (strong) weights.
  //   க: initial k(0.70) / post-nasal g(0.60) / intervocalic h(0.45)
  //   ச: initial ch(0.70) / intervocalic s(0.55)
  //   ட: initial ṭ(0.75) / intervocalic ḍ(0.60)
  //   த: initial t(0.70) / intervocalic d(0.50)
  //   ப: initial p(0.90) / intervocalic b(0.70)
  'க': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant', allophone:true },
  'ச': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant', allophone:true },
  'ட': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant', allophone:true },
  'த': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant', allophone:true },
  'ப': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant', allophone:true },
  'ற': { v:'viseme_D', w:0.75, dur:0.08, type:'consonant' }, // alveolar trill (strong r)

  // ── Consonants: Mellinam (soft/nasals) ──────────────────────────
  'ங': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // velar nasal
  'ஞ': { v:'viseme_H', w:0.60, dur:0.07, type:'consonant' }, // palatal nasal
  'ண': { v:'viseme_H', w:0.70, dur:0.07, type:'consonant' }, // retroflex nasal
  'ந': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // dental nasal (word-initial)
  'ம': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // bilabial nasal
  'ன': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // alveolar nasal (word-final)

  // ── Consonants: Idaiyinam (approximants/medium) ─────────────────
  'ய': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // palatal approximant
  'ர': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // alveolar flap
  'ல': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // dental lateral
  'வ': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' }, // labiodental
  'ழ': { v:'viseme_D', w:0.80, dur:0.09, type:'consonant' }, // retroflex approximant (unique Tamil)
  'ள': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // retroflex lateral

  // ── Consonants: Grantha (borrowed sounds) ───────────────────────
  'ஜ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // j
  'ஷ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // retroflex sh
  'ஸ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // s
  'ஹ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // h
  'ஶ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // palatal sh
};

// Tamil inherent vowel — அ (short a) emitted after every
// consonant that is NOT followed by pulli or a matra
const INHERENT_VOWEL = { v:'viseme_D', w:0.70, dur:0.07 };

// Geminate duration multiplier
const GEMINATE_SCALE = 1.6;

// ─── POSITIONAL ALLOPHONY ────────────────────────────────────────
/**
 * Tamil vallinam stops have 3 positional realisations:
 *   - Word-initial / post-pause:   strong (stop)
 *   - Post-nasal (ங/ஞ/ண/ந/ம/ன):  voiced stop (g/j/ḍ/d/b)
 *   - Intervocalic (V_V):          fricative / approximant (h/s/ḍ/ð/β)
 * We update the weight on each allophonic token accordingly.
 */
const ALLOPHONY = {
  'க': { initial:0.70, postNasal:0.60, intervocalic:0.45 },
  'ச': { initial:0.70, postNasal:0.62, intervocalic:0.55 },
  'ட': { initial:0.75, postNasal:0.65, intervocalic:0.60 },
  'த': { initial:0.70, postNasal:0.58, intervocalic:0.50 },
  'ப': { initial:0.90, postNasal:0.75, intervocalic:0.70 },
};
const NASAL_TYPES = new Set(['consonant']); // checked by char below
const TAMIL_NASALS = new Set(['ங','ஞ','ண','ந','ம','ன']);
const VOWEL_TYPES  = new Set(['vowel','matra']);

function applyAllophony(tokens) {
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok.allophone) continue;
    const prev = tokens[i - 1];
    const prev2 = tokens[i - 2];
    const ao = ALLOPHONY[tok.char];
    if (!ao) continue;

    // Post-nasal: immediately preceded by a nasal consonant
    // (prev may be inherent vowel placeholder — check prev and prev2)
    const prevIsNasal = prev && prev.type === 'consonant' && TAMIL_NASALS.has(prev.char);
    const prev2IsNasal = prev2 && prev2.type === 'consonant' && TAMIL_NASALS.has(prev2.char);

    // Intervocalic: preceded AND followed by a vowel context.
    // A following consonant counts as vowel context because it will
    // emit an inherent vowel (unless suppressed by pulli/matra).
    const prevIsVowel = prev && (VOWEL_TYPES.has(prev.type));
    const next = tokens[i + 1];
    const nextWillHaveVowel = next && (
      VOWEL_TYPES.has(next.type) ||
      (next.type === 'consonant') // inherent vowel will be emitted
    );

    if (prevIsNasal || prev2IsNasal) {
      tok.w = ao.postNasal;
    } else if (prevIsVowel && nextWillHaveVowel) {
      tok.w = ao.intervocalic;
    } else {
      tok.w = ao.initial;
    }
  }
  return tokens;
}


/**
 * A geminate in Tamil is: C + pulli + same-C
 * e.g. க்க, ட்ட, ப்ப
 * We detect this in the token stream and mark the second consonant
 * with a duration multiplier.
 */
function markGeminates(tokens) {
  for (let i = 0; i < tokens.length - 2; i++) {
    const c1   = tokens[i];
    const pul  = tokens[i + 1];
    const c2   = tokens[i + 2];
    if (
      c1.type === 'consonant' &&
      pul.type === 'pulli' &&
      c2.type === 'consonant' &&
      c1.char === c2.char
    ) {
      c2.geminate = true;
    }
  }
  return tokens;
}

// ─── TOKENISER ────────────────────────────────────────────────────
function tokenise(text) {
  const tokens = [];
  for (const ch of text) {
    if (CHAR_MAP[ch]) {
      tokens.push({ char: ch, ...CHAR_MAP[ch], geminate: false });
    } else if (/[\s]/.test(ch)) {
      tokens.push({ char: ch, type: 'space', v: 'viseme_X', w: 0, dur: 0.06 });
    } else if (/[,.!?;:।]/.test(ch)) {
      tokens.push({ char: ch, type: 'punct', v: 'viseme_X', w: 0, dur: 0.12 });
    }
  }
  return tokens;
}

// ─── KEYFRAME GENERATOR ───────────────────────────────────────────
export function textToKeyframes(text, totalDuration = null) {
  const tokens = applyAllophony(markGeminates(tokenise(text)));
  const n = tokens.length;

  const kfs = [];
  let t = 0.0;

  kfs.push({ t: 0, v: 'viseme_X', w: 1.0 });
  t = 0.04;

  for (let i = 0; i < n; i++) {
    const tok  = tokens[i];
    const next = tokens[i + 1];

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

    if (tok.type === 'pulli') {
      // Pulli suppresses inherent vowel — no frame, but mark previous
      // consonant's inherent vowel as suppressed (handled below)
      continue;
    }

    if (tok.type === 'diacritic') {
      kfs.push({ t, v: tok.v, w: tok.w });
      t += tok.dur;
      continue;
    }

    if (tok.type === 'vowel' || tok.type === 'matra') {
      kfs.push({ t, v: tok.v, w: tok.w });
      t += tok.dur;
      continue;
    }

    if (tok.type === 'consonant') {
      // Scale duration if geminate
      const dur = tok.geminate ? tok.dur * GEMINATE_SCALE : tok.dur;

      kfs.push({ t, v: tok.v, w: tok.w });
      t += dur;

      // Inherent vowel rule:
      // Emit அ (viseme_D) UNLESS next token is pulli or matra
      const suppressInherent = next && (next.type === 'pulli' || next.type === 'matra');
      if (!suppressInherent) {
        // Also suppress if this is word-final (next is space, punct, or end)
        const wordFinal = !next || next.type === 'space' || next.type === 'punct';
        if (!wordFinal) {
          kfs.push({ t, v: INHERENT_VOWEL.v, w: INHERENT_VOWEL.w });
          t += INHERENT_VOWEL.dur;
        }
        // Word-final consonant: short close
        else {
          kfs.push({ t, v: 'viseme_X', w: 0.5 });
          t += 0.04;
        }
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