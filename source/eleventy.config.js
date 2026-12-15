// Bilingual (VI/EN) personal hub. Every piece of text lives in src/_data as {vi, en}.
module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/style.css");
  eleventyConfig.addPassthroughCopy("src/lang.js");
  eleventyConfig.addPassthroughCopy("src/favicon.svg");
  eleventyConfig.addPassthroughCopy("src/blog/img");

  // {{ obj | bi | safe }} -> both languages in the DOM; CSS shows the active one.
  eleventyConfig.addFilter("bi", (o) =>
    typeof o === "string" ? o : `<span lang="vi">${o.vi}</span><span lang="en">${o.en}</span>`
  );
  // Plain text for <title>/<meta>, per language.
  eleventyConfig.addFilter("pick", (o, l) => (typeof o === "string" ? o : o[l]));

  // Posts shown for one language: posts written in it, plus posts that have no translation in it.
  eleventyConfig.addFilter("postsFor", (posts, lang, n) => {
    const out = posts.filter(
      (p) => p.data.lang === lang ||
        !posts.some((q) => q.data.translationKey && q.data.translationKey === p.data.translationKey && q.data.lang === lang)
    );
    return n ? out.slice(0, n) : out;
  });

  // Dates for the blog.
  const d = (v) => new Date(v);
  eleventyConfig.addFilter("isoDate", (v) => d(v).toISOString());
  eleventyConfig.addFilter("shortDate", (v) => d(v).toISOString().slice(0, 10));
  eleventyConfig.addFilter("longDate", (v, l) =>
    d(v).toLocaleDateString(l === "en" ? "en-GB" : "vi-VN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
  );

  return {
    pathPrefix: "/",
    markdownTemplateEngine: false, // keep {{ }} in code samples literal
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
  };
};
