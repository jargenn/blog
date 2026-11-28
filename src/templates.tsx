// Based on https://github.com/matklad/matklad.github.io/blob/caf0614156a379abffc4491b46aae8a872ac939f/src/tsx.ts
/** @jsx h */
/** @jsxFrag Fragment */
import { h, Raw, render, VNode } from "./tsx.ts";
import { Post as PostData } from "./Post.ts";
import { FeedEntry as FeedEntryData } from "./blogroll.ts";
import { HtmlString } from "./HtmlString.ts";

const site_url = "https://lautaroacosta.com";
const github_url = "https://github.com/jargenn";
const blurb = "Lautaro's Coppermind";
const site_description =
  "Lautaro Acosta Quintana writes about programming languages, type systems, and backend software engineering.";
const social_image = `${site_url}/assets/social-card.svg`;

// <a href="mailto:me+blog@lautaroacosta.com">
//   <FooterIcon name="email" />
//   Contact
// </a>
export function html_ugly(node: VNode, doctype = "<!DOCTYPE html>"): string {
  return `${doctype}\n${render(node)}`;
}

function Fonts({ fonts }: { fonts: Map<string, string> }) {
  const font = (n: string) => {
    const src = fonts.get(n) ?? `css/${n}`;
    return `/${src}`;
  };
  const atkinsonFaces = (family: string, filenamePrefix: string) => {
    const weights = [
      ["ExtraLight", 200],
      ["Light", 300],
      ["Regular", 400],
      ["Medium", 500],
      ["SemiBold", 600],
      ["Bold", 700],
      ["ExtraBold", 800],
    ] as const;
    return weights.flatMap(([name, weight]) =>
      [false, true].map((italic) => {
        const suffix = `${name}${italic ? "Italic" : ""}.woff2`;
        return `@font-face {
  font-family: "${family}";
  src: url("${font(`${filenamePrefix}-${suffix}`)}") format("woff2");
  font-weight: ${weight};
  font-style: ${italic ? "italic" : "normal"};
  font-display: swap;
}`;
      })
    ).join("\n");
  };
  const style = `
${atkinsonFaces("Atkinson Hyperlegible", "AtkinsonHyperlegibleNext")}
${atkinsonFaces("Atkinson Hyperlegible Mono", "AtkinsonHyperlegibleMono")}
@font-face {
  font-family: "Katagami Sans";
  src: url("${font("KatagamiSans[wght].woff2")}") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "Katagami Sans";
  src: url("${font("KatagamiSans-Italic[wght].woff2")}") format("woff2");
  font-weight: 100 900;
  font-style: italic;
  font-display: swap;
}

@font-face {
  font-family: "Katagami Serif";
  src: url("${font("KatagamiSerif[wght].woff2")}") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "Katagami Serif";
  src: url("${font("KatagamiSerif-Italic[wght].woff2")}") format("woff2");
  font-weight: 100 900;
  font-style: italic;
  font-display: swap;
}
@font-face {
  font-family: 'Iosevka';
  src: url('${font("Iosevka-Regular.woff2")}') format('woff2');
  font-weight: 400;
  font-style: normal;
}

@font-face {
  font-family: 'Cabin';
  src: url('${font("Cabin-Regular.woff2")}') format('woff2');
  font-weight: 400;
  font-style: normal;
}

@font-face {
  font-family: "Cabin";
  src: url("${font("Cabin-Italic.woff2")}") format("woff2");
  font-weight: 400;
  font-style: italic;
}

@font-face {
  font-family: "Cabin";
  src: url("${font("Cabin-Bold.woff2")}") format("woff2");
  font-weight: 700;
  font-style: normal;
}

@font-face {
  font-family: 'Ornaments';
  src: url('${font("ornaments.woff2")}') format('woff2');
  font-display: swap;
}

@font-face {
  font-family: 'et-book';
  src: url('${font("etbookot-roman-webfont.woff2")}') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}


@font-face {
  font-family: 'et-book';
  src: url('${font("etbookot-italic-webfont.woff2")}') format('woff2');
  font-weight: 400;
  font-style: italic;
  font-display: swap;
}

@font-face {
  font-family: 'et-book';
  src: url('${font("etbookot-bold-webfont.woff2")}') format('woff2');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}`;
  return (
    <style>
      <Raw unsafe={style} />
    </style>
  );
}

function Base(
  {
    children,
    description,
    title,
    path,
    extra_css,
    date,
    src,
    bundled_css,
    bundled_js,
    fonts,
    schema_type = "WebPage",
    image = social_image,
    noindex = false,
  }: {
    children?: VNode[];
    src: string;
    title: string;
    path: string;
    description: string;
    date?: string;
    extra_css?: string;
    bundled_css: string;
    bundled_js: string;
    fonts: Map<string, string>;
    schema_type?: "WebPage" | "Article" | "Person" | "CollectionPage";
    image?: string;
    noindex?: boolean;
  },
) {
  const def_title = date ? `${title} - Lautaro Acosta Quintana` : title;
  const post_url = `${site_url}${path}`;
  const page_url = `${github_url}/blog/edit/master${src}`;
  const json_ld = schema_type === "Article"
    ? {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description,
      datePublished: date,
      author: { "@type": "Person", name: "Lautaro Acosta Quintana", url: site_url },
      url: post_url,
      mainEntityOfPage: { "@type": "WebPage", "@id": post_url },
    }
    : schema_type === "Person"
    ? {
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Lautaro Acosta Quintana",
      url: site_url,
      description,
      sameAs: [github_url, "https://linkedin.com/in/lautaro-acosta-quintana"],
    }
    : {
      "@context": "https://schema.org",
      "@type": schema_type,
      name: title,
      description,
      url: post_url,
      isPartOf: { "@type": "WebSite", name: "Lautaro Acosta Quintana", url: site_url },
    };

  return (
    <html lang="en-US">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{def_title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={post_url} />
        {noindex && <meta name="robots" content="noindex,follow" />}

        <meta property="og:type" content={date ? "article" : "website"} />
        <meta property="og:title" content={def_title} />
        <meta property="og:image" content={image} />
        <meta property="og:image:width" content="1260" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en-us" />
        <meta property="og:url" content={`${site_url}${path}`} />
        <meta property="og:description" content={description} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={def_title} />
        <meta name="twitter:image" content={image} />

        <meta name="twitter:description" content={description} />

        {date && <meta property="article:published_time" content={date} />}
        <meta name="author" content="Lautaro Acosta Quintana" />

        {
          // <link
          //   rel="icon"
          //   href="https://cdn.lautaroacosta.com/favicon.png"
          //   type="image/png"
          // />
          // <link
          //   rel="icon"
          //   href="https://cdn.lautaroacosta.com/favicon.svg"
          //   type="image/svg+xml"
          // />
        }
        <link
          rel="alternate"
          type="application/rss+xml"
          title="blog"
          href={`${site_url}/feed.xml`}
        />
        <script>
          <Raw unsafe={`(() => {
            let theme = window.matchMedia("(prefers-color-scheme: dark)").matches
              ? "dark"
              : "light";
            try {
              const saved = window.localStorage.getItem("reading-theme");
              if (saved === "light" || saved === "dark") theme = saved;
            } catch {
              // Use the system theme when storage is unavailable.
            }
            document.documentElement.dataset.theme = theme;
          })();`} />
        </script>
        <Fonts fonts={fonts} />
        <link rel="stylesheet" href={`${bundled_css}`} />
        {extra_css && <link rel="stylesheet" href={`${extra_css}`} />}
        <script
          defer
          src="https://cdn.jsdelivr.net/npm/@arborium/arborium@1/dist/arborium.iife.js"
          data-manual
          data-cdn="unpkg"
        >
        </script>
        <script defer src={`${bundled_js}`}></script>
        <script type="application/ld+json">
          <Raw unsafe={JSON.stringify(json_ld)} />
        </script>
      </head>
      <body>
        <a class="skip-link" href="#main-content">Skip to content</a>
        <div class="theme-wave-overlay" aria-hidden="true"></div>
        <header>
          <nav aria-label="Main">
            <a class="title" href="/" aria-label="Home">
              <span class="site-name">
                Lautaro
                <br />
                Acosta Quintana
              </span>
            </a>
            <a class="nav-link" href="/about.html">
              <span>About</span>
              <span class="nav-link-bold" aria-hidden="true">About</span>
            </a>
            <a class="nav-link" href="/writing.html">
              <span>Writing</span>
              <span class="nav-link-bold" aria-hidden="true">Writing</span>
            </a>
            <a class="nav-link" href="/blogroll.html">
              <span>Blogroll</span>
              <span class="nav-link-bold" aria-hidden="true">Blogroll</span>
            </a>
            <a class="nav-link" href="/links.html">
              <span>Links</span>
              <span class="nav-link-bold" aria-hidden="true">Links</span>
            </a>
          </nav>
        </header>

        <details class="reading-preferences">
          <summary>Reading config</summary>
          <div class="reading-preferences-controls">
            <label>
              Line spacing <output data-reading-display="lineHeight">1.8</output>
              <input
                type="range"
                name="text-line-height"
                data-reading-preference="lineHeight"
                min="1"
                max="3"
                step="0.05"
                value="1.8"
              />
            </label>
            <label>
              Font size <output data-reading-display="fontSize">1.1rem</output>
              <input
                type="range"
                name="text-font-size"
                data-reading-preference="fontSize"
                min="0.8"
                max="1.6"
                step="0.05"
                value="1.1"
              />
            </label>
            <label>
              Font
              <select name="font" data-reading-preference="font">
                <option value="et-book">ET Book</option>
                <option value="cabin">Cabin</option>
                <option value="atkinson">Atkinson Hyperlegible</option>
                <option value="katagami-sans">Katagami Sans</option>
                <option value="katagami-serif">Katagami Serif</option>
                <option value="system">System</option>
              </select>
            </label>
            <div class="reading-preferences-toggles">
              <button
                type="button"
                data-reading-preference="contrast"
                role="switch"
                aria-checked="false"
                aria-label="Toggle high contrast"
              >
                <span>High contrast</span>
                <span class="theme-switch-track" aria-hidden="true">
                  <span class="theme-switch-thumb"></span>
                </span>
              </button>
              <button
                type="button"
                data-reading-preference="animations"
                role="switch"
                aria-checked="true"
                aria-label="Toggle animations"
              >
                <span>Animations</span>
                <span class="theme-switch-track" aria-hidden="true">
                  <span class="theme-switch-thumb"></span>
                </span>
              </button>
              <button
                type="button"
                data-theme-toggle
                role="switch"
                aria-checked="false"
                aria-label="Switch to dark mode"
              >
                <span data-theme-toggle-label>Dark mode</span>
                <span class="theme-switch-track" aria-hidden="true">
                  <span class="theme-switch-thumb"></span>
                </span>
              </button>
            </div>
            <button class="reading-preferences-reset" type="button">
              Reset
            </button>
          </div>
        </details>

        <main id="main-content">
          {children}
        </main>

        <footer>
          <p class="footer-links">
            <a href={page_url}>
              <FooterIcon name="edit" />
            </a>

            <a href="/feed.xml">
              <FooterIcon name="rss" />
            </a>

            <a href="https://linkedin.com/in/lautaro-acosta-quintana">
              <FooterIcon name="linkedin" />
            </a>

            <a href="mailto:me@lautaroacosta.com">
              <FooterIcon name="email" />
            </a>

            <a href={github_url}>
              <FooterIcon name="github" />
            </a>
          </p>
          <p class="copyr">
            © 2026 Lautaro Acosta Quintana.
            <a class="emphasis statement" href="/ai_transparency.html">
              AI Transparency
            </a>
          </p>
          <p class="credit">
            Icons by <a href="https://simpleicons.org">Simple Icons</a>{" "}
            - All the content is licensed under{" "}
            <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
              CC BY-NC-SA 4.0
            </a>.
          </p>
        </footer>
      </body>
    </html>
  );
}

function FooterIcon({ name }: { name: string }) {
  const labels: Record<string, string> = {
    rss: "RSS",
    email: "Email",
    linkedin: "LinkedIn",
    github: "GitHub",
    fixes: "Suggest fixes",
  };
  const simple_icons: Record<string, string> = {
    github: "github",
    rss: "rss",
    linkedin: "linkedin",
    email: "maildotru",
  };
  const src = simple_icons[name];
  if (src) {
    return (
      <img
        role="img"
        alt={labels[name] ?? name}
        src={`https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${src}.svg`}
      />
    );
  }
  return (
    <svg role="img" aria-label={labels[name] ?? name}>
      <title>{labels[name] ?? name}</title>
      <use href={`/assets/icons.svg#${name}`} />
    </svg>
  );
}

export function Page(
  name: string,
  src: string,
  content: HtmlString,
  css: string,
  js: string,
  fonts: Map<string, string>,
) {
  const pageTitle = {
    "": "About",
    about: "About",
    links: "Links",
    reading: "Reading",
    "404": "Page not found",
    ai_transparency: "AI Transparency",
    style_guidelines: "Style Guidelines",
  }[name] ?? name;
  const descriptions: Record<string, string> = {
    "": site_description,
    about: site_description,
    links: "A collection of links and resources Lautaro Acosta Quintana recommends.",
    reading: "Books and articles Lautaro Acosta Quintana has read or is reading.",
    ai_transparency: "How Lautaro Acosta Quintana uses AI in his writing and software work.",
    style_guidelines: "Writing and style guidelines for Lautaro Acosta Quintana's site.",
  };

  return (
    <Base
      path={name && name !== "about" ? `/${name}.html` : "/"}
      title={`${pageTitle} - Lautaro Acosta Quintana`}
      src={src}
      description={descriptions[name] ?? site_description}
      schema_type={name === "" || name === "about" ? "Person" : "WebPage"}
      noindex={name === "404"}
      bundled_css={css}
      bundled_js={js}
      fonts={fonts}
    >
      <div class="normal-layout">
        <Raw unsafe={content.value} />
      </div>
    </Base>
  );
}

export function BlogRoll(
  { posts, preamble, updatedAt }: {
    posts: FeedEntryData[];
    preamble: HtmlString;
    updatedAt: Date;
  },
  css: string,
  js: string,
  fonts: Map<string, string>,
) {
  function get_domain(url: string): string {
    try {
      return new URL(url).host;
    } catch (err) {
      console.error(`Invalid URL: ${url}`);
      throw err;
    }
  }

  posts.sort((p1, p2) => p2.date.getTime() - p1.date.getTime());

  const list_items = posts.map((post) => {
    const domain = get_domain(post.url);
    const favicon = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;

    return (
      <li>
        <h2>
          <img
            class="link-favicon"
            src={favicon}
            width="16"
            height="16"
            loading="lazy"
            alt=""
          />
          <a href={post.url}>{post.title}</a>
        </h2>
        <div class="blogroll-metadata">
          <Time date={post.date} />
          <p>- {domain}</p>
        </div>
      </li>
    );
  });

  return (
    <Base
      path="/blogroll.html"
      title="Blogroll - Lautaro Acosta Quintana"
      description="A curated blogroll of programming and software engineering writing, maintained by Lautaro Acosta Quintana."
      src="/src/templates.tsx"
      bundled_css={css}
      bundled_js={js}
      fonts={fonts}
    >
      <div class="normal-layout">
        <h1>Blogroll</h1>
        <Raw unsafe={preamble.value} />
        <p class="blogroll-updated">
          Last updated at:{" "}
          <time datetime={updatedAt.toISOString()}>
            {updatedAt.toLocaleString("en-GB", {
              timeZone: "America/Argentina/Buenos_Aires",
              dateStyle: "medium",
              timeStyle: "short",
            })} UTC−3
          </time>
        </p>
        <ul class="blogroll">
          {list_items}
        </ul>
      </div>
    </Base>
  );
}

export function PostList(
  { posts, title, latest, showTags = true }: {
    posts: PostData[];
    title?: string;
    latest?: boolean;
    showTags?: boolean;
  },
  css: string,
  js: string,
  fonts: Map<string, string>,
) {
  const list_items = posts.map((post, idx) => {
    const tags = post.tags.map((tag, tagIndex) => {
      const tag_slug = tag
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-");

      return (
        <a class="tag" href={`/t/${tag_slug}.html`}>
          {tagIndex > 0 ? "; " : ""}
          {tag}
        </a>
      );
    });

    return (
      <li class={(latest && idx === 0) ? "latest-post" : ""}>
        <div class="post-heading">
          <Time className="meta-row" date={post.iso_date} />
          <div class="post-content">
            <h2>
              <a class="post-title" href={post.path} rel="noopener">
                {post.title}
              </a>
            </h2>
            {showTags && (
              <div class="tags">
                <span aria-hidden="true">[</span>
                {tags}
                <span aria-hidden="true">]</span>
              </div>
            )}
          </div>
        </div>
      </li>
    );
  });

  return (
    <Base
      path={title === "Writing" ? "/writing.html" : `/t/${title?.toLowerCase().trim().replace(/\s+/g, "-")}.html`}
      title={`${title || "Writing"} - Lautaro Acosta Quintana`}
      description={title === "Writing"
        ? `Articles by Lautaro Acosta Quintana about programming languages, type systems, and backend engineering.`
        : `Articles about ${title}, written by Lautaro Acosta Quintana.`}
      schema_type="CollectionPage"
      src="/src/templates.tsx"
      bundled_css={css}
      bundled_js={js}
      fonts={fonts}
    >
      <div class="normal-layout">
        {title && <h1>{title}</h1>}
        <ul class="post-list">
          {list_items}
        </ul>
      </div>
    </Base>
  );
}

const draft_wall = () => {
  return (
    <div>
      <div class="card draftwall">
        <h2>This article is still a draft!</h2>
        <div class="card-body">
          <p>
            I'm still iterating on the article, polishing or adding new
            sections! You can search for another article to read{" "}
            <a href="/">here</a>.
          </p>
          <p>
            Check back on this article in a week!
          </p>
        </div>
      </div>
      <div class="draftwall-after">
        <p>
          Donec ut lacinia sapien, ut suscipit est. Proin fermentum, libero
          vitae suscipit consequat, nulla sem iaculis massa, ut maximus sem
          nulla ut enim. Duis rhoncus est tincidunt turpis convallis cursus.
          Pellentesque congue risus eu metus convallis euismod. Mauris nec
          rhoncus tortor, et pulvinar enim. Maecenas fringilla urna eu sodales
          ornare. Sed blandit nibh sapien, eu lobortis felis tristique in.
          Aliquam erat leo, ullamcorper eget libero sed, ullamcorper tempor
          nisl. Vestibulum rutrum, velit quis consequat consequat, tellus ligula
          ornare nisi, ut suscipit risus sem vitae orci. Fusce pulvinar risus
          vitae lectus ullamcorper, in interdum enim cursus.
        </p>

        <p>
          Donec urna tortor, auctor a porttitor in, tempor sed tellus. Phasellus
          scelerisque augue at dictum vestibulum. Vivamus facilisis justo mi, id
          fringilla sem lacinia et. Suspendisse ultricies scelerisque felis
          venenatis aliquet. Sed mollis et diam malesuada pharetra. Pellentesque
          quam tellus, maximus ac risus ut, scelerisque auctor dolor. Proin id
          massa non felis lobortis fermentum. Praesent rutrum gravida massa, et
          ornare lorem tincidunt eu. Fusce ac purus dui. Nunc tristique ante id
          quam posuere aliquam. Fusce hendrerit dolor libero, quis viverra leo
          porta vel. Maecenas eleifend iaculis nulla, et tempus nulla rutrum ut.
          Aenean leo leo, dapibus ut vestibulum ac, viverra ultrices leo.
        </p>

        <p>
          Curabitur pulvinar, leo non ultricies eleifend, orci ipsum faucibus
          tellus, iaculis auctor sem orci sed est. Integer rhoncus velit nisi,
          in sagittis ante tincidunt vel. Proin accumsan mauris non augue
          viverra malesuada. Curabitur id dui ut orci venenatis finibus sit amet
          ac libero. Fusce tempus ligula in leo malesuada venenatis. Donec elit
          diam, tempor ac diam cursus, elementum tincidunt risus. In ullamcorper
          ante nibh, ut venenatis nisi facilisis sodales. Suspendisse finibus
          dapibus nunc, nec commodo enim auctor eu. Interdum et malesuada fames
          ac ante ipsum primis in faucibus. Vivamus nec pulvinar sem. Nulla et
          cursus purus. Aliquam commodo elementum libero in vehicula. Ut sit
          amet feugiat justo. Mauris mollis condimentum ipsum at porttitor. Cras
          sed semper diam. Sed posuere aliquet arcu interdum venenatis.
        </p>
      </div>
    </div>
  );
};

export function Post(
  { post }: { post: PostData },
  css: string,
  js: string,
  fonts: Map<string, string>,
) {
  return (
    <Base
      src={post.src}
      title={post.title}
      path={post.path}
      date={post.iso_date.toISOString()}
      description={post.abstract}
      schema_type="Article"
      noindex={post.stage !== "finished"}
      bundled_css={css}
      bundled_js={js}
      fonts={fonts}
    >
      <div class="post-layout">
        <article>
          <div class="article-body">
            <Raw unsafe={post.content.value} />
          </div>
          {post.stage === "draft" ? draft_wall() : ""}
          <p class="meta-links">
            ({" "}
            <a
              class="emphasis"
              href={`${github_url}/blog/commits/master${post.src}`}
            >
              revision history
            </a>{" "}
            )
          </p>
        </article>
      </div>
    </Base>
  );
}

function Time(
  { date, className = undefined }: { date: Date; className?: string },
) {
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = date.getUTCFullYear();
  const human = `${day}-${month}-${year}`;
  const machine = yyyy_mm_dd(date);
  return <time class={className} datetime={machine}>{human}</time>;
}
function yyyy_mm_dd(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function time_html(date: Date, className: string) {
  return render(<Time date={date} className={className} />);
}

export function feed_xml(posts: PostData[]): string {
  return html_ugly(
    Feed({ posts }),
    `<?xml version="1.0" encoding="utf-8"?>`,
  );
}

function Feed({ posts }: { posts: PostData[] }) {
  const entries = posts.slice(0, 10).map((post) => FeedEntry({ post }));

  return (
    <feed xmlns="http://www.w3.org/2005/Atom">
      <link
        href={`${site_url}/feed.xml`}
        rel="self"
        type="application/atom+xml"
      />
      <link href={site_url} rel="alternate" type="text/html" />
      <updated>{new Date().toISOString()}</updated>
      <id>{`${site_url}/feed.xml`}</id>
      <title type="html">{blurb}</title>
      <subtitle>{blurb}</subtitle>
      <author>
        <name>Lautaro Acosta Quintana</name>
      </author>
      {entries}
    </feed>
  );
}

function FeedEntry({ post }: { post: PostData }) {
  return (
    <entry>
      <title type="text">{post.title}</title>
      <link
        href={`${site_url}${post.path}`}
        rel="alternate"
        type="text/html"
        title={post.title}
      />
      <published>{yyyy_mm_dd(post.iso_date)}T00:00:00+00:00</published>
      <updated>{yyyy_mm_dd(post.iso_date)}T00:00:00+00:00</updated>
      <id>{`${site_url}${post.path.replace(".html", "")}`}</id>
      <author>
        <name>Lautaro Acosta Quintana</name>
      </author>
      <content type="html" xml:base={`${site_url}${post.path}`}>
        <Raw unsafe={`<![CDATA[${post.content.value}]]>`} />
      </content>
    </entry>
  );
}
