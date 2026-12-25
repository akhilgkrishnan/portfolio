import { AppConfig } from './AppConfig';

const SITE_URL = AppConfig.site_url;
const PERSON_ID = `${SITE_URL}/#person`;
const PERSON_IMAGE_ID = `${SITE_URL}/#personimage`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const SAELOUN_ID = 'https://www.saeloun.com/#organization';
const IEEE_PAPER_ID = 'https://ieeexplore.ieee.org/document/9325649';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface SchemaItemEntry {
  name: string;
  description?: string;
  url?: string;
  type?: 'SoftwareSourceCode' | 'CreativeWork' | 'BlogPosting' | 'Book';
  datePublished?: string;
  programmingLanguages?: string[];
  bookAuthor?: string;
  inLanguage?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PageJsonLdOptions {
  url: string;
  title: string;
  description: string;
  pageType?: 'ProfilePage' | 'CollectionPage' | 'WebPage';
  breadcrumbs?: BreadcrumbItem[];
  articleSchema?: {
    title: string;
    description: string;
    url: string;
    imageUrl: string;
    datePublished: string;
    dateModified?: string;
    keywords?: string;
    section?: string;
  };
  faqs?: FaqItem[];
  itemList?: {
    name: string;
    items: SchemaItemEntry[];
  };
  includePublication?: boolean;
}

const personImageObject = {
  '@type': 'ImageObject',
  '@id': PERSON_IMAGE_ID,
  url: `${SITE_URL}/profile-pic.png`,
  contentUrl: `${SITE_URL}/profile-pic.png`,
  width: 612,
  height: 612,
  caption:
    'Akhil G Krishnan (Akhil Krishnan) — Ruby on Rails Developer & Core Contributor from India',
};

const saelounOrganization = {
  '@type': 'Organization',
  '@id': SAELOUN_ID,
  name: 'Saeloun Technologies Pvt. Ltd.',
  alternateName: ['Saeloun', 'Saeloun Inc'],
  url: 'https://www.saeloun.com',
  description: 'Ruby on Rails consulting company in India',
};

const ieeeScholarlyArticle = {
  '@type': 'ScholarlyArticle',
  '@id': IEEE_PAPER_ID,
  name: 'Automated Censorable Content Identification In Videos Using Deep Learning',
  headline:
    'Automated Censorable Content Identification In Videos Using Deep Learning',
  url: IEEE_PAPER_ID,
  sameAs: 'https://doi.org/10.1109/ICDABI51230.2020.9325649',
  identifier: '10.1109/ICDABI51230.2020.9325649',
  datePublished: '2020',
  isPartOf: {
    '@type': 'PublicationEvent',
    name: '2020 International Conference on Data Analytics for Business and Industry (ICDABI)',
  },
  publisher: {
    '@type': 'Organization',
    name: 'IEEE',
    url: 'https://www.ieee.org',
  },
  author: { '@id': PERSON_ID },
};

export const personEntity = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: AppConfig.site_name,
  givenName: 'Akhil',
  additionalName: 'G',
  familyName: 'Krishnan',
  alternateName: [
    'Akhil Krishnan',
    'Akhil G. Krishnan',
    'Akhil G K',
    'MrAkhilG',
  ],
  disambiguatingDescription:
    'Indian Ruby on Rails developer, Ruby on Rails core contributor, and Rails Issues Triage Team member from Kerala, India. Senior Software Developer at Saeloun and Providence College of Engineering, Chengannur alumnus with 7+ years of full-stack engineering experience.',
  description:
    'Akhil G Krishnan (Akhil Krishnan) is a Ruby on Rails developer and core contributor from Kerala, India, and a Rails Issues Triage Team member. Senior Software Developer at Saeloun with 7+ years of experience in Ruby on Rails, React.js, and open source.',
  url: `${SITE_URL}/`,
  email: 'mailto:hello@akhilgkrishnan.me',
  image: { '@id': PERSON_IMAGE_ID },
  mainEntityOfPage: { '@id': `${SITE_URL}/#profilepage` },
  sameAs: [
    'https://github.com/akhilgkrishnan',
    'https://contributors.rubyonrails.org/contributors/akhil-g-krishnan/commits',
    'https://blog.saeloun.com/author/akhil-g-krishnan',
    'https://linkedin.com/in/akhilgkrishnan',
    'https://x.com/mrakhilg',
    'https://stackoverflow.com/users/10321356/akhil-g-krishnan',
    'https://scholar.google.com/citations?user=RHT03hwAAAAJ&hl=en',
    'https://akhilgkrishnan.github.io',
    'https://facebook.com/akhilmnr',
    'https://instagram.com/akhilgkrishnan',
    'https://in.pinterest.com/akhilgkrishnan/',
    'https://www.threads.net/@akhilgkrishnan',
  ],
  jobTitle: 'Senior Software Developer & Rails Issues Triage Team Member',
  hasOccupation: {
    '@type': 'Occupation',
    name: 'Ruby on Rails Developer',
    occupationLocation: {
      '@type': 'Country',
      name: 'India',
    },
    skills:
      'Ruby on Rails, Ruby, React.js, TypeScript, Rust, Next.js, Node.js, PostgreSQL, Redis, Sidekiq, Elasticsearch, Docker, Kubernetes, AWS, Full Stack Development',
  },
  worksFor: { '@id': SAELOUN_ID },
  memberOf: [
    {
      '@type': 'Organization',
      name: 'Rails Issues Triage Team',
      url: 'https://rubyonrails.org/community',
      description: 'Official Ruby on Rails framework issues triage team',
    },
    {
      '@type': 'Organization',
      name: 'Ruby on Rails Contributors',
      url: 'https://contributors.rubyonrails.org/contributors/akhil-g-krishnan/commits',
      description: 'Official Ruby on Rails framework contributors',
    },
  ],
  alumniOf: {
    '@type': 'EducationalOrganization',
    name: 'Providence College of Engineering',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Chengannur',
      addressRegion: 'Kerala',
      addressCountry: 'IN',
    },
  },
  award: [
    '2nd Place - ActivateCare Hackathon (2023)',
    'First Prize - Quriocity Quiz Competition, Providence College of Engineering (2019)',
    'Third Prize - State Level G-Tec IT Quiz Championship (2017)',
  ],
  knowsAbout: [
    {
      '@type': 'Thing',
      name: 'Ruby on Rails',
      url: 'https://rubyonrails.org',
    },
    {
      '@type': 'Thing',
      name: 'Ruby',
      url: 'https://www.ruby-lang.org',
    },
    {
      '@type': 'Thing',
      name: 'React.js',
      url: 'https://react.dev',
    },
    {
      '@type': 'Thing',
      name: 'TypeScript',
      url: 'https://www.typescriptlang.org',
    },
    {
      '@type': 'Thing',
      name: 'PostgreSQL',
      url: 'https://www.postgresql.org',
    },
    {
      '@type': 'Thing',
      name: 'Rust',
      url: 'https://www.rust-lang.org',
    },
    'Ruby on Rails Core Contributions',
    'Rails Issues Triage',
    'Open Source Development',
    'Next.js',
    'Node.js',
    'Redis',
    'Sidekiq',
    'Elasticsearch',
    'Model Context Protocol (MCP)',
    'Docker',
    'Kubernetes',
    'AWS',
    'Full Stack Development',
    'Software Engineering',
  ],
  knowsLanguage: ['English', 'Malayalam'],
  nationality: {
    '@type': 'Country',
    name: 'India',
  },
  gender: 'Male',
  homeLocation: {
    '@type': 'Place',
    name: 'Kerala, India',
  },
  workLocation: {
    '@type': 'Place',
    name: 'Kerala, India',
  },
  address: {
    '@type': 'PostalAddress',
    addressRegion: 'Kerala',
    addressCountry: 'IN',
  },
};

export const websiteEntity = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: 'Akhil G Krishnan',
  alternateName: [
    'Akhil Krishnan',
    'akhilgkrishnan.me',
    'Akhil G Krishnan Portfolio',
  ],
  description: AppConfig.description,
  headline:
    'Ruby on Rails Developer & Core Contributor from India | Rails Issues Triage Team Member',
  url: `${SITE_URL}/`,
  inLanguage: 'en',
  author: { '@id': PERSON_ID },
  publisher: { '@id': PERSON_ID },
};

// Generate BreadcrumbList schema node
export function generateBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// Generate Article schema node for blog posts
export function generateArticleSchema(article: {
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  datePublished: string;
  dateModified?: string;
  keywords?: string;
  section?: string;
}) {
  return {
    '@type': 'BlogPosting',
    '@id': `${article.url}#article`,
    headline: article.title,
    description: article.description,
    image: article.imageUrl,
    url: article.url,
    inLanguage: 'en',
    datePublished: article.datePublished,
    dateModified: article.dateModified || article.datePublished,
    ...(article.keywords ? { keywords: article.keywords } : {}),
    ...(article.section ? { articleSection: article.section } : {}),
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${article.url}#webpage`,
    },
  };
}

// Generate FAQPage schema node for articles with FAQs
export function generateFaqSchema(url: string, faqs: FaqItem[]) {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

// Build a single unified Schema.org @graph for the current page so Google
// can unambiguously resolve entity relationships for the Knowledge Graph.
export function generatePageJsonLd(options: PageJsonLdOptions) {
  const {
    url,
    title,
    description,
    pageType = 'WebPage',
    breadcrumbs,
    articleSchema,
    faqs,
    itemList,
    includePublication = false,
  } = options;

  const isHome = url === `${SITE_URL}/` || url === SITE_URL;
  let pageId = `${url}#webpage`;
  if (pageType === 'ProfilePage') {
    pageId = isHome ? `${SITE_URL}/#profilepage` : `${url}#profilepage`;
  }

  const breadcrumbId = breadcrumbs ? `${url}#breadcrumb` : undefined;
  const itemListId = itemList ? `${url}#itemlist` : undefined;

  const pageNode: Record<string, unknown> = {
    '@type': pageType,
    '@id': pageId,
    url,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': PERSON_ID },
    primaryImageOfPage: { '@id': PERSON_IMAGE_ID },
  };

  if (pageType === 'ProfilePage') {
    pageNode.mainEntity = { '@id': PERSON_ID };
  } else if (itemListId) {
    pageNode.mainEntity = { '@id': itemListId };
  }

  if (breadcrumbId) {
    pageNode.breadcrumb = { '@id': breadcrumbId };
  }

  const graph: Record<string, unknown>[] = [
    websiteEntity,
    personImageObject,
    saelounOrganization,
    personEntity,
    pageNode,
  ];

  if (includePublication || isHome) {
    graph.push(ieeeScholarlyArticle);
  }

  if (breadcrumbs && breadcrumbId) {
    graph.push({
      '@id': breadcrumbId,
      ...generateBreadcrumbSchema(breadcrumbs),
    });
  }

  if (itemList && itemListId) {
    graph.push({
      '@type': 'ItemList',
      '@id': itemListId,
      name: itemList.name,
      numberOfItems: itemList.items.length,
      itemListElement: itemList.items.map((entry, index) => {
        const listItem: Record<string, unknown> = {
          '@type': entry.type || 'CreativeWork',
          name: entry.name,
        };
        if (entry.type === 'Book') {
          if (entry.bookAuthor) {
            listItem.author = {
              '@type': 'Person',
              name: entry.bookAuthor,
            };
          }
          if (entry.inLanguage) {
            listItem.inLanguage = entry.inLanguage;
          }
        } else {
          listItem.author = { '@id': PERSON_ID };
        }
        if (entry.description) {
          listItem.description = entry.description;
        }
        if (entry.url) {
          listItem.url = entry.url;
        }
        if (entry.datePublished) {
          listItem.datePublished = entry.datePublished;
        }
        if (
          entry.programmingLanguages &&
          entry.programmingLanguages.length > 0
        ) {
          listItem.programmingLanguage = entry.programmingLanguages;
        }
        return {
          '@type': 'ListItem',
          position: index + 1,
          item: listItem,
        };
      }),
    });
  }

  if (articleSchema) {
    graph.push(generateArticleSchema(articleSchema));
  }

  if (faqs && faqs.length > 0) {
    graph.push(generateFaqSchema(url, faqs));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
