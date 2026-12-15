import { AppConfig } from '@utils/AppConfig';
import type { IFrontmatter } from 'astro-boilerplate-components';
import { Section } from 'astro-boilerplate-components';
import { format } from 'date-fns';
import type { ReactNode } from 'react';

interface BlogPostFrontmatter extends IFrontmatter {
  url?: string;
}

type IBlogPostProps = {
  frontmatter: BlogPostFrontmatter;
  children: ReactNode;
};

const BlogPost = (props: IBlogPostProps) => (
  <Section>
    <article className="mx-auto max-w-3xl">
      <div className="mb-6">
        <a
          href="/blogs/"
          className="font-mono text-sm text-terminal-emerald hover:text-terminal-green"
        >
          &larr; cd /blogs/
        </a>
      </div>

      <header className="terminal-window mb-8">
        <div className="terminal-header">
          <div className="terminal-dots">
            <span className="terminal-dot terminal-dot-red"></span>
            <span className="terminal-dot terminal-dot-yellow"></span>
            <span className="terminal-dot terminal-dot-green"></span>
          </div>
          <span className="terminal-title">
            {format(new Date(props.frontmatter.pubDate), 'yyyy-MM-dd')}.md
          </span>
        </div>

        {props.frontmatter.imgSrc && (
          <div className="aspect-h-2 aspect-w-3 overflow-hidden border-b border-terminal-gray-700">
            <img
              className="size-full object-cover object-center"
              src={props.frontmatter.imgSrc}
              alt={props.frontmatter.imgAlt}
              loading="eager"
            />
          </div>
        )}

        <div className="p-6">
          <h1 className="font-mono text-2xl font-bold text-terminal-green sm:text-3xl">
            <span className="text-terminal-gray-500"># </span>
            {props.frontmatter.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-terminal-gray-500">
            <span>
              author:{' '}
              <a href="/" className="terminal-link">
                {AppConfig.author}
              </a>
            </span>
            <span>
              published:{' '}
              <time
                dateTime={props.frontmatter.pubDate}
                className="text-terminal-emerald"
              >
                {format(new Date(props.frontmatter.pubDate), 'LLL d, yyyy')}
              </time>
            </span>
          </div>
        </div>
      </header>

      <div className="prose prose-terminal max-w-none font-mono text-sm leading-relaxed prose-headings:font-mono prose-a:text-terminal-emerald hover:prose-a:text-terminal-green prose-pre:border prose-pre:border-terminal-gray-700">
        {props.children}
      </div>
    </article>
  </Section>
);

export { BlogPost };
