import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';

import { bookSchema, postSchema, projectSchema } from './content/_schemas';

const post = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/post' }),
  schema: postSchema,
});

const project = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/project' }),
  schema: projectSchema,
});

const books = defineCollection({
  loader: file('src/content/books.json'),
  schema: bookSchema,
});

export const collections = { post, project, books };
