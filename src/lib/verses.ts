import { getCollection, type CollectionEntry } from 'astro:content';
import { KANDS, TYPES, deva } from './taxonomy';

export type Verse = CollectionEntry<'verses'>;

const rank = (v: Verse) => (v.data.kand ? KANDS[v.data.kand].order * 10000 + (v.data.order ?? 0) : 1e9);

export async function allVerses(): Promise<Verse[]> {
  const list = await getCollection('verses');
  return list.sort((a, b) => rank(a) - rank(b) || (a.data.source ?? '').localeCompare(b.data.source ?? '', 'hi') || (a.data.order ?? 0) - (b.data.order ?? 0) || a.data.title.localeCompare(b.data.title, 'hi'));
}

export const firstLine = (v: Verse) => (v.body ?? '').trim().split('\n')[0].replace(/\s*[।॥].*$/, '');

export function label(v: Verse) {
  const parts = [TYPES[v.data.type].hi];
  if (v.data.kand) parts.push(KANDS[v.data.kand].hi);
  else if (v.data.source) parts.push(v.data.source);
  return parts;
}

export function groupBy(list: Verse[], key: (v: Verse) => string[]) {
  const map = new Map<string, Verse[]>();
  for (const v of list) for (const k of key(v)) map.set(k, [...(map.get(k) ?? []), v]);
  return [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'hi'));
}

export { deva };

// Stanzas are separated by a blank line in the verse body.
export const stanzas = (v: Verse) => (v.body ?? '').trim().split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
export const meanings = (v: Verse) => (v.data.meaning == null ? [] : Array.isArray(v.data.meaning) ? v.data.meaning : [v.data.meaning]);
export const wordsOf = (v: Verse) => (v.data.words == null ? [] : Array.isArray(v.data.words) ? v.data.words : [v.data.words]);
