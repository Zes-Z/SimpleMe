import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { siteConfig } from '../SiteConfig';

const optionalDate = z.preprocess(value => value === null || value === '' ? undefined : value, z.coerce.date().optional());

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    date: optionalDate,
    pubDate: optionalDate,
    published: optionalDate,
    description: z.preprocess(value => value === null ? undefined : value, z.string().optional()),
    category: z.preprocess(value => value === null || value === '' ? '随笔' : value, z.string().default('随笔')),
    tags: z.array(z.string()).default([]),
    pinned: z.number().int().min(0).max(siteConfig.home.pinnedCount).default(0),
    draft: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  // Logical page collection; read only about/ and friends/ under content/.
  loader: glob({ base: './src/content', pattern: '{about,friends}/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    updated: z.coerce.date().optional(),
    intro: z.string().optional(),
  }),
});

export const collections = { posts, pages };
