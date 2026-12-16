import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TYPES, KANDS } from './lib/taxonomy';

const verses = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/verses' }),
  schema: z.object({
    title: z.string(),
    type: z.enum(Object.keys(TYPES) as [string, ...string[]]),
    source: z.string().optional(),
    kand: z.enum(Object.keys(KANDS) as [string, ...string[]]).optional(),
    location: z.string().optional(),
    deity: z.array(z.string()).default([]),
    themes: z.array(z.string()).default([]),
    // One meaning, or one per stanza (stanzas are separated by a blank line in the body).
    meaning: z.union([z.string(), z.array(z.string())]).optional(),
    // Word-by-word meaning: "शब्द — अर्थ; शब्द — अर्थ", one string per stanza.
    words: z.union([z.string(), z.array(z.string())]).optional(),
    note: z.string().optional(), // personal note, kept private: never rendered
    favourite: z.boolean().default(false),
    order: z.number().optional(),
  }),
});

export const collections = { verses };
