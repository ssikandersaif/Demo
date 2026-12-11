import templates from '@/locales/templates.json';
export type Catalog = Record<string, string>;
const patterns = templates.map(template => ({
  template,
  tokens: template.match(/\{\d+\}/g) || [],
  pattern: new RegExp('^' + template.split(/\{\d+\}/).map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$'),
}));
export function translate(catalog: Catalog, english: string): string | undefined {
  if (catalog[english]) return catalog[english];
  for (const { template, pattern, tokens } of patterns) {
    const match = english.match(pattern);
    if (match && catalog[template]) return tokens.reduce((result, token, i) => result.replaceAll(token, match[i + 1]), catalog[template]);
  }
  return undefined;
}
