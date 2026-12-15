import assert from "node:assert/strict";
import { test } from "node:test";
import english from "./languages/en.js";
import pidgin from "./languages/pcm.js";
import efik from "./languages/efik.js";
import yoruba from "./languages/yo.js";
import igbo from "./languages/ig.js";
import hausa from "./languages/ha.js";
import { mergeTranslations } from "./mergeTranslations.js";

const dictionaries = { pidgin, efik, yoruba, igbo, hausa };
const englishKeys = Object.keys(english);

for (const [language, dictionary] of Object.entries(dictionaries)) {
  test(`${language} covers English keys and preserves its own entries`, () => {
    const merged = mergeTranslations(english, dictionary);
    for (const key of englishKeys) {
      assert.ok(Object.hasOwn(merged, key), `${language} is missing English key "${key}"`);
    }
    for (const [key, value] of Object.entries(dictionary)) {
      assert.equal(merged[key], value, `${language} changed its original "${key}" translation`);
    }
  });
}
