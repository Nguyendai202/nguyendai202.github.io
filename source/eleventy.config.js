// Bilingual (VI/EN) personal hub. Every piece of text lives in src/_data as {vi, en}.
module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/style.css");
  eleventyConfig.addPassthroughCopy("src/lang.js");
  eleventyConfig.addPassthroughCopy("src/favicon.svg");

  // {{ obj | bi | safe }} -> both languages in the DOM; CSS shows the active one.
  eleventyConfig.addFilter("bi", (o) =>
    typeof o === "string" ? o : `<span lang="vi">${o.vi}</span><span lang="en">${o.en}</span>`
  );
  // Plain text for <title>/<meta>, per language.
  eleventyConfig.addFilter("pick", (o, l) => (typeof o === "string" ? o : o[l]));

  return {
    pathPrefix: "/",
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
  };
};
