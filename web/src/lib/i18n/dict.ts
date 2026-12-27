import koDict from "./locale-ko.json";
import zhDict from "./locale-zh.json";
import { getLocale, type Locale } from "./store";

// The markup is written in English; these maps go from English to each overlay language.
// locale-zh.json is stored as zh -> en, locale-ko.json as en -> ko.
const DICTIONARIES: Record<Exclude<Locale, "en">, Record<string, string>> = {
  zh: Object.fromEntries(Object.entries(zhDict as Record<string, string>).map(([zh, en]) => [en, zh])),
  ko: koDict as Record<string, string>,
};

export function translateTextNode(s: string): string {
  const locale = getLocale();
  if (locale === "en") {
    return s;
  }
  const dict = DICTIONARIES[locale];
  if (Object.hasOwn(dict, s)) {
    return dict[s];
  }
  const trimmed = s.trim();
  if (trimmed && Object.hasOwn(dict, trimmed)) {
    const start = s.indexOf(trimmed);
    return `${s.slice(0, start)}${dict[trimmed]}${s.slice(start + trimmed.length)}`;
  }
  return s;
}
