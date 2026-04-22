/** Minimal i18n — extend locales and catalogs as product grows. */
export type Locale = "en";

export function resolveLocale(): Locale {
  const raw = (process.env.DREAMER_LOCALE ?? "en").toLowerCase();
  if (raw.startsWith("en")) return "en";
  return "en";
}

export const strings = {
  en: {
    directivesBody:
      "directives · local-first demo · no telemetry · memory is in-repo unless you deploy · model calls only if DREAMER_USE_MODEL=1 · treat /reset as destructive in shared preview",
    mapCompact:
      "domains: send · help · reset · memory · soul · pin · artifacts · persist · export · tape · journal · map · directives — full matrix: COMMAND_MAP.md",
    mapPointer: "COMMAND_MAP.md",
  },
} as const;

export function t<K extends keyof (typeof strings)["en"]>(key: K): string {
  return strings[resolveLocale()][key];
}
