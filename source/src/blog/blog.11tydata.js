// Every .md file in src/blog is a post. Front matter: title, date, description, lang (vi|en), tags, draft.
// Drafts show only with `npm run serve` (local preview) and are never built for the live site.
const isServe = process.env.ELEVENTY_RUN_MODE === "serve" || process.env.DRAFTS === "1";
module.exports = {
  layout: "post.njk",
  tags: ["posts"],
  lang: "vi",
  eleventyComputed: {
    permalink: (data) => (data.draft && !isServe ? false : `/blog/${data.page.fileSlug}/`),
    // ~220 words per minute, counted on the raw Markdown.
    readingTime: (data) => {
      const words = (data.page.rawInput || "").split(/\s+/).filter(Boolean).length;
      const m = Math.max(1, Math.round(words / 220));
      return data.lang === "en" ? `${m} min read` : `${m} phút đọc`;
    },
    eleventyExcludeFromCollections: (data) => !!data.draft && !isServe,
  },
};
