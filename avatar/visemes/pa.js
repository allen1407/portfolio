/**
 * pa.js — Punjabi (Gurmukhi) phoneme → viseme mapper
 * Script: U+0A00–0A7F
 * 10 vowels + 9 matras + 41 consonants + diacritics
 * Rules (Western Indo-Aryan — hi.js schwa deletion architecture):
 *   - Schwa deletion: CC-environment rules (same as hi.js)
 *   - Virama / addak ੍ suppresses inherent vowel
 *   - Inherent vowel is /ə/ (schwa)
 *   - TONAL LANGUAGE — 3 tones (level, falling, rising):
 *       · Tone is phonemic but produced by laryngeal features, NOT
 *         by mouth shape — visemes unchanged, tones are prosodic metadata
 *       · Historically aspirated voiced consonants (ਘ ਝ ਢ ਧ ਭ) became
 *         tone markers — they now surface as unaspirated + falling tone
 *       · ਹ + voiced = rising tone historically
 *       · For lip-sync purposes: aspirated series maps same viseme as
 *         unaspirated (articulatory position identical, only airflow differs)
 *   - ੜ retroflex flap (distinct character — not nukta like Bengali ড়)
 *   - Nukta forms: ਲ਼ ਸ਼ ਖ਼ ਗ਼ ਜ਼ ਫ਼ ਜ਼ for Persian/English loans
 *   - Bindi ਂ (anusvara) and tippi ੰ both nasalise (tippi = bindi in closed syllable)
 *   - Visarga ਃ rare in modern Punjabi (Sanskrit loans only)
 *   - Addak ੱ: gemination marker — doubles following consonant → 1.6x duration
 *   - No ṭha ਠ in native Punjabi words (only in Sanskrit loans)
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  // Note: Gurmukhi vowels are always written with a carrier (ਅ ਇ ਉ ਏ ਓ)
  // or attached as matras; standalone vowel letters are limited.
  'ਅ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // a /ə/
  'ਆ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },  // aa /aː/
  'ਇ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // i
  'ਈ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // ii
  'ਉ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // u
  'ਊ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },  // uu
  'ਏ': { v:'viseme_C', w:0.90, dur:0.10, type:'vowel' },  // e /eː/
  'ਐ': { v:'viseme_C', w:0.95, dur:0.11, type:'vowel' },  // ai /æː/
  'ਓ': { v:'viseme_B', w:0.90, dur:0.10, type:'vowel' },  // o /oː/
  'ਔ': { v:'viseme_B', w:0.95, dur:0.11, type:'vowel' },  // au /ɔː/

  // ── Vowel matras ────────────────────────────────────────────────
  'ਾ': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },  // aa matra
  'ਿ': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // i matra
  'ੀ': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },  // ii matra
  'ੁ': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // u matra
  'ੂ': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },  // uu matra
  'ੇ': { v:'viseme_C', w:0.90, dur:0.10, type:'matra' },  // e matra
  'ੈ': { v:'viseme_C', w:0.95, dur:0.11, type:'matra' },  // ai matra
  'ੋ': { v:'viseme_B', w:0.90, dur:0.10, type:'matra' },  // o matra
  'ੌ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },  // au matra

  // ── Diacritics ──────────────────────────────────────────────────
  '੍': { v:'viseme_X', w:0.00, dur:0.00, type:'halant'    }, // virama (rare in Gurmukhi)
  'ਂ': { v:'viseme_X', w:0.70, dur:0.07, type:'diacritic' }, // bindi — nasal
  'ੰ': { v:'viseme_X', w:0.70, dur:0.07, type:'diacritic' }, // tippi — nasal (closed syllable variant of bindi)
  'ਃ': { v:'viseme_E', w:0.60, dur:0.06, type:'diacritic' }, // visarga (rare)
  'ੱ': { v:'viseme_X', w:0.00, dur:0.00, type:'addak'     }, // addak — marks gemination of following consonant

  // ── Consonants: Velars ──────────────────────────────────────────
  'ਕ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // k
  'ਖ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // kh → tone marker (falling); same viseme as k
  'ਗ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // g
  'ਘ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // gh → tone marker (falling); same viseme as g
  'ਙ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // ṅ (velar nasal)

  // ── Consonants: Palatals ────────────────────────────────────────
  'ਚ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // ch
  'ਛ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // chh → same viseme as ch
  'ਜ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // j
  'ਝ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // jh → tone marker (falling); same viseme as j
  'ਞ': { v:'viseme_H', w:0.60, dur:0.07, type:'consonant' }, // ñ

  // ── Consonants: Retroflexes ─────────────────────────────────────
  'ਟ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṭ
  'ਠ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṭh (Sanskrit loans)
  'ਡ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ḍ
  'ਢ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ḍh → tone marker (falling)
  'ਣ': { v:'viseme_H', w:0.70, dur:0.07, type:'consonant' }, // ṇ (retroflex nasal)

  // ── Consonants: Dentals ─────────────────────────────────────────
  'ਤ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // t
  'ਥ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // th
  'ਦ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // d
  'ਧ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // dh → tone marker (falling); same viseme as d
  'ਨ': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // n

  // ── Consonants: Bilabials ───────────────────────────────────────
  'ਪ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // p
  'ਫ': { v:'viseme_G', w:0.85, dur:0.09, type:'consonant' }, // ph/f
  'ਬ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // b
  'ਭ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' }, // bh → tone marker (falling); same viseme as b
  'ਮ': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // m

  // ── Consonants: Approximants ────────────────────────────────────
  'ਯ': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // y
  'ਰ': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // r (flap)
  'ਲ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // l
  'ਵ': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' }, // v/w

  // ── Consonants: Sibilants ───────────────────────────────────────
  'ਸ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // s
  'ਹ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // h (rising tone marker historically)

  // ── Gurmukhi-unique consonant ───────────────────────────────────
  'ੜ': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // ṛ — retroflex flap (unique Gurmukhi char,
                                                               // not nukta-based like Bengali ড়)

  // ── Nukta consonants (Persian / English loans) ──────────────────
  'ਸ਼': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // sh /ʃ/
  'ਖ਼': { v:'viseme_E', w:0.75, dur:0.08, type:'consonant' }, // x (velar fricative)
  'ਗ਼': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // ġ (voiced velar fricative)
  'ਜ਼': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // z
  'ਫ਼': { v:'viseme_G', w:0.80, dur:0.08, type:'consonant' }, // f (labiodental)
  'ਲ਼': { v:'viseme_D', w:0.75, dur:0.08, type:'consonant' }, // ḷ (retroflex lateral — loan phoneme)
};

const INHERENT_SCHWA  = { v:'viseme_D', w:0.65, dur:0.07 };
const GEMINATE_SCALE  = 1.6;

// ─── ADDAK (gemination) DETECTOR ────────────────────────────────
// Addak ੱ precedes the consonant it geminates (opposite of Telugu pulli pattern)
function markAddak(tokens) {
  for (let i = 0; i < tokens.length - 1; i++) {
    if (tokens[i].type === 'addak' && tokens[i+1].type === 'consonant') {
      tokens[i+1].geminate = true;
    }
  }
  return tokens;
}

// ─── SCHWA DELETION (hi.js CC-environment rules) ─────────────────
function markSchwaDeletion(tokens) {
  const n = tokens.length;
  for (let i = 0; i < n; i++) {
    const tok  = tokens[i];
    if (tok.type !== 'consonant') continue;
    const next = tokens[i + 1];
    if (next && next.type === 'halant')    { tok.deleteSchwa = true; continue; }
    if (next && next.type === 'addak')     { tok.deleteSchwa = true; continue; } // addak suppresses schwa of preceding C
    if (next && next.type === 'diacritic') { tok.deleteSchwa = true; continue; }
    if (next && next.type === 'matra')     { tok.deleteSchwa = true; continue; }
    if (!next || next.type === 'space' || next.type === 'punct') {
      tok.deleteSchwa = true; continue;
    }
    if (next && next.type === 'consonant') { tok.deleteSchwa = true; continue; }
  }
  return tokens;
}

// ─── TOKENISER ────────────────────────────────────────────────────
function tokenise(text) {
  return [...text].flatMap(ch => {
    if (CHAR_MAP[ch]) return [{ char: ch, ...CHAR_MAP[ch], deleteSchwa: false, geminate: false }];
    if (/\s/.test(ch)) return [{ char: ch, type:'space', v:'viseme_X', w:0, dur:0.06 }];
    if (/[।॥,.!?;:]/.test(ch)) return [{ char: ch, type:'punct', v:'viseme_X', w:0, dur:0.12 }];
    return [];
  });
}

// ─── KEYFRAME GENERATOR ───────────────────────────────────────────
export function textToKeyframes(text, totalDuration = null) {
  const tokens = markSchwaDeletion(markAddak(tokenise(text)));
  const kfs = [];
  let t = 0.04;
  kfs.push({ t:0, v:'viseme_X', w:1.0 });

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.type === 'space')     { kfs.push({ t, v:'viseme_X', w:0.8 }); t += 0.08; continue; }
    if (tok.type === 'punct')     { kfs.push({ t, v:'viseme_X', w:1.0 }); t += tok.dur; continue; }
    if (tok.type === 'halant')    continue;
    if (tok.type === 'addak')     continue; // processed by markAddak
    if (tok.type === 'diacritic') { kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue; }
    if (tok.type === 'matra' || tok.type === 'vowel') {
      kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue;
    }
    if (tok.type === 'consonant') {
      const dur = tok.geminate ? tok.dur * GEMINATE_SCALE : tok.dur;
      kfs.push({ t, v:tok.v, w:tok.w });
      t += dur;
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