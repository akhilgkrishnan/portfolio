import { z } from 'astro/zod';

export const postSchema = z.object({
  layout: z.string(),
  title: z.string(),
  seoTitle: z.string().optional(),
  description: z.string(),
  keywords: z.string().optional(),
  section: z.string().optional(),
  pubDate: z.date(),
  updatedDate: z.date().optional(),
  url: z.string().optional(),
  imgSrc: z.string(),
  imgAlt: z.string(),
  ogImage: z.string().optional(),
  faqs: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    )
    .optional(),
});

export const projectSchema = z.object({
  title: z.string(),
  description: z.string(),
  link: z.string(),
  imgSrc: z.string(),
  startDate: z.date(),
  imgAlt: z.string(),
  openSource: z.boolean(),
  category: z.string(),
  runningOrder: z.number(),
});

export const bookSchema = z.object({
  id: z.string(),
  title: z.string(),
  titleEn: z.string().optional(),
  author: z.string(),
  language: z.enum(['English', 'Malayalam']),
  category: z.enum([
    'Personal Growth',
    'Finance',
    'Fiction',
    'Philosophy',
    'Biography',
  ]),
  cover: z.string().optional(),
  status: z.enum(['read', 'reading', 'shelf']).optional(),
  rating: z.number().min(1).max(5).optional(),
  note: z.string().optional(),
});

export type BlogFrontMatter = z.infer<typeof postSchema>;
export type ProjectFrontMatter = z.infer<typeof projectSchema>;
export type BookItem = z.infer<typeof bookSchema>;
