import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const LOCALES = ["en", "ko", "zh"] as const;
export type Locale = (typeof LOCALES)[number];

const STORAGE_KEY = "artex-locale";
const DATE_LOCALES: Record<Locale, string> = { en: "en-US", ko: "ko-KR", zh: "zh-CN" };

export type LocaleState = {
  locale: Locale;
  hydrated: boolean;
  setLocale: (locale: Locale) => void;
  hydrate: () => Promise<void> | void;
};

export const useLocale = create<LocaleState>()(
  persist(
    (set, _get, api) => ({
      locale: "en",
      hydrated: false,
      setLocale: (locale: Locale) => set({ locale }),
      hydrate: (): Promise<void> | void => {
        const res = api.persist.rehydrate();
        if (res && typeof res.then === "function") {
          return res.then(() => {
            set({ hydrated: true });
          });
        }
        set({ hydrated: true });
      },
    }),
    {
      name: STORAGE_KEY,
      skipHydration: true,
      storage: createJSONStorage(() => {
        if (typeof window !== "undefined") {
          return localStorage;
        }
        return {
          getItem: () => null,
          setItem: () => {
            // No-op in non-browser environments
          },
          removeItem: () => {
            // No-op in non-browser environments
          },
        };
      }),
      partialize: (state) => ({ locale: state.locale }) as LocaleState,
      onRehydrateStorage: () => (_state, error) => {
        if (!error) {
          useLocale.setState({ hydrated: true });
        }
      },
    },
  ),
);

export const hydrate = () => useLocale.getState().hydrate();

// Reads the persisted choice directly, so that it is correct even before the
// store has rehydrated (API calls and module-level formatters run early).
export function getLocale(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null")?.state?.locale;
    return LOCALES.includes(saved) ? saved : "en";
  } catch {
    return "en";
  }
}

// BCP 47 tag for date formatting and string collation.
export function dateLocale(): string {
  return DATE_LOCALES[getLocale()];
}
