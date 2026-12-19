import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import robotsTxt from 'astro-robots-txt';
import fs from 'node:fs';
import path from 'node:path';

// External stub posts link out to the Saeloun blog and are marked noindex.
// Native posts (no external `url:` in frontmatter) should be included in the sitemap
// along with their frontmatter `updatedDate` / `pubDate` as `<lastmod>`.
const postFiles = fs
  .readdirSync(path.resolve('./src/content/post'))
  .filter((file) => file.endsWith('.md'));

const externalBlogSlugs = new Set();
const postLastmodBySlug = new Map();

for (const file of postFiles) {
  const content = fs.readFileSync(
    path.resolve('./src/content/post', file),
    'utf-8'
  );
  const slug = file.replace(/\.md$/, '').replace(/\./g, '');
  if (/^url:\s*\S+/m.test(content)) {
    externalBlogSlugs.add(slug);
    continue;
  }
  const updatedMatch = content.match(/^updatedDate:\s*['"]?([^'"\n]+)['"]?/m);
  const pubMatch = content.match(/^pubDate:\s*['"]?([^'"\n]+)['"]?/m);
  const rawDate = (updatedMatch?.[1] || pubMatch?.[1] || '').trim();
  if (rawDate) {
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime())) {
      postLastmodBySlug.set(slug, parsed.toISOString());
    }
  }
}

const buildLastmod = new Date().toISOString();

// https://astro.build/config
export default defineConfig({
  site: 'https://akhilgkrishnan.me', // Use to generate your sitemap and canonical URLs in your final build.
  trailingSlash: 'ignore', // Keep trailing slashes on URLs
  compressHTML: true, // Astro 7 defaults to 'jsx', which strips whitespace between inline elements
  markdown: {
    shikiConfig: {
      // Choose from Shiki's built-in themes (or add your own)
      // https://github.com/shikijs/shiki/blob/main/docs/themes.md
      theme: 'monokai',
    },
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) => {
        const match = page.match(/\/blogs\/([^/]+)\/$/);
        if (match && externalBlogSlugs.has(match[1])) {
          return false;
        }
        return true;
      },
      serialize(item) {
        const match = item.url.match(/\/blogs\/([^/]+)\/$/);
        if (match && postLastmodBySlug.has(match[1])) {
          item.lastmod = postLastmodBySlug.get(match[1]);
        } else {
          item.lastmod = buildLastmod;
        }
        return item;
      },
    }),
    robotsTxt({
      policy: [
        {
          userAgent: 'Googlebot',
          allow: '/',
          disallow: ['/cdn-cgi/'],
        },
        {
          userAgent: 'Bingbot',
          allow: '/',
          disallow: ['/cdn-cgi/'],
        },
        {
          userAgent: '*',
          allow: '/',
          disallow: ['/cdn-cgi/'],
        },
      ],
    }),
  ],
});
