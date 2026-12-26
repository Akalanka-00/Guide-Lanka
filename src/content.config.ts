import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    short: z.string(), // the one-sentence answer, shown at the top and in lists
    published: z.coerce.date(),
    checked: z.coerce.date(), // when the facts were last verified
    order: z.number(),
    sources: z.array(z.object({ name: z.string(), url: z.url() })).default([]),
  }),
});
export const collections = { guides };
