import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader({
      generateId: ({ entry }) => {
        const normalized = entry.replace(/\\/g, '/').replace(/\.(md|mdx)$/i, '');
        if (normalized === 'welcome' || normalized === 'index') {
          return 'docs';
        }
        return `docs/${normalized}`;
      },
    }),
    schema: docsSchema({
      // Every page ships its own meta description: required and kept to a snippet length.
      extend: z.object({ description: z.string().min(40).max(170) }),
    }),
  }),
};
