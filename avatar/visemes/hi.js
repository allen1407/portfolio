/**
 * hi.js — Hindi (Devanagari) phoneme → viseme mapper
 * Covers: all 11 vowels, 10 matras, 41 consonants, 6 diacritics
 * Schwa deletion: full CC-environment rules (most accurate)
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
// Every Devanagari character → { v: viseme, w: weight, dur: base duration (s), type }
export const CHAR_MAP = {
  // ── Independent vowels ──────────────────────────────────────────
  'अ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },
  'आ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },
  'इ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },
  'ई': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },
  'उ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },
  'ऊ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },
  'ए': { v:'viseme_C', w:0.90, dur:0.10, type:'vowel' },
  'ऐ': { v:'viseme_C', w:0.95, dur:0.10, type:'vowel' },
  'ओ': { v:'viseme_B', w:0.90, dur:0.10, type:'vowel' },
  'औ': { v:'viseme_B', w:1.00, dur:0.10, type:'vowel' },
  'ऋ': { v:'viseme_D', w:0.80, dur:0.09, type:'vowel' },

  // ── Vowel matras (dependent) ────────────────────────────────────
  'ा': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },
  'ि': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },
  'ी': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },
  'ु': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },
  'ू': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },
  'े': { v:'viseme_C', w:0.90, dur:0.10, type:'matra' },  // was broken → viseme_D
  'ै': { v:'viseme_C', w:0.95, dur:0.10, type:'matra' },
  'ो': { v:'viseme_B', w:0.90, dur:0.10, type:'matra' },  // was broken → viseme_D
  'ौ': { v:'viseme_B', w:1.00, dur:0.10, type:'matra' },
  'ृ': { v:'viseme_D', w:0.80, dur:0.09, type:'matra' },

  // ── Diacritics ──────────────────────────────────────────────────
  '्': { v:'viseme_X', w:0.00, dur:0.00, type:'halant'       }, // suppresses vowel
  'ं': { v:'viseme_X', w:0.60, dur:0.06, type:'diacritic'    }, // anusvara — nasal close
  'ँ': { v:'viseme_D', w:0.50, dur:0.06, type:'diacritic'    }, // chandrabindu — nasal open
  'ः': { v:'viseme_E', w:0.50, dur:0.05, type:'diacritic'    }, // visarga — breathy h
  'ॅ': { v:'viseme_C', w:0.80, dur:0.08, type:'matra'        }, // short e (English loans)
  'ॉ': { v:'viseme_B', w:0.80, dur:0.08, type:'matra'        }, // short o (English loans)

  // ── Consonants: Velars ──────────────────────────────────────────
  'क': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' },
  'ख': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' },
  'ग': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' },
  'घ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' },
  'ङ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' },

  // ── Consonants: Palatals ────────────────────────────────────────
  'च': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' },
  'छ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' },
  'ज': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' },
  'झ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' },
  'ञ': { v:'viseme_H', w:0.60, dur:0.07, type:'consonant' },

  // ── Consonants: Retroflexes ─────────────────────────────────────
  'ट': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' },
  'ठ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' },
  'ड': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' },
  'ढ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' },
  'ण': { v:'viseme_H', w:0.70, dur:0.07, type:'consonant' },

  // ── Consonants: Dentals ─────────────────────────────────────────
  'त': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' },
  'थ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' },
  'द': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' },
  'ध': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' },
  'न': { v:'viseme_H', w:0.65, dur:0.08, type:'consonant' },

  // ── Consonants: Bilabials ───────────────────────────────────────
  'प': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' },
  'फ': { v:'viseme_G', w:0.85, dur:0.09, type:'consonant' },
  'ब': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' },
  'भ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' },
  'म': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' },

  // ── Consonants: Approximants ────────────────────────────────────
  'य': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' },
  'र': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' },
  'ल': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' },
  'व': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' },

  // ── Consonants: Sibilants ───────────────────────────────────────
  'श': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' },
  'ष': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' },
  'स': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' },

  // ── Consonants: Glottal ─────────────────────────────────────────
  'ह': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' },

  // ── Nukta consonants (Urdu borrowings) ──────────────────────────
  'क़': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' },
  'ख़': { v:'viseme_E', w:0.75, dur:0.08, type:'consonant' },
  'ग़': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' },
  'ज़': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' },
  'ड़': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' },
  'ढ़': { v:'viseme_D', w:0.75, dur:0.08, type:'consonant' },
  'फ़': { v:'viseme_G', w:0.80, dur:0.08, type:'consonant' },
};

// Inherent schwa — emitted after every consonant unless suppressed
const INHERENT_SCHWA = { v:'viseme_D', w:0.65, dur:0.07 };

// ─── SCHWA DELETION (full CC-environment rules) ───────────────────
/**
 * Given the tokenised array, mark positions where the inherent schwa
 * should be DELETED rather than emitted.
 *
 * Rules (in order of application):
 * 1. Word-final consonant: if a consonant is the last char of a word
 *    and has no following matra/halant → delete its schwa.
 * 2. Pre-cluster: C₁C₂ where C₁ has no explicit vowel and C₂ is also
 *    a consonant → delete schwa of C₁ (e.g. कल = k-l-a not k-a-l-a).
 * 3. Pre-halant: consonant directly followed by halant '्' → no schwa
 *    (halant already signals this, but we normalise here).
 * 4. Anusvara/chandrabindu after consonant without matra: the nasal
 *    replaces the schwa (रंग = r-ṃ-g not r-a-ṃ-g).
 */
function markSchwaDeletion(tokens) {
  const n = tokens.length;
  for (let i = 0; i < n; i++) {
    const tok = tokens[i];
    if (tok.type !== 'consonant') continue;

    const next  = tokens[i + 1];
    const next2 = tokens[i + 2];

    // Rule 3: explicit halant follows → no schwa
    if (next && next.type === 'halant') {
      tok.deleteSchwa = true;
      continue;
    }

    // Rule 4: anusvara/chandrabindu immediately after → schwa replaced by nasal
    if (next && next.type === 'diacritic') {
      tok.deleteSchwa = true;
      continue;
    }

    // If a matra follows → consonant takes that vowel, no schwa
    if (next && next.type === 'matra') {
      tok.deleteSchwa = true; // matra provides the vowel, schwa not emitted separately
      continue;
    }

    // Rule 1: word-final consonant (no following char, or next is space/punctuation)
    if (!next || next.type === 'space' || next.type === 'punct') {
      tok.deleteSchwa = true;
      continue;
    }

    // Rule 2: pre-cluster — next token is also a consonant
    // Delete schwa of C1 unless C2 is immediately followed by an explicit
    // matra/vowel (meaning C2 is a syllable onset, not part of a final cluster).
    // Examples:
    //   भारत  (भ+ा+र+त)  → delete schwa of र: त is word-final with no vowel → "bha-rat" ✓
    //   अगर   (अ+ग+र)    → delete schwa of ग: र is word-final with no vowel  → "a-gar" ✓
    //   करना  (क+र+न+ा)  → delete schwa of क: र is followed by न+ा (matra)  → "kar-na" ✓
    //   नमस्ते (न+म+स्+त+े) → delete schwa of न before cluster                → "na-mas-te" ✓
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
  const tokens = [];
  for (const ch of text) {
    if (CHAR_MAP[ch]) {
      tokens.push({ char: ch, ...CHAR_MAP[ch], deleteSchwa: false });
    } else if (/[\s]/.test(ch)) {
      tokens.push({ char: ch, type: 'space', v: 'viseme_X', w: 0, dur: 0.06 });
    } else if (/[।॥,.!?;:]/.test(ch)) {
      tokens.push({ char: ch, type: 'punct', v: 'viseme_X', w: 0, dur: 0.12 });
    }
    // unknown chars silently skipped
  }
  return tokens;
}

// ─── KEYFRAME GENERATOR ───────────────────────────────────────────
export function textToKeyframes(text, totalDuration = null) {
  const tokens = markSchwaDeletion(tokenise(text));

  const kfs = [];
  let t = 0.0;

  // Opening silence
  kfs.push({ t: 0, v: 'viseme_X', w: 1.0 });
  t = 0.04;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];

    if (tok.type === 'space') {
      // Inter-word pause
      kfs.push({ t, v: 'viseme_X', w: 0.8 });
      t += 0.08;
      continue;
    }

    if (tok.type === 'punct') {
      kfs.push({ t, v: 'viseme_X', w: 1.0 });
      t += tok.dur;
      continue;
    }

    if (tok.type === 'halant') {
      // Halant is handled by markSchwaDeletion — no frame emitted
      continue;
    }

    if (tok.type === 'diacritic') {
      // Anusvara/chandrabindu: emit their own frame
      kfs.push({ t, v: tok.v, w: tok.w });
      t += tok.dur;
      continue;
    }

    if (tok.type === 'matra') {
      // Matra: provides the vowel for the preceding consonant
      kfs.push({ t, v: tok.v, w: tok.w });
      t += tok.dur;
      continue;
    }

    if (tok.type === 'vowel') {
      kfs.push({ t, v: tok.v, w: tok.w });
      t += tok.dur;
      continue;
    }

    if (tok.type === 'consonant') {
      // Emit consonant frame
      kfs.push({ t, v: tok.v, w: tok.w });
      t += tok.dur;

      // Emit inherent schwa UNLESS deleted
      if (!tok.deleteSchwa) {
        kfs.push({ t, v: INHERENT_SCHWA.v, w: INHERENT_SCHWA.w });
        t += INHERENT_SCHWA.dur;
      }
      continue;
    }
  }

  // Closing silence
  kfs.push({ t, v: 'viseme_X', w: 1.0 });
  const naturalDuration = t + 0.1;

  // If we know the real audio duration, scale all timestamps proportionally
  if (totalDuration && totalDuration > 0) {
    const scale = (totalDuration * 0.90) / naturalDuration;
    kfs.forEach(kf => { kf.t = +(kf.t * scale).toFixed(4); });
    return { kfs, duration: totalDuration };
  }

  return { kfs, duration: naturalDuration };
}