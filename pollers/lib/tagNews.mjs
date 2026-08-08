// Rule-based (no LLM, no API cost) categorization for news items, matching the
// tags shown in the UI: Breaking / Modding / Hardware / Rumor / Community.
const RULES = [
  { tag: 'Modding', pattern: /\b(mod|mods|modding|nexus mods|modder)\b/i },
  { tag: 'Rumor', pattern: /\b(rumor|rumour|leak|leaked|leaker|teased?|reportedly|allegedly)\b/i },
  {
    tag: 'Hardware',
    pattern: /\b(quest \d|headset|controller|pico|psvr|bigscreen|vive|index|chip|processor|lens(es)?|passthrough|price cut|announc(ed|es|ing) (a |the )?(new )?(headset|device))\b/i,
  },
  { tag: 'Community', pattern: /\b(community|weekly active|milestone|discord|player(s)? (surge|surpass))\b/i },
];

export function tagNews({ title, excerpt, categories }) {
  const haystack = [title, excerpt, ...(categories || [])].filter(Boolean).join(' ');
  for (const { tag, pattern } of RULES) {
    if (pattern.test(haystack)) return tag;
  }
  return 'Breaking';
}
