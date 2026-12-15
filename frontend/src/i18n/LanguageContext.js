import { createContext } from "react";

export const LANGUAGE_IDS = {
  en: "English",
  pidgin: "Pidgin",
  efik: "Efik",
  yo: "Yoruba",
  ig: "Igbo",
  ha: "Hausa",
};

export const STORAGE_KEY = "appLanguage";
export const LanguageContext = createContext();
