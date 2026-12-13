// Language detection for the AI coach.
//
// Rule (from the product owner):
//   The reply language must follow the language the merchant ASKED in.
//   - Voice: ElevenLabs Scribe reports the spoken language code; that wins.
//   - Text: keyword markers in the typed/screen-transcribed question win.
//   - Only when neither can be detected do we fall back to the screen
//     language, then the merchant profile language, then English.
//   English is therefore used only when the merchant asked in English
//   (or no ask-language could be detected at all).

const APP_LANGUAGES = ["English", "Pidgin", "Efik", "Yoruba", "Igbo", "Hausa"];

// ISO 639-1 / 639-3 codes Scribe may return -> app language.
// Scribe returns ISO 639-1 or ISO 639-3 depending on the language.
const SCRIBE_CODE_MAP = {
  en: "English",
  eng: "English",
  // Nigerian Pidgin has no ISO 639-1 code; Scribe may tag it "pcm" (ISO 639-3).
  pcm: "Pidgin",
  // Efik is ISO 639-3 "efi"; Ibibio (closely related, same market region) "ibp".
  efi: "Efik",
  ibp: "Efik",
  yor: "Yoruba",
  yo: "Yoruba",
  ibo: "Igbo",
  ig: "Igbo",
  hau: "Hausa",
  ha: "Hausa",
};

const NAME_ALIASES = {
  english: "English",
  pidgin: "Pidgin",
  "nigerian pidgin": "Pidgin",
  naija: "Pidgin",
  efik: "Efik",
  ibibio: "Efik",
  yoruba: "Yoruba",
  igbo: "Igbo",
  hausa: "Hausa",
};

/** Normalizes any language name/code the frontend or profile may send. */
function normalizeAppLanguage(value) {
  if (!value) return null;
  const raw = String(value).trim().toLowerCase();
  if (!raw) return null;
  if (NAME_ALIASES[raw]) return NAME_ALIASES[raw];
  if (SCRIBE_CODE_MAP[raw]) return SCRIBE_CODE_MAP[raw];
  // e.g. "en-NG", "yo-NG", "ha-Latn-NG"
  const primary = raw.split(/[-_]/)[0];
  return SCRIBE_CODE_MAP[primary] || null;
}

function appLanguageFromScribeCode(code) {
  return normalizeAppLanguage(code);
}

// Strong marker phrases per language. These are deliberately distinctive
// words/phrases a trader would say when asking the coach a question.
// Accent-stripped variants are included because Scribe often drops tones.
const MARKERS = {
  Pidgin: [
    "dey", "wetin", "abeg", "wahala", "how body", "na wa", "oga", "pass?",
    "owe me money pass", "who owe", "how much i gain", "how much i spend",
    "how my business dey", "don sell", "don record", "wey", "kudi no dey",
    "go fit", "make i", "shebi", "abi", "sabi", "palava", "gbese", "eye dey",
  ],
  Yoruba: [
    "bawo ni", "bawo", "melo ni", "melo", "tani", "je gbese", "gbese", "je owo",
    "mo ti", "ese", "e se", "owo ti", "loni", "osu yi", "ose yi", "tedu",
    "bawo ni ise", "mo fe mo", "kini", "ni igba wo", "ma ra", "ta aso",
    "egberun", "ogun", "aṣọ", "aso", "ṣẹ", "lọ", "ẹni ti", "je mi",
  ],
  Igbo: [
    "kedu", "nno nu", "biko", "ego", "ugwo", "ụgwọ", "onye ji", "ji m ugwo",
    "maka", "kedu ka", "taa", "ọnwa a", "izu a", "ahịa", "ahia", "mụ", "mba",
    "ọ dị", "gịnị", "gini", "meekwanu", "daalu", "ihe", "ego ole", "ole ego",
  ],
  Hausa: [
    "menene", "nawa", "wane", "bashi", "sayar", "shinkafa", "lafiya", "ina",
    "yaya", "kudi", "kuɗi", "yau", "wannan makon", "wannan wata", "abin da",
    "abinda", "dubu", "sai dai", "allah", "ina kasuwa", "kasuwa", "ransuwa",
  ],
  Efik: [
    "mfin", "mfịn", "urua", "udori", "ekem", "nnyin", "kiet", "ẹsọn", "eson",
    "isọn", "ison", "mma nyam", "e rere", "toro", "kedi", "nọ", "abasi",
    "ke emi", "emi", "akwa", "ubok", "unwana", "mme owo",
  ],
  English: [
    "how much", "who owes", "who owe me money?", "what is my", "how is my",
    "this week", "today", "my business", "my profit", "my sales", "customers owe",
    "debtors", "tell me", "show me", "business doing",
  ],
};

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[̀-ͯ]/g, "") // strip combining tone marks
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Detects the language a question was asked in from its text.
 * Returns an app language name, or null when no marker is strong enough
 * (short/ambiguous texts such as "today?" alone stay undetected so the
 * caller's screen/profile fallback applies).
 */
function detectLanguageFromText(text) {
  const normalized = normalizeText(text);
  if (!normalized) return null;
  const padded = ` ${normalized} `;

  const scores = {};
  for (const [language, phrases] of Object.entries(MARKERS)) {
    let score = 0;
    for (const phrase of phrases) {
      const p = normalizeText(phrase);
      if (!p) continue;
      // Word-boundary match for every marker (phrases score by word count,
      // so a distinctive Pidgin phrase like "how much i gain" outweighs the
      // generic English "how much" + "this week" it contains).
      const escaped = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const hit = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(padded);
      if (hit) score += Math.max(1, p.split(" ").filter(Boolean).length);
    }
    scores[language] = score;
  }

  const ranked = Object.entries(scores)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1]);

  if (!ranked.length) return null;
  const [bestLanguage, bestScore] = ranked[0];

  // English markers overlap with Pidgin ("how much", "who owe"). If a
  // non-English language scores at least as high, prefer the non-English
  // one: asking in Pidgin/Yoruba/... must never be answered in English.
  if (bestLanguage === "English") {
    const runnerUp = ranked[1];
    if (runnerUp && runnerUp[1] >= bestScore) return runnerUp[0];
    return "English";
  }

  // Require a little evidence for single generic words (e.g. "mma", "ina",
  // "emi" can appear in other languages): 1 strong hit is enough only when
  // it is clearly ahead; otherwise treat as ambiguous.
  const second = ranked[1];
  if (bestScore === 1 && second && second[1] === 1) return null;
  return bestLanguage;
}

/**
 * Resolves the ask language for a coach question.
 * Priority: Scribe spoken code > text markers > null (caller falls back).
 * Returns { language, source } or null.
 */
function resolveAskLanguage({ text = "", scribeLanguageCode = null } = {}) {
  const fromSpeech = appLanguageFromScribeCode(scribeLanguageCode);
  if (fromSpeech) return { language: fromSpeech, source: "scribe" };

  const fromText = detectLanguageFromText(text);
  if (fromText) return { language: fromText, source: "text" };

  return null;
}

/**
 * ISO 639-1 code for ElevenLabs Flash v2.5 TTS `language_code`, or null when
 * Flash cannot speak the language. Flash v2.5 supports 32 languages
 * (including English) but NOT Yoruba, Igbo, Hausa, Efik or Pidgin, so those
 * replies must use Gemini TTS.
 */
const ELEVENLABS_FLASH_CODES = new Set([
  "ar", "bg", "cs", "da", "de", "el", "en", "es", "fi", "fil", "fr", "hi",
  "hr", "hu", "id", "it", "ja", "ko", "ms", "nl", "no", "pl", "pt", "ro",
  "ru", "sk", "sv", "ta", "tr", "uk", "vi", "zh",
]);

const APP_TO_ISO1 = {
  English: "en",
  Yoruba: "yo",
  Igbo: "ig",
  Hausa: "ha",
  // Pidgin ("pcm") and Efik ("efi") have no ISO 639-1 code.
};

function elevenLabsLanguageCode(appLanguage) {
  const code = APP_TO_ISO1[normalizeAppLanguage(appLanguage) || ""];
  return code && ELEVENLABS_FLASH_CODES.has(code) ? code : null;
}

/** BCP-47 tag for the browser speechSynthesis fallback in the frontend. */
const BCP47_BY_APP_LANGUAGE = {
  English: "en-NG",
  Pidgin: "en-NG",
  Efik: "en-NG",
  Yoruba: "yo-NG",
  Igbo: "ig-NG",
  Hausa: "ha-NG",
};

function speechSynthesisLang(appLanguage) {
  return BCP47_BY_APP_LANGUAGE[normalizeAppLanguage(appLanguage) || ""] || "en-NG";
}

module.exports = {
  APP_LANGUAGES,
  normalizeAppLanguage,
  appLanguageFromScribeCode,
  detectLanguageFromText,
  resolveAskLanguage,
  elevenLabsLanguageCode,
  speechSynthesisLang,
};
