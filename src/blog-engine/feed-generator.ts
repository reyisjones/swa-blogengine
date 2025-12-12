import type { BlogPost, BlogConfig } from './types';

export class FeedGenerator {
  private config: BlogConfig;

  constructor(config: BlogConfig) {
    this.config = config;
  }

  /**
   * Generate RSS 2.0 feed
   */
  generateRSS(posts: BlogPost[], limit: number = 20): string {
    const feedPosts = posts.slice(0, limit);
    const lastBuildDate = feedPosts.length > 0 ? feedPosts[0].date : new Date();

    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" 
     xmlns:atom="http://www.w3.org/2005/Atom"
     xmlns:content="http://purl.org/rss/1.0/modules/content/"
     xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${this.escapeXml(this.config.title)}</title>
    <link>${this.config.url}</link>
    <description>${this.escapeXml(this.config.description)}</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate.toUTCString()}</lastBuildDate>
    <atom:link href="${this.config.url}/feed.xml" rel="self" type="application/rss+xml"/>
    <generator>Azure SWA Blog Engine</generator>
${feedPosts.map(post => this.generateRSSItem(post)).join('\n')}
  </channel>
</rss>`;
  }

  /**
   * Generate RSS item
   */
  private generateRSSItem(post: BlogPost): string {
    const postUrl = `${this.config.url}/blog/${post.slug}`;
    const pubDate = post.date.toUTCString();

    return `    <item>
      <title>${this.escapeXml(post.title)}</title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      <description>${this.escapeXml(post.description)}</description>
      <content:encoded><![CDATA[${post.content}]]></content:encoded>
      <dc:creator>${this.escapeXml(post.author)}</dc:creator>
      <pubDate>${pubDate}</pubDate>
${post.categories.map(cat => `      <category>${this.escapeXml(cat)}</category>`).join('\n')}
${post.tags.map(tag => `      <category domain="tag">${this.escapeXml(tag)}</category>`).join('\n')}
    </item>`;
  }

  /**
   * Generate Atom 1.0 feed
   */
  generateAtom(posts: BlogPost[], limit: number = 20): string {
    const feedPosts = posts.slice(0, limit);
    const updated = feedPosts.length > 0 ? feedPosts[0].date : new Date();

    return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${this.escapeXml(this.config.title)}</title>
  <link href="${this.config.url}"/>
  <link href="${this.config.url}/feed.atom" rel="self" type="application/atom+xml"/>
  <updated>${updated.toISOString()}</updated>
  <id>${this.config.url}/</id>
  <subtitle>${this.escapeXml(this.config.description)}</subtitle>
  <generator>Azure SWA Blog Engine</generator>
  <author>
    <name>${this.escapeXml(this.config.author)}</name>
  </author>
${feedPosts.map(post => this.generateAtomEntry(post)).join('\n')}
</feed>`;
  }

  /**
   * Generate Atom entry
   */
  private generateAtomEntry(post: BlogPost): string {
    const postUrl = `${this.config.url}/blog/${post.slug}`;
    const published = post.date.toISOString();
    const updated = post.updated ? post.updated.toISOString() : published;

    return `  <entry>
    <title>${this.escapeXml(post.title)}</title>
    <link href="${postUrl}"/>
    <id>${postUrl}</id>
    <published>${published}</published>
    <updated>${updated}</updated>
    <summary>${this.escapeXml(post.description)}</summary>
    <content type="html"><![CDATA[${post.content}]]></content>
    <author>
      <name>${this.escapeXml(post.author)}</name>
    </author>
${post.categories.map(cat => `    <category term="${this.escapeXml(cat)}"/>`).join('\n')}
${post.tags.map(tag => `    <category term="${this.escapeXml(tag)}" scheme="tag"/>`).join('\n')}
  </entry>`;
  }

  /**
   * Generate JSON Feed 1.1
   */
  generateJSON(posts: BlogPost[], limit: number = 20): string {
    const feedPosts = posts.slice(0, limit);

    const feed = {
      version: 'https://jsonfeed.org/version/1.1',
      title: this.config.title,
      home_page_url: this.config.url,
      feed_url: `${this.config.url}/feed.json`,
      description: this.config.description,
      author: {
        name: this.config.author,
      },
      items: feedPosts.map(post => this.generateJSONItem(post)),
    };

    return JSON.stringify(feed, null, 2);
  }

  /**
   * Generate JSON Feed item
   */
  private generateJSONItem(post: BlogPost) {
    const postUrl = `${this.config.url}/blog/${post.slug}`;

    return {
      id: postUrl,
      url: postUrl,
      title: post.title,
      content_html: post.content,
      summary: post.description,
      date_published: post.date.toISOString(),
      date_modified: post.updated ? post.updated.toISOString() : post.date.toISOString(),
      author: {
        name: post.author,
      },
      tags: [...post.categories, ...post.tags],
      image: post.coverImage,
    };
  }

  /**
   * Escape XML special characters
   */
  private escapeXml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}

export function createFeedGenerator(config: BlogConfig): FeedGenerator {
  return new FeedGenerator(config);
}
