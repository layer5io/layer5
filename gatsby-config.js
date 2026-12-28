/* eslint-env node */

const {
  DEFAULT_LITE_BUILD_PROFILE,
  getBlogYearFilter,
  getExcludedCollections,
  isFullSiteBuild,
} = require("./src/utils/build-collections");
const { createNetlifyHeaders } = require("./src/utils/cache-headers");
const rehypeFixDomNesting = require("./rehype-fix-dom-nesting");

const isDevelopment = process.env.NODE_ENV === "development";
const isProduction = process.env.NODE_ENV === "production";
const isPreviewBuild = process.env.GATSBY_PREVIEW === "true";
const siteOrigin = (process.env.GATSBY_SITE_URL || "https://layer5.io").replace(
  /\/$/,
  "",
);
const rawPrefix = process.env.PATH_PREFIX;
const pathPrefix =
  rawPrefix && String(rawPrefix).trim().length
    ? `/${String(rawPrefix).replace(/^\/+|\/+$/g, "")}`
    : "";

const siteRootUrl = `${siteOrigin}${pathPrefix}`.replace(/\/$/, "");
const shouldBuildFullSite = isFullSiteBuild();
const isLiteDevBuild = isDevelopment && !shouldBuildFullSite;
const excludedCollections = getExcludedCollections({
  isFullSiteBuild: shouldBuildFullSite,
});
const blogYearFilter = getBlogYearFilter({
  isFullSiteBuild: shouldBuildFullSite,
  excludedCollections,
});
const collectionIgnoreGlobs = [
  ...excludedCollections.map((name) => `**/${name}/**`),
  ...blogYearFilter.ignoreGlobs,
];
const devFlags = isDevelopment
  ? {
      PARALLEL_SOURCING: false,
      PRESERVE_FILE_DOWNLOAD_CACHE: true,
    }
  : {};
console.info(`Build Environment: "${process.env.NODE_ENV}"`);
collectionIgnoreGlobs.length > 0
  ? console.info(
      `Build Scope excludes (${process.env.LITE_BUILD_PROFILE || DEFAULT_LITE_BUILD_PROFILE}): ${excludedCollections.join(", ")}`,
    )
  : console.info("Build Scope includes all collections");
if (blogYearFilter.years.length > 0) {
  console.info(
    `Build Scope blog years (BLOG_YEAR): ${blogYearFilter.years.join(", ")}`,
  );
} else if (blogYearFilter.inactiveReason) {
  console.warn(
    `BLOG_YEAR=${process.env.BLOG_YEAR} ignored: ${blogYearFilter.inactiveReason}`,
  );
}
module.exports = {
  ...(pathPrefix != null ? { pathPrefix } : {}),
  siteMetadata: {
    title: "Layer5 - Expect more from your infrastructure",
    description:
      "Expect more from your infrastructure. Cloud native, open source software for your internal development platforms, your DevOps, platform engineering and site reliability engineering teams. Less finger-pointing and more collaborating. Allowing developers to focus on business logic, not infrastructure concerns. Empowering operators to confidently run modern infrastructure.",
    author: "Layer5 Authors",
    permalink: siteRootUrl,
    siteUrl: siteRootUrl,
    image: "/images/layer5-gradient.webp",
    twitterUsername: "@layer5",
  },
  flags: {
    FAST_DEV: false,
    DEV_SSR: false,
    PARALLEL_SOURCING: false, // Disabled to avoid build instability and excessive resource usage in CI; re-evaluate after Gatsby/infra upgrades
    ...devFlags,
  },
  trailingSlash: "never",
  plugins: [
    {
      resolve: "gatsby-plugin-netlify",
      options: {
        headers: createNetlifyHeaders(),
        mergeSecurityHeaders: true,
        mergeCachingHeaders: false,
      },
    },
    ...(process.env.ANALYZE_BUNDLE
      ? [
          {
            resolve: "gatsby-plugin-webpack-bundle-analyser-v2",
            options: {
              // A static report and stats file can be shared and compared
              // between builds. Paths are relative to public/, so both land in
              // .bundle-analysis/ at the repository root and are never deployed.
              analyzerMode: "static",
              openAnalyzer: false,
              reportFilename: "../.bundle-analysis/report.html",
              generateStatsFile: true,
              statsFilename: "../.bundle-analysis/stats.json",
              // webpack's full stats for this site exceed a gigabyte. Keep only
              // what webpack-bundle-analyzer reads back, cached entries
              // included because Gatsby reuses webpack's persistent cache.
              statsOptions: {
                all: false,
                assets: true,
                cachedAssets: true,
                cachedModules: true,
                children: true,
                chunks: true,
                chunkModules: true,
                dependentModules: true,
                depth: true,
                entrypoints: true,
                ids: true,
                nestedModules: true,
              },
            },
          },
        ]
      : []),
    ...(process.env.PERF_BUDGETS ? ["gatsby-plugin-perf-budgets"] : []),
    {
      resolve: "gatsby-plugin-sitemap",
      options: {
        query: `
        {
          allSitePage {
            nodes {
              path
              matchPath
            }
          }
          site {
            siteMetadata {
              siteUrl
              }
          }
        }
      `,
        resolvePages: ({ allSitePage: { nodes: allPages } }) => {
          return allPages.map((page) => {
            return { ...page };
          });
        },
        serialize: ({ path, matchPath }) => {
          let url = matchPath ? matchPath : path;
          url = url.startsWith("/") ? url : `/${url}`;
          return {
            url: url,
            changefreq: "daily",
            priority: 0.7,
          };
        },
      },
    },
    {
      resolve: "gatsby-plugin-svgr",
      options: {
        svgo: true,
        svgoConfig: {
          plugins: [
            "prefixIds",
            "removeDimensions",
            {
              name: "preset-default",
              params: {
                overrides: {
                  // or disable plugins
                  inlineStyles: false,
                  cleanupIds: false,
                  removeViewBox: false,
                },
              },
            },
          ],
        },
      },
    },
    // Start of Production-only Plugins
    ...(isProduction
      ? [
          {
            resolve: "gatsby-plugin-feed",
            options: {
              // Lightweight global query - only site metadata
              query: `
          {
            site {
              siteMetadata {
                title
                description
                siteUrl
                site_url: siteUrl
              }
            }
          }
        `,
              feeds: [
                // FEED 1: News - individual query per feed
                {
                  output: "/news/feed.xml",
                  title: "Layer5 News",
                  query: `
              {
                site {
                  siteMetadata {
                    title
                    siteUrl
                  }
                }
                allMdx(
                  sort: {frontmatter: {date: DESC}}
                  limit: 20
                  filter: {
                    frontmatter: { published: { eq: true } }
                    fields: { collection: { eq: "news" } }
                  }
                ) {
                  nodes {
                    excerpt
                    frontmatter {
                      title
                      author
                      description
                      date
                      thumbnail {
                        publicURL
                      }
                    }
                    fields {
                      slug
                    }
                  }
                }
              }
            `,
                  serialize: ({ query: { site, allMdx } }) => {
                    return allMdx.nodes.map((node) => {
                      return Object.assign({}, node.frontmatter, {
                        title: node.frontmatter.title,
                        author: node.frontmatter.author,
                        description: node.frontmatter.description,
                        date: node.frontmatter.date,
                        url: site.siteMetadata.siteUrl + node.fields.slug,
                        guid: site.siteMetadata.siteUrl + node.fields.slug,
                        enclosure: node.frontmatter.thumbnail && {
                          url:
                            site.siteMetadata.siteUrl +
                            node.frontmatter.thumbnail.publicURL,
                        },
                        custom_elements: [{ "content:encoded": node.excerpt }],
                      });
                    });
                  },
                },
                // FEED 2: Resources - individual query
                //   {
                //     output: "/resources/feed.xml",
                //     title: "Layer5 Resources",
                //     query: `
                //   {
                //     site {
                //       siteMetadata {
                //         title
                //         siteUrl
                //       }
                //     }
                //     allMdx(
                //       sort: {frontmatter: {date: DESC}}
                //       limit: 20
                //       filter: {
                //         frontmatter: { published: { eq: true } }
                //         fields: { collection: { eq: "resources" } }
                //       }
                //     ) {
                //       nodes {
                //         excerpt
                //         frontmatter {
                //           title
                //           author
                //           description
                //           date
                //           thumbnail {
                //             publicURL
                //           }
                //         }
                //         fields {
                //           slug
                //         }
                //       }
                //     }
                //   }
                // `,
                //     serialize: ({ query: { site, allMdx } }) => {
                //       return allMdx.nodes.map((node) => {
                //         return Object.assign({}, node.frontmatter, {
                //           title: node.frontmatter.title,
                //           author: node.frontmatter.author,
                //           description: node.frontmatter.description,
                //           date: node.frontmatter.date,
                //           url: site.siteMetadata.siteUrl + node.fields.slug,
                //           guid: site.siteMetadata.siteUrl + node.fields.slug,
                //           enclosure: node.frontmatter.thumbnail && {
                //             url: site.siteMetadata.siteUrl + node.frontmatter.thumbnail.publicURL,
                //           },
                //           custom_elements: [{ "content:encoded": node.excerpt }],
                //         });
                //       });
                //     },
                //   },
                // FEED 3: Meshery Community - targeted query with filters
                {
                  output: "/meshery-community-feed.xml",
                  title: "Meshery RSSFeed",
                  query: `
              {
                site {
                  siteMetadata {
                    title
                    siteUrl
                  }
                }
                allMdx(
                  sort: {fields: {dateForSort: DESC}}
                  filter: {
                    frontmatter: {
                      published: { eq: true }
                    }
                    fields: { collection: { in: ["blog", "resources", "news", "events"] } }
                  }
                ) {
                  nodes {
                    excerpt
                    frontmatter {
                      title
                      author
                      description
                      subtitle
                      date
                      type
                      category
                      tags
                      thumbnail {
                        publicURL
                      }
                    }
                    fields {
                      slug
                      collection
                    }
                  }
                }
              }
            `,
                  serialize: ({ query: { site, allMdx } }) => {
                    const targetTags = ["Community", "Meshery", "mesheryctl"];
                    const targetCategories = [
                      "Meshery",
                      "Announcements",
                      "Events",
                    ];

                    return allMdx.nodes
                      .filter((node) => {
                        const isEvent = node.fields.collection === "events";
                        const hasCategory =
                          node.frontmatter.category &&
                          targetCategories.includes(node.frontmatter.category);
                        const hasTag =
                          node.frontmatter.tags &&
                          node.frontmatter.tags.some((t) =>
                            targetTags.includes(t),
                          );
                        return isEvent || (hasCategory && hasTag);
                      })
                      .slice(0, 30)
                      .map((node) => {
                        return Object.assign({}, node.frontmatter, {
                          title: node.frontmatter.title,
                          author: node.frontmatter.author,
                          description:
                            node.frontmatter.description ||
                            node.frontmatter.subtitle,
                          date: node.frontmatter.date,
                          url: site.siteMetadata.siteUrl + node.fields.slug,
                          guid: site.siteMetadata.siteUrl + node.fields.slug,
                          enclosure: node.frontmatter.thumbnail && {
                            url:
                              site.siteMetadata.siteUrl +
                              node.frontmatter.thumbnail.publicURL,
                          },
                          custom_elements: [
                            { "content:encoded": node.excerpt },
                            { "content:type": node.frontmatter.type },
                            { "content:category": node.frontmatter.category },
                            {
                              "content:tags":
                                node.frontmatter.tags?.join(", ") || "",
                            },
                          ],
                        });
                      });
                  },
                },
                // FEED 4: Blog - individual query
                {
                  output: "/blog/feed.xml",
                  title: "Layer5 Blog",
                  query: `
              {
                site {
                  siteMetadata {
                    title
                    siteUrl
                  }
                }
                allMdx(
                  sort: {fields: {dateForSort: DESC}}
                  limit: 20
                  filter: {
                    frontmatter: { published: { eq: true } }
                    fields: { collection: { eq: "blog" } }
                  }
                ) {
                  nodes {
                    excerpt
                    frontmatter {
                      title
                      author
                      description
                      date
                      thumbnail {
                        publicURL
                      }
                    }
                    fields {
                      slug
                    }
                  }
                }
              }
            `,
                  serialize: ({ query: { site, allMdx } }) => {
                    return allMdx.nodes.map((node) => {
                      return Object.assign({}, node.frontmatter, {
                        title: node.frontmatter.title,
                        author: node.frontmatter.author,
                        description: node.frontmatter.description,
                        date: node.frontmatter.date,
                        url: site.siteMetadata.siteUrl + node.fields.slug,
                        guid: site.siteMetadata.siteUrl + node.fields.slug,
                        enclosure: node.frontmatter.thumbnail && {
                          url:
                            site.siteMetadata.siteUrl +
                            node.frontmatter.thumbnail.publicURL,
                        },
                        custom_elements: [{ "content:encoded": node.excerpt }],
                      });
                    });
                  },
                },
                // FEED 5: Events - individual query
                {
                  output: "/events/feed.xml",
                  title: "Layer5 Events",
                  query: `
              {
                site {
                  siteMetadata {
                    title
                    siteUrl
                  }
                }
                allMdx(
                  sort: {frontmatter: {date: DESC}}
                  limit: 20
                  filter: {
                    frontmatter: { published: { eq: true } }
                    fields: { collection: { eq: "events" } }
                  }
                ) {
                  nodes {
                    excerpt
                    frontmatter {
                      title
                      author
                      description
                      date
                      thumbnail {
                        publicURL
                      }
                    }
                    fields {
                      slug
                    }
                  }
                }
              }
            `,
                  serialize: ({ query: { site, allMdx } }) => {
                    return allMdx.nodes.map((node) => {
                      return Object.assign({}, node.frontmatter, {
                        title: node.frontmatter.title,
                        author: node.frontmatter.author,
                        description: node.frontmatter.description,
                        date: node.frontmatter.date,
                        url: site.siteMetadata.siteUrl + node.fields.slug,
                        guid: site.siteMetadata.siteUrl + node.fields.slug,
                        enclosure: node.frontmatter.thumbnail && {
                          url:
                            site.siteMetadata.siteUrl +
                            node.frontmatter.thumbnail.publicURL,
                        },
                        custom_elements: [{ "content:encoded": node.excerpt }],
                      });
                    });
                  },
                },
              ],
            },
          },
        ]
      : []),
    // End of Production-only Plugins
    {
      resolve: "gatsby-plugin-styled-components",
      options: {
        minify: true,
      },
    },
    {
      resolve: "gatsby-plugin-anchor-links",
      options: {
        offset: -50,
      },
    },
    {
      resolve: "gatsby-plugin-mdx",
      options: {
        extensions: [".mdx", ".md"],
        gatsbyRemarkPlugins: [],
        mdxOptions: {
          // Keeps MDX from emitting block-level content inside <p>, which the
          // browser's parser re-shapes and React then fails to hydrate.
          rehypePlugins: [rehypeFixDomNesting],
        },
      },
    },
    {
      resolve: "gatsby-source-filesystem",
      options: {
        path: `${__dirname}/src/collections`,
        name: "collections",
        ignore: collectionIgnoreGlobs,
      },
    },
    {
      resolve: "gatsby-plugin-sharp",
      options: {
        defaults: {
          ...(isLiteDevBuild ? { formats: ["auto"] } : {}),
          placeholder: isLiteDevBuild ? "dominantColor" : "blurred",
        },
      },
    },
    {
      resolve: "gatsby-transformer-sharp",
      options: {
        checkSupportedExtensions: false, // suppress warning about childImageSharp being null
      },
    },
    {
      resolve: "gatsby-source-filesystem",
      options: {
        name: "images",
        path: `${__dirname}/src/assets/images`,
        ignore: [
          "**/learning-path/**",
          "**/app/**",
          "**/learn-layer5/**",
          "**/careers/**",
          "**/callout/**",
          "**/sistent/**",
          "**/whiteboard/**",
        ],
      },
    },
    {
      resolve: "gatsby-source-filesystem",
      options: {
        path: `${__dirname}/content-learn`,
        name: "content-learn",
      },
    },
    "gatsby-plugin-image",
    {
      resolve: "gatsby-redirect-from",
      options: {
        query: "allMdx",
      },
    },
    ...(!isPreviewBuild
      ? [
          {
            resolve: "gatsby-plugin-robots-txt",
            options: {
              host: siteRootUrl,
              sitemap: `${siteRootUrl}/sitemap-index.xml`,
              policy: [
                { userAgent: "*", allow: "/", disallow: ["/pr-preview/", "/hugo-preview/"] },
              ],
            },
          },
        ]
      : []),
    "gatsby-plugin-meta-redirect",
    // make sure this is always the last one
  ],
};
