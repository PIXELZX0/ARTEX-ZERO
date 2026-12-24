# i18n Translation Pipeline

1. **Extract**: Run `extract3.py` to extract atomic CJK runs from `web/src`.
2. **Translate**: Run `retry2.py` to batch-translate strings via `agy gpt-oss-120b-medium` with `gemini-3.8-flash-low` fallback.
3. **Apply**: Run `apply3.py` for atomic, longest-first replacement of localized strings back into source files.
4. **Verify**: Verify changes with Biome formatting/linting, TypeScript compiler checks (`tsc`), and `next build`.
5. **Dictionary**: The single source runtime dictionary lives in `scripts/i18n/locale-zh.json` (and `orch/locale-zh.json`).

## Runtime locales

The web UI is written in English. `web/src/lib/i18n` adds the other languages at runtime:

- `locale-ko.json`: English → Korean overlay dictionary. Add an entry for every new UI string.
- `locale-zh.json`: Chinese → English pairs, inverted at load time for the Chinese overlay.
- `server-messages.json`: `[zh, en, ko]` rows for the Chinese error messages returned by the Go backend.
  Add a row when the backend gains a new message; Go format verbs (`%s`, `%d`, `%w`) act as wildcards.
