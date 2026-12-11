/* TrueMargin counters — aggregate only: no cookies, no identifiers, nothing
   about a visitor is stored. Each event increments two keys in the abacus
   counter service:
     <event>--<YYYY-MM-DD>              how many times it happened that day (UTC)
     ch--<YYYY-MM-DD>--<source>         the same, summed over all events, by channel
   Channel = ?utm_source= / ?ref= when present (anonymous, from the URL),
   otherwise the referring site (reddit.com -> reddit, google.com -> google),
   otherwise "direct". An unmapped referrer counts as "other".
   The owner's own visits are excluded: automated browsers (navigator.webdriver)
   and any browser that has opened the site once with ?me=1. */
(function () {
  function base() {
    return "https://abacus.jasoncameron.dev/hit/" + (window.TM_NS || "ibudahin-truemargin") + "/";
  }
  // Channels are a closed list, so the report can enumerate them.
  var MAP = [
    ["reddit.", "reddit"], ["dev.to", "devto"], ["pinterest.", "pinterest"],
    ["facebook.", "fb"], ["fb.", "fb"], ["messenger.", "fb"], ["l.facebook", "fb"],
    ["google.", "google"], ["bing.com", "bing"], ["duckduckgo.com", "ddg"],
    ["yandex.", "yandex"], ["t.co", "twitter"], ["twitter.com", "twitter"],
    ["x.com", "twitter"], ["linkedin.", "linkedin"], ["news.ycombinator", "hn"],
    ["producthunt.com", "ph"], ["chatgpt.com", "ai"], ["perplexity.ai", "ai"],
    ["gemini.google", "ai"], ["copilot.microsoft", "ai"], ["claude.ai", "ai"],
    ["t.me", "telegram"], ["telegram.", "telegram"], ["tiktok.com", "tiktok"],
    ["threads.net", "threads"], ["youtube.com", "youtube"], ["discord.", "discord"],
    ["outlook.", "email"], ["mail.google", "email"], ["habr.com", "other"]
  ];

  function skip() {
    try {
      if (navigator.webdriver) return true;                     // automation
      var q = new URLSearchParams(location.search);
      if (q.get("me") === "1" || /^(qa|me)$/.test(q.get("utm_source") || "")) {
        localStorage.setItem("tm_skip", "1");                   // owner's link
        return true;
      }
      if (localStorage.getItem("tm_skip") === "1") return true; // owner's browser
    } catch (e) {}
    return false;
  }

  function hit(key) {
    try {
      fetch(base() + key, { mode: "no-cors", keepalive: true, cache: "no-store" }).catch(function () {});
    } catch (e) {}
  }

  function clean(v) {
    return String(v || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 24);
  }

  function pin(ch) {
    try { sessionStorage.setItem("tm_ch", ch); } catch (e) {}
    return ch;
  }

  // The first page of a visit sets the channel; every later page reuses it, so
  // a visitor who came from Reddit and clicked through three pages is still
  // "reddit" on page three (document.referrer there is our own host).
  function src() {
    try {
      var pinned = sessionStorage.getItem("tm_ch");
      if (pinned) return pinned;
    } catch (e) {}
    var tag = "";
    try {
      var q = new URLSearchParams(location.search);
      tag = clean(q.get("utm_source") || q.get("ref") || "");
    } catch (e) {}
    // Internal CTAs carry ?utm_source=guide-ads, offsite-cta, ... Those name a
    // step of our own funnel, not a channel, so they must not override it.
    if (/^(guide|offsite|cta|listing|buy|mc-)/.test(tag)) tag = "";
    if (tag) return pin(tag);
    var ref = "";
    try { ref = (document.referrer || "").toLowerCase(); } catch (e) {}
    if (!ref) return pin("direct");
    if (ref.indexOf(location.host) !== -1) return pin("direct");   // internal link
    var host = "";
    try { host = new URL(ref).hostname.replace(/^www\./, ""); } catch (e) {}
    for (var i = 0; i < MAP.length; i++) {
      var pat = MAP[i][0];
      if (host ? host.indexOf(pat) === 0 || host.indexOf("." + pat) !== -1 : ref.indexOf(pat) !== -1) {
        return pin(MAP[i][1]);
      }
    }
    return pin("other");   // unmapped referrer: kept in the closed list on purpose
  }

  function day() {
    try { return new Date().toISOString().slice(0, 10); } catch (e) { return "unknown"; }
  }

  function track(ev, force) {
    if (!force && skip()) return;
    var d = day();
    hit(ev + "--" + d);
    hit("ch--" + d + "--" + src());
  }

  window.tm_track = track;
  window.track = track;
})();
