import Script from "next/script";

/** Attribute do extension (Bitdefender, Grammarly, …) chèn — gây hydration mismatch. */
const EXTENSION_ATTRS = [
  "bis_skin_checked",
  "bis_register",
  "cz-shortcut-listen",
  "data-gr-ext-installed",
  "data-new-gr-c-s-check-loaded",
  "data-gramm",
  "data-gramm_editor",
] as const;

const STRIP_SCRIPT = `
(function () {
  var ATTRS = ${JSON.stringify(EXTENSION_ATTRS)};
  function strip(el) {
    if (!el || el.nodeType !== 1) return;
    for (var i = 0; i < ATTRS.length; i++) {
      if (el.hasAttribute(ATTRS[i])) el.removeAttribute(ATTRS[i]);
    }
  }
  function stripAll() {
    var nodes = document.getElementsByTagName("*");
    for (var j = 0; j < nodes.length; j++) strip(nodes[j]);
  }
  stripAll();
  if (typeof MutationObserver === "undefined") return;
  var obs = new MutationObserver(function (muts) {
    for (var k = 0; k < muts.length; k++) {
      var m = muts[k];
      if (m.type === "attributes" && m.attributeName && ATTRS.indexOf(m.attributeName) !== -1) {
        m.target.removeAttribute(m.attributeName);
      }
      if (m.type === "childList") {
        for (var n = 0; n < m.addedNodes.length; n++) {
          var node = m.addedNodes[n];
          if (node.nodeType === 1) {
            strip(node);
            var inner = node.getElementsByTagName ? node.getElementsByTagName("*") : [];
            for (var p = 0; p < inner.length; p++) strip(inner[p]);
          }
        }
      }
    }
  });
  obs.observe(document.documentElement, {
    subtree: true,
    attributes: true,
    attributeFilter: ATTRS,
    childList: true,
  });
  window.addEventListener("load", function () {
    stripAll();
    obs.disconnect();
  });
})();
`;

/**
 * Chạy trước React hydrate — gỡ attribute extension khỏi DOM (vd. bis_skin_checked).
 */
export function StripExtensionAttrs() {
  return (
    <Script id="quizz-strip-extension-attrs" strategy="beforeInteractive">
      {STRIP_SCRIPT}
    </Script>
  );
}
