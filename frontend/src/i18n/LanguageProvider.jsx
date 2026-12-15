import * as session from "@/services/session.js";
import { useEffect, useState } from "react";
import englishTranslations from "./languages/en.js";
import { LANGUAGE_IDS, LanguageContext, STORAGE_KEY } from "./LanguageContext";
import { updateLanguage } from "@/features/auth/service";
import { mergeTranslations } from "./mergeTranslations.js";

const supportedLanguages = Object.values(LANGUAGE_IDS);
const languageLoaders = {
  Pidgin: () => import("./languages/pcm.js"),
  Efik: () => import("./languages/efik.js"),
  Yoruba: () => import("./languages/yo.js"),
  Igbo: () => import("./languages/ig.js"),
  Hausa: () => import("./languages/ha.js"),
};

function isSupportedLanguage(value) {
  return supportedLanguages.includes(value);
}

function getInitialLanguage() {
  try {
    const saved = session.read(STORAGE_KEY);
    if (isSupportedLanguage(saved)) return saved;
  } catch {
    // localStorage may be unavailable in private browsing contexts.
  }
  return "English";
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getInitialLanguage);
  const [loadedDictionary, setLoadedDictionary] = useState(englishTranslations);
  const [loadedLanguage, setLoadedLanguage] = useState("English");

  useEffect(() => {
    let active = true;
    if (language === "English") return undefined;

    languageLoaders[language]()
      .then(({ default: dictionary }) => {
        if (active) {
          setLoadedDictionary(mergeTranslations(englishTranslations, dictionary));
          setLoadedLanguage(language);
        }
      })
      .catch((error) => {
        if (!active) return;
        console.error(`Failed to load ${language} translations:`, error);
        setLoadedDictionary(englishTranslations);
        setLoadedLanguage(language);
      });

    return () => {
      active = false;
    };
  }, [language]);

  const translations =
    language === loadedLanguage ? loadedDictionary : englishTranslations;

  useEffect(() => {
    try {
      session.write(STORAGE_KEY, language);
    } catch {
      // Persistence is optional when storage is unavailable.
    }
  }, [language]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY && isSupportedLanguage(event.newValue)) {
        setLanguageState(event.newValue);
      }
    };
    const handleCustomChange = (event) => {
      if (isSupportedLanguage(event.detail)) {
        setLanguageState(event.detail);
      }
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("appLanguageChanged", handleCustomChange);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("appLanguageChanged", handleCustomChange);
    };
  }, []);

  const setLanguage = (lang, syncToBackend = true) => {
    if (isSupportedLanguage(lang)) {
      setLanguageState(lang);
      try {
        session.write(STORAGE_KEY, lang);
      } catch {
        // Persistence is optional when storage is unavailable.
      }

      if (syncToBackend) {
        try {
          const token = session.read("token");
          if (token) {
            updateLanguage(lang).catch((error) =>
              console.warn("Failed to sync language to backend:", error)
            );
          }
        } catch {
          // Background synchronization is best-effort.
        }
      }
    }
  };

  const t = (key, params) => {
    const fallback = typeof params === "string" ? params : null;
    let translated =
      translations[key] ?? englishTranslations[key] ?? fallback ?? key;
    if (params && typeof params === "object") {
      for (const [name, value] of Object.entries(params)) {
        translated = translated.replaceAll(`{${name}}`, String(value));
      }
    }
    return translated;
  };

  return (
    <LanguageContext.Provider
    value={{ language, setLanguage, t, supportedLanguages }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
