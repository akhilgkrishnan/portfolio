import { Section } from 'astro-boilerplate-components';

const RailsExpertise = () => (
  <Section
    title={
      <div className="flex items-baseline justify-between">
        <h2 className="font-mono">
          <span className="text-terminal-gray-500">## </span>
          <span className="text-terminal-green">Ruby on Rails</span>
          <span className="text-terminal-gray-300"> Expertise &amp; Bio</span>
        </h2>

        <a
          href="/cv/"
          className="font-mono text-sm text-terminal-emerald transition-colors hover:text-terminal-green"
        >
          <span className="text-terminal-gray-500">$ </span>
          cat ./resume.md
        </a>
      </div>
    }
  >
    <div className="terminal-window">
      <div className="terminal-header">
        <div className="terminal-dots">
          <span className="terminal-dot terminal-dot-red"></span>
          <span className="terminal-dot terminal-dot-yellow"></span>
          <span className="terminal-dot terminal-dot-green"></span>
        </div>
        <span className="terminal-title">expertise.md</span>
      </div>
      <div className="space-y-4 p-6 font-mono text-sm leading-relaxed text-terminal-gray-400">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <img
            src="/profile-pic.png"
            alt="Akhil G Krishnan (Akhil Krishnan) — Ruby on Rails Developer and Core Contributor from Kerala, India"
            width={96}
            height={96}
            loading="lazy"
            className="size-24 shrink-0 rounded border border-terminal-gray-700 object-cover"
          />
          <p>
            <strong className="text-terminal-green">Akhil G Krishnan</strong>{' '}
            (also known as{' '}
            <strong className="text-terminal-green">Akhil Krishnan</strong>) is
            a{' '}
            <strong className="text-terminal-emerald">
              Ruby on Rails developer from Kerala, India
            </strong>{' '}
            with 7+ years of experience building scalable full-stack web
            applications in Ruby on Rails, React.js, TypeScript, and PostgreSQL.
            He currently works as a Senior Software Developer at{' '}
            <a
              href="https://www.saeloun.com"
              target="_blank"
              rel="noopener noreferrer"
              className="terminal-link"
            >
              Saeloun
            </a>{' '}
            and holds a BTech in Computer Science and Engineering from
            Providence College of Engineering, Chengannur.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded border border-terminal-gray-700 bg-base-200 p-4">
            <h3 className="mb-2 font-semibold text-terminal-green">
              ### Rails Core &amp; Open Source
            </h3>
            <p>
              Recognized among active{' '}
              <a
                href="https://contributors.rubyonrails.org/contributors/akhil-g-krishnan/commits"
                target="_blank"
                rel="me noopener noreferrer"
                className="terminal-link"
              >
                Ruby on Rails contributors
              </a>
              , Akhil serves on the official{' '}
              <a
                href="https://rubyonrails.org/community"
                target="_blank"
                rel="noopener noreferrer"
                className="terminal-link"
              >
                Rails Issues Triage Team
              </a>{' '}
              and contributes to open-source projects including Rails, Miru,
              Chatwoot, ToolJet, RuboCop, and Webpack. Explore his{' '}
              <a href="/projects/" className="terminal-link">
                open source projects
              </a>
              .
            </p>
          </div>

          <div className="rounded border border-terminal-gray-700 bg-base-200 p-4">
            <h3 className="mb-2 font-semibold text-terminal-green">
              ### Writing, Research &amp; Profiles
            </h3>
            <p>
              He writes technical{' '}
              <a href="/blogs/" className="terminal-link">
                Ruby on Rails and Ruby tutorials
              </a>{' '}
              on the{' '}
              <a
                href="https://blog.saeloun.com/author/akhil-g-krishnan"
                target="_blank"
                rel="me noopener noreferrer"
                className="terminal-link"
              >
                Saeloun Blog
              </a>
              , shares developer SEO guides like{' '}
              <a
                href="/blogs/how-to-get-a-google-knowledge-panel/"
                className="terminal-link"
              >
                how to get a Google Knowledge Panel
              </a>
              , and is an{' '}
              <a
                href="https://ieeexplore.ieee.org/document/9325649"
                target="_blank"
                rel="noopener noreferrer"
                className="terminal-link"
              >
                IEEE published researcher
              </a>
              . Verified profiles:{' '}
              <a
                href="https://github.com/akhilgkrishnan"
                target="_blank"
                rel="me noopener noreferrer"
                className="terminal-link"
              >
                GitHub
              </a>
              ,{' '}
              <a
                href="https://linkedin.com/in/akhilgkrishnan"
                target="_blank"
                rel="me noopener noreferrer"
                className="terminal-link"
              >
                LinkedIn
              </a>
              ,{' '}
              <a
                href="https://stackoverflow.com/users/10321356/akhil-g-krishnan"
                target="_blank"
                rel="me noopener noreferrer"
                className="terminal-link"
              >
                Stack Overflow
              </a>
              , and{' '}
              <a
                href="https://scholar.google.com/citations?user=RHT03hwAAAAJ&hl=en"
                target="_blank"
                rel="me noopener noreferrer"
                className="terminal-link"
              >
                Google Scholar
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  </Section>
);

export { RailsExpertise };
