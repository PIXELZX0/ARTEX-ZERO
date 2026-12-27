// The Go backend returns its error messages in Chinese. This module translates
// them for the en / ko locales. Each catalog row is [zh, en, ko]; rows may hold
// Go format verbs (%s, %d, %w, ...), which are matched as wildcards.
import catalog from "./server-messages.json";
import { getLocale } from "./store";

type Target = "en" | "ko";
type Entry = { zh: string; en: string; ko: string };

const HAN = /[\u3400-\u9fff]/;
const VERB = /%(?:\[(\d)\])?[-+#0-9.]*([a-zA-Z])/g;
const OPEN_ENDING = /[:：(（ ]$/;
const OPEN_START = /^\s*[(（]/;

const entries: Entry[] = (catalog as string[][]).map(([zh, en, ko]) => ({ zh, en, ko }));
const exact = new Map(entries.map((e) => [e.zh, e]));

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Longest literal text first, so that specific templates win over generic ones.
const templates = entries
  .filter((e) => e.zh.search(VERB) >= 0)
  .map((entry) => {
    let source = "";
    let literal = 0;
    let last = 0;
    for (const m of entry.zh.matchAll(VERB)) {
      const text = entry.zh.slice(last, m.index);
      literal += text.length;
      source += `${escapeRegExp(text)}${m[2] === "d" ? "(-?\\d+)" : "([\\s\\S]*?)"}`;
      last = m.index + m[0].length;
    }
    const tail = entry.zh.slice(last);
    literal += tail.length;
    return { entry, literal, pattern: new RegExp(`^${source}${escapeRegExp(tail)}$`) };
  })
  .sort((a, b) => b.literal - a.literal);

const prefixes = entries.filter((e) => OPEN_ENDING.test(e.zh)).sort((a, b) => b.zh.length - a.zh.length);
const suffixes = entries.filter((e) => OPEN_START.test(e.zh));

export function translateTo(message: string, target: Target): string {
  if (!HAN.test(message)) return message;

  const hit = exact.get(message);
  if (hit) return hit[target];

  for (const { entry, pattern } of templates) {
    const match = pattern.exec(message);
    if (!match) continue;
    let next = 0;
    return entry[target].replace(VERB, (_verb, position?: string) => {
      const index = position ? Number(position) : ++next;
      return translateTo(match[index] ?? "", target);
    });
  }

  for (const entry of prefixes) {
    if (message.startsWith(entry.zh)) {
      return entry[target] + translateTo(message.slice(entry.zh.length), target);
    }
  }

  for (const entry of suffixes) {
    if (message.endsWith(entry.zh)) {
      return translateTo(message.slice(0, -entry.zh.length), target) + entry[target];
    }
  }

  // Wrapped errors look like "<message>: <cause>".
  const split = message.indexOf(": ");
  if (split > 0) {
    const head = translateTo(message.slice(0, split), target);
    const tail = translateTo(message.slice(split + 2), target);
    return `${head}: ${tail}`;
  }
  return message;
}

export function translateServerMessage(message: string): string {
  const locale = getLocale();
  return locale === "zh" ? message : translateTo(message, locale);
}

const MESSAGE_KEYS = ["error", "errors", "scope_errors", "last_error"];

// Translates the error fields of a successful JSON response in place, including
// those of list rows under `items`. Other fields are user data and stay as-is.
export function translatePayload<T>(payload: T): T {
  if (typeof payload !== "object" || payload === null || getLocale() === "zh") return payload;
  const record = payload as Record<string, unknown>;
  for (const key of MESSAGE_KEYS) {
    const value = record[key];
    if (typeof value === "string") {
      record[key] = translateServerMessage(value);
    } else if (Array.isArray(value)) {
      record[key] = value.map((v) => (typeof v === "string" ? translateServerMessage(v) : v));
    }
  }
  if (Array.isArray(record.items)) {
    for (const item of record.items) translatePayload(item);
  }
  return payload;
}
