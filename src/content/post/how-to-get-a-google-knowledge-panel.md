---
layout: '@templates/BasePost.astro'
title: How to Get a Google Knowledge Panel as a Software Developer
description: A practical, developer-friendly guide to building a Google Knowledge Graph entity and Knowledge Panel — using Schema.org JSON-LD, an Entity Home, open-source corroboration, and Search Console.
pubDate: 2026-12-15T00:00:00Z
imgSrc: '/assets/images/blogs/google-knowledge-graph.svg'
imgAlt: 'Google Knowledge Graph and Schema.org Person entity diagram'
---

When you search for **Akhil G Krishnan** on Google, you'll see a [Google Knowledge Panel](https://www.google.com/search?kgmid=/g/11ckvf417j&q=Akhil+G+Krishnan) alongside the search results:

![Live Google Knowledge Panel for Akhil G Krishnan showing Entity Home akhilgkrishnan.me, Software developer subtitle, About card, AI Overview, and verified social profiles](/assets/images/blogs/google-knowledge-panel-screenshot.jpg)

A lot of developers assume you need a Wikipedia page to get a Knowledge Panel. You don't. Google's Knowledge Graph is an entity database built from structured data, authoritative third-party corroboration, and consistent identity signals across the web.

Here is the exact playbook I used—and continue to refine—to earn, disambiguate, and improve a Google Knowledge Panel as a software engineer.

## 1. Understand How Google's Knowledge Graph Works

Google doesn't just index web pages—it models **entities** (people, organizations, frameworks, publications) and the **relationships** between them. Each entity gets a unique Knowledge Graph Machine ID (KGMID), like `/g/11ckvf417j`.

To create a Knowledge Panel for you, Google needs three things:

1. **An Entity Home** — one canonical URL that represents *you* (your personal website).
2. **Clear, machine-readable facts** — structured data (`JSON-LD`) and unambiguous text describing who you are.
3. **Corroboration from trusted third-party sources** — independent websites confirming those exact same facts and linking back to your Entity Home.

If any of those three is missing or contradictory, Google won't be confident enough to generate a panel—or worse, it will merge you with someone else who shares your name.

## 2. Set Up Your Entity Home

Your personal domain (for example, `https://akhilgkrishnan.me/`) should act as your **Entity Home**. That means:

- **Use a consistent name everywhere.** If people search for you with or without a middle initial (e.g., *Akhil G Krishnan* and *Akhil Krishnan*), state your primary name clearly in `<h1>`, `<title>`, and `Person.name`, and list variations in `alternateName`.
- **Write a plain-English, factual bio.** State your name, role, current company, location, education, and notable contributions clearly near the top of the page. Avoid vague buzzwords—Google extracts facts from straightforward declarative sentences.
- **Render a real, crawlable portrait photo.** If your JSON-LD `Person.image` points to `/profile-pic.png`, make sure that exact portrait image is visibly rendered on your homepage and `/cv/` page—not hidden only in metadata.
- **Keep canonical URLs and sitemaps clean.** Ensure every indexable page has a `<link rel="canonical" ...>` tag, is listed in `sitemap-index.xml`, and is accessible to `Googlebot`.

## 3. Add a Unified Schema.org `@graph` in JSON-LD

Instead of scattering disconnected `<script type="application/ld+json">` blocks across a page, connect everything into a single `@graph` using `@id` references. This removes ambiguity about which `Person` owns the `WebSite`, authored the `ScholarlyArticle`, and is the `mainEntity` of the `ProfilePage`.

Here is a simplified version of the `@graph` I use on this site:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://akhilgkrishnan.me/#website",
      "name": "Akhil G Krishnan",
      "url": "https://akhilgkrishnan.me/",
      "author": { "@id": "https://akhilgkrishnan.me/#person" }
    },
    {
      "@type": "ProfilePage",
      "@id": "https://akhilgkrishnan.me/#profilepage",
      "url": "https://akhilgkrishnan.me/",
      "isPartOf": { "@id": "https://akhilgkrishnan.me/#website" },
      "mainEntity": { "@id": "https://akhilgkrishnan.me/#person" }
    },
    {
      "@type": "Person",
      "@id": "https://akhilgkrishnan.me/#person",
      "name": "Akhil G Krishnan",
      "alternateName": ["Akhil Krishnan", "Akhil G. Krishnan"],
      "disambiguatingDescription": "Indian Ruby on Rails developer, Rails core contributor, and Rails Issues Triage Team member from Kerala, India. Senior Software Developer at Saeloun and Providence College of Engineering, Chengannur alumnus.",
      "url": "https://akhilgkrishnan.me/",
      "image": "https://akhilgkrishnan.me/profile-pic.png",
      "jobTitle": "Senior Software Developer & Rails Issues Triage Team Member",
      "worksFor": {
        "@type": "Organization",
        "name": "Saeloun Technologies Pvt. Ltd.",
        "url": "https://www.saeloun.com"
      },
      "alumniOf": {
        "@type": "EducationalOrganization",
        "name": "Providence College of Engineering"
      },
      "sameAs": [
        "https://github.com/akhilgkrishnan",
        "https://contributors.rubyonrails.org/contributors/akhil-g-krishnan/commits",
        "https://blog.saeloun.com/author/akhil-g-krishnan",
        "https://linkedin.com/in/akhilgkrishnan",
        "https://stackoverflow.com/users/10321356/akhil-g-krishnan",
        "https://scholar.google.com/citations?user=RHT03hwAAAAJ&hl=en"
      ]
    }
  ]
}
```

### Common Schema Mistakes to Avoid

- **Linking to unofficial redirect URLs:** Always link to canonical, authoritative pages (e.g., `https://rubyonrails.org/community` instead of a browser share link).
- **Using `subjectOf` for things you authored:** `subjectOf` means a work is *about* you. If you wrote a paper or article, put `author: { "@id": "...#person" }` on the `ScholarlyArticle` or `BlogPosting` instead.
- **Duplicate or abandoned links in `sameAs`:** Only include active, high-trust profiles that clearly belong to you and reinforce the same identity.

Always test your structured data with [Google's Rich Results Test](https://search.google.com/test/rich-results) and the [Schema Markup Validator](https://validator.schema.org/).

## 4. Build Strong Off-Site Corroboration

Structured data on your own site is only your *claim* about who you are. Google trusts it when independent, authoritative sites say the same thing.

As a developer, you have access to some of the strongest corroboration sources on the web:

- **Open-source contributor lists & team pages** — e.g., [Ruby on Rails Contributors](https://contributors.rubyonrails.org/contributors/akhil-g-krishnan/commits) and the official [Rails Community / Issues Team](https://rubyonrails.org/community) page.
- **GitHub, Stack Overflow, and package registries** — keep your bio consistent and set your Website field to your Entity Home URL.
- **Technical publications & company blogs** — author pages on established tech blogs (like the [Saeloun Blog](https://blog.saeloun.com/author/akhil-g-krishnan)), Dev.to, or conference speaker pages.
- **Academic & research profiles** — Google Scholar, IEEE Xplore, ORCID, or published papers.
- **Standard social profiles** — LinkedIn, X/Twitter, and other verified profiles, linked bidirectionally using `rel="me"` on your site and your Entity Home URL in each profile's bio.

## 5. Prevent Entity Conflation (Especially with Common Names)

If other people share your name, Google can easily blend facts together—for instance, mixing up your university or job title with another person's profile.

To keep your entity distinct:

1. **Use `disambiguatingDescription`** in your `Person` schema with concrete differentiators (role, employer, city/state, alma mater, flagship open-source project).
2. **State those same differentiators visibly** on your homepage, `/cv/`, GitHub, and LinkedIn.
3. **Clean up stale profiles.** Old blogs, `bio.link` pages, or outdated bios with conflicting job titles confuse Google's reconciliation pipeline.

## 6. Claim and Refine Your Knowledge Panel

Once your Knowledge Panel appears on Google Search:

1. Scroll to the bottom of the panel and click **Claim this knowledge panel**.
2. Verify ownership through one of your linked official accounts (Google Search Console, GitHub, X/Twitter, LinkedIn, or YouTube).
3. Once verified, you can use **Suggest edits** directly on the panel to update your featured photo, subtitle, description, and official social links.
4. Whenever you update your Entity Home's structured data or content, go to **Google Search Console → URL Inspection** and click **Request Indexing** for your homepage and key pages.

## Summary Checklist

- [ ] Own a clean personal domain as your **Entity Home**
- [ ] Publish a unified Schema.org `@graph` (`WebSite` + `ProfilePage` + `Person` + `sameAs`)
- [ ] Display your real portrait photo visibly on the page matching `Person.image`
- [ ] Add `rel="me"` links to verified profiles and link every profile back to your Entity Home
- [ ] Build authoritative third-party mentions (open source, technical blogs, publications, talks)
- [ ] Keep your name, role, employer, and education 100% consistent everywhere
- [ ] Claim the panel via Google once it appears and keep Search Console indexed

Building a Knowledge Graph entity isn't a hack—it's just making it effortless for search engines to verify the real work you're already doing in public.
