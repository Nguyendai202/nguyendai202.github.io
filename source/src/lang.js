// Language switch: ?lang=en|vi > saved choice > browser language. No server needed.
(function () {
  var d = document.documentElement, ls;
  try { ls = localStorage; } catch (e) {}
  function get() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "vi" || q === "en") return q;
    try { var s = ls && ls.getItem("lang"); if (s === "vi" || s === "en") return s; } catch (e) {}
    return (navigator.language || "en").toLowerCase().indexOf("vi") === 0 ? "vi" : "en";
  }
  function set(l, save) {
    d.setAttribute("lang", l); d.setAttribute("data-lang", l);
    try { if (save && ls) ls.setItem("lang", l); } catch (e) {}
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === l));
    });
    var t = document.querySelector("title[data-vi]");
    if (t) document.title = t.getAttribute("data-" + l);
    document.querySelectorAll("a[data-href-" + l + "]").forEach(function (a) {
      a.setAttribute("href", a.getAttribute("data-href-" + l));
    });
  }
  // A blog post can have a translation: <link rel="alternate" hreflang="en|vi"> in <head>.
  function alt(l) {
    var k = document.querySelector('link[rel="alternate"][hreflang="' + l + '"]');
    var h = k && k.getAttribute("href");
    return h && h !== location.pathname ? h : null;
  }
  var first = get();
  set(first, false);
  var h0 = alt(first);
  if (h0) { location.replace(h0 + location.search + location.hash); }
  // Buttons and <title> do not exist yet when this runs in <head>; sync again once parsed.
  document.addEventListener("DOMContentLoaded", function () { set(d.getAttribute("data-lang"), false); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-set-lang]");
    if (b) {
      var l = b.getAttribute("data-set-lang");
      set(l, true);
      var h = alt(l);
      if (h) location.href = h + location.hash;
    }
  });
})();
