// Converts a Claude Design export (*.dc.html) into React client components (.jsx).
// Usage (from web/): node tools/dc2jsx.mjs <unzipped export dir> components/design
// Then copy the export assets into public/assets/design under the names in ASSETS below.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const [, , SRC, OUT] = process.argv;
mkdirSync(OUT, { recursive: true });

export const ROUTES = {
  Main: "/",
  CarryDetail: "/strategies/neutral-carry",
  HireFund: "/hire/fund",
  HirePermissions: "/hire/permissions",
  HireConfirm: "/hire/confirm",
  GridConfigure: "/deploy/grid",
  DcaDetail: "/strategies/futures-dca",
  RegimeDetail: "/strategies/regime-switch",
  Dashboard: "/agent",
  StopWithdraw: "/agent/stop",
  Copilot: "/copilot",
  Trade: "/trade/sol",
  Chat: "/chat",
  Ticker: "/",
};
const ASSETS = {
  "7a7431d9844e1011dd2ab88053b7b07a.png": "logo-wordmark.png",
  "db63a555a3d466d6489fb1637f30a653.svg": "coin-btc.svg",
  "1affe9147d94c7a97b3b25704212c994.svg": "coin-eth.svg",
  "bd5ab4e124e6226c0d42104f20c3946d.svg": "coin-sol.svg",
  "e0beceb4af09d749408a61bb2742640e.svg": "coin-hype.svg",
  "8b46f444acb8ec5dc422567f5e42f9e7.png": "icon-regime.png",
  "4e34934054ccf8e0fe3176de2d1ea2bf.png": "icon-dca.png",
};

function rewriteRefs(s) {
  s = s.replace(/\.\/assets\/([0-9a-f]{32}\.(?:png|svg))/g, (m, f) => {
    if (!ASSETS[f]) throw new Error("unknown asset " + f);
    return "/assets/design/" + ASSETS[f];
  });
  s = s.replace(/\b([A-Z][A-Za-z]+)\.dc\.html/g, (m, n) => {
    if (!(n in ROUTES)) throw new Error("unknown screen link " + n);
    return ROUTES[n];
  });
  return s;
}

// ---------- tiny HTML parser ----------
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
function parse(html) {
  const root = { tag: "#root", attrs: [], children: [] };
  const stack = [root];
  let i = 0;
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;
  let m;
  while ((m = re.exec(html))) {
    if (m.index > i) stack.at(-1).children.push({ text: html.slice(i, m.index) });
    i = re.lastIndex;
    if (m[0].startsWith("<!--")) continue;
    if (m[1]) {
      const tag = m[1].toLowerCase();
      let k = stack.length - 1;
      while (k > 0 && stack[k].tag !== tag) k--;
      if (k === 0) { if (VOID.has(tag)) continue; throw new Error("stray </" + tag + ">"); }
      stack.length = k;
      continue;
    }
    const tag = m[2].toLowerCase() === m[2] ? m[2] : m[2]; // keep case (svg)
    const attrs = [];
    const ar = /([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    let a;
    while ((a = ar.exec(m[3]))) attrs.push([a[1], a[2] ?? a[3] ?? a[4] ?? null]);
    const node = { tag, attrs, children: [] };
    stack.at(-1).children.push(node);
    if (!VOID.has(tag.toLowerCase()) && !m[4]) {
      if (tag === "style" || tag === "script") {
        const end = html.indexOf("</" + tag, i);
        node.children.push({ text: html.slice(i, end) });
        i = end;
        re.lastIndex = end;
      }
      stack.push(node);
    }
  }
  if (i < html.length) stack.at(-1).children.push({ text: html.slice(i) });
  return root;
}

// ---------- entities ----------
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", middot: "·", times: "×", rarr: "→", larr: "←", hellip: "…", ndash: "–", plusmn: "±", le: "≤", ge: "≥", minus: "−", deg: "°", bull: "•", copy: "©", darr: "↓", uarr: "↑" };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    if (!(e in ENT)) throw new Error("unknown entity " + m);
    return ENT[e];
  });
}

// ---------- expressions ----------
function makeCtx(scope) {
  return (expr) => {
    expr = expr.trim();
    if (/^(true|false|null|-?\d+(\.\d+)?)$/.test(expr)) return expr;
    if (!/^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*$/.test(expr)) throw new Error("complex binding: " + expr);
    const root = expr.split(".")[0];
    return scope.has(root) ? expr : "v." + expr;
  };
}
const BIND = /\{\{([^}]*)\}\}/g;
function interp(str, res) {
  // returns JS expression for a string that may contain {{ }}
  const parts = [];
  let last = 0, m;
  BIND.lastIndex = 0;
  while ((m = BIND.exec(str))) {
    if (m.index > last) parts.push({ s: str.slice(last, m.index) });
    parts.push({ e: res(m[1]) });
    last = BIND.lastIndex;
  }
  if (last < str.length) parts.push({ s: str.slice(last) });
  if (parts.length === 1 && parts[0].e) return { expr: parts[0].e, pure: true };
  if (!parts.some((p) => p.e)) return { expr: JSON.stringify(decode(str)), pure: false, static: true };
  const tl = "`" + parts.map((p) => (p.e ? "${" + p.e + "}" : decode(p.s).replace(/[`\\]/g, "\\$&").replace(/\$\{/g, "\\${"))).join("") + "`";
  return { expr: tl, pure: false };
}

// ---------- attributes ----------
const ATTR = { class: "className", for: "htmlFor", tabindex: "tabIndex", colspan: "colSpan", rowspan: "rowSpan", readonly: "readOnly", maxlength: "maxLength", minlength: "minLength", autocomplete: "autoComplete", autofocus: "autoFocus", spellcheck: "spellCheck", inputmode: "inputMode", enterkeyhint: "enterKeyHint", "xlink:href": "xlinkHref", "xmlns:xlink": "xmlnsXlink", "xml:space": "xmlSpace", crossorigin: "crossOrigin", srcset: "srcSet", contenteditable: "contentEditable", novalidate: "noValidate", datetime: "dateTime", cellpadding: "cellPadding", cellspacing: "cellSpacing", frameborder: "frameBorder", allowfullscreen: "allowFullScreen", charset: "charSet" };
function attrName(n) {
  if (ATTR[n]) return ATTR[n];
  if (/^(aria|data)-/.test(n)) return n;
  if (/^on[A-Z]/.test(n)) return n;
  return n.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}
function camelProp(p) {
  if (p.startsWith("--")) return JSON.stringify(p);
  const c = p.replace(/^-ms-/, "ms-").replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
  return /^[A-Za-z_$][\w$]*$/.test(c) ? c : JSON.stringify(c);
}
function splitDecls(s) {
  const out = [];
  let depth = 0, cur = "", q = null;
  for (const ch of s) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === ";" && depth === 0) { out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((d) => d.trim()).filter(Boolean);
}
function styleExpr(val, res) {
  const t = val.trim();
  if (/^\{\{[^}]*\}\}$/.test(t)) return "css(" + res(t.slice(2, -2)) + ")";
  // a binding that spans whole declarations is unsafe to split; fall back to runtime
  const decls = splitDecls(val);
  const props = [];
  for (const d of decls) {
    const k = d.indexOf(":");
    if (k < 0 || /\{\{/.test(d.slice(0, k))) return "css(" + interp(val, res).expr + ")";
    const p = d.slice(0, k).trim();
    const v = d.slice(k + 1).trim();
    props.push(camelProp(p) + ": " + interp(v, res).expr);
  }
  return "{ " + props.join(", ") + " }";
}

const BOOL = new Set(["disabled", "checked", "selected", "readOnly", "required", "multiple", "hidden", "autoFocus", "open", "noValidate"]);

// ---------- JSX emit ----------
const NO_WS = new Set(["table", "thead", "tbody", "tfoot", "tr", "colgroup", "select", "svg", "g", "defs", "ul", "ol", "html", "head", "linearGradient", "lineargradient", "clipPath", "clippath", "mask", "pattern"]);
let warnings = [];

function emitChildren(children, scope, parentTag) {
  const res = makeCtx(scope);
  const out = [];
  for (const c of children) {
    if ("text" in c) {
      let t = c.text;
      if (!t.length) continue;
      const ws = /^\s*$/.test(t);
      if (ws) {
        if (NO_WS.has(parentTag)) continue;
        out.push('{" "}');
        continue;
      }
      t = t.replace(/\s+/g, " ");
      // text with bindings
      const parts = [];
      let last = 0, m;
      BIND.lastIndex = 0;
      while ((m = BIND.exec(t))) {
        if (m.index > last) parts.push("{" + JSON.stringify(decode(t.slice(last, m.index))) + "}");
        parts.push("{" + res(m[1]) + "}");
        last = BIND.lastIndex;
      }
      if (last < t.length) parts.push("{" + JSON.stringify(decode(t.slice(last))) + "}");
      out.push(parts.join(""));
      continue;
    }
    out.push(emitNode(c, scope, parentTag));
  }
  return out.join("\n");
}

function attrMap(node) {
  return new Map(node.attrs.map(([k, v]) => [k, v]));
}

function emitNode(node, scope, parentTag) {
  const res = makeCtx(scope);
  const tag = node.tag;
  const am = attrMap(node);
  if (tag === "sc-for") {
    const list = am.get("list").trim().replace(/^\{\{|\}\}$/g, "");
    const as = am.get("as");
    const idx = "__i" + scope.size;
    const inner = new Set(scope);
    inner.add(as);
    return "{(" + res(list) + " || []).map((" + as + ", " + idx + ") => (<React.Fragment key={" + idx + "}>\n" + emitChildren(node.children, inner, parentTag) + "\n</React.Fragment>))}";
  }
  if (tag === "sc-if") {
    const val = am.get("value").trim().replace(/^\{\{|\}\}$/g, "");
    return "{" + res(val) + " ? (<>\n" + emitChildren(node.children, scope, parentTag) + "\n</>) : null}";
  }
  if (tag === "dc-import") {
    const name = am.get("name");
    return "<" + name + "Screen />";
  }
  const parts = [];
  const hasOnChange = am.has("onChange") || am.has("onInput");
  for (const [k, v] of node.attrs) {
    if (k.startsWith("hint-")) continue;
    const n = attrName(k);
    if (n === "style") {
      if (v && v.trim()) parts.push("style={" + styleExpr(v, res) + "}");
      continue;
    }
    if (v === null) {
      parts.push(n === "selected" ? "" : n);
      continue;
    }
    let name = n;
    if ((tag === "input" || tag === "textarea") && !hasOnChange) {
      if (name === "value") name = "defaultValue";
      if (name === "checked") name = "defaultChecked";
    }
    const r = interp(v, res);
    if (/^on[A-Z]/.test(name)) {
      if (!r.pure) throw new Error("non-binding handler " + k + "=" + v);
      parts.push(name + "={" + r.expr + "}");
      continue;
    }
    if (BOOL.has(name) && r.static) {
      if (name === "selected") { warnings.push("static selected on option"); continue; }
      parts.push(name);
      continue;
    }
    if (BOOL.has(name) && r.pure) {
      parts.push(name + "={!!(" + r.expr + ") && " + r.expr + " !== 'false'}");
      continue;
    }
    if (r.static) parts.push(name + "=" + (/["\\\n{}]/.test(JSON.parse(r.expr)) ? "{" + r.expr + "}" : '"' + JSON.parse(r.expr) + '"'));
    else parts.push(name + "={" + r.expr + "}");
  }
  if (tag === "style") {
    const css = node.children.map((c) => c.text || "").join("");
    return "<style dangerouslySetInnerHTML={{ __html: " + JSON.stringify(css) + " }} />";
  }
  if (tag === "textarea" && node.children.length) {
    const txt = node.children.map((c) => c.text || "").join("");
    if (txt.trim()) parts.push("defaultValue={" + JSON.stringify(decode(txt)) + "}");
    return "<textarea " + parts.filter(Boolean).join(" ") + " />";
  }
  const open = "<" + tag + (parts.length ? " " + parts.filter(Boolean).join(" ") : "");
  if (VOID.has(tag.toLowerCase()) || !node.children.length) return open + " />";
  return open + ">\n" + emitChildren(node.children, scope, tag) + "\n</" + tag + ">";
}

const files = readdirSync(SRC).filter((f) => f.endsWith(".dc.html"));
const report = [];
for (const f of files) {
  warnings = [];
  const name = f.replace(".dc.html", "");
  const raw = rewriteRefs(readFileSync(join(SRC, f), "utf8"));
  const scriptM = /<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/.exec(raw);
  const xm = /<x-dc>([\s\S]*?)<\/x-dc>/.exec(raw);
  const tree = parse(xm[1]);
  const helmet = tree.children.find((c) => c.tag === "helmet");
  const styles = [];
  if (helmet) {
    for (const c of helmet.children) {
      if (c.tag === "style") styles.push(c.children.map((x) => x.text || "").join(""));
      else if (c.tag === "link") {
        const href = c.attrs.find(([k]) => k === "href")?.[1] || "";
        if (!href.includes("fonts.googleapis.com/css2?family=Inter:")) warnings.push("helmet link kept out: " + href);
      } else if (c.tag) warnings.push("helmet child ignored: " + c.tag);
    }
  }
  const body = tree.children.filter((c) => c !== helmet);
  const jsx = emitChildren(body, new Set(), "#frag");
  const imports = new Set();
  for (const m of xm[1].matchAll(/<dc-import name="(\w+)"/g)) imports.add(m[1]);

  let cls = scriptM ? scriptM[1].trim() : "class Component extends DCLogic {}";
  if (!/^class Component extends DCLogic \{/.test(cls)) throw new Error(f + ": unexpected class header");
  const end = cls.lastIndexOf("}");
  const render =
    "\n  render() {\n    const v = (this.renderVals ? this.renderVals() : null) || {};\n    return (\n<>\n" +
    styles.map((s) => "<style dangerouslySetInnerHTML={{ __html: " + JSON.stringify(s) + " }} />").join("\n") +
    "\n" + jsx + "\n</>\n    );\n  }\n";
  cls = cls.slice(0, end) + render + cls.slice(end);
  cls = cls.replace(/^class Component extends DCLogic/, "export default class " + name + "Screen extends DCLogic");
  const src =
    '"use client";\n// Generated from the Claude Design export "' + f + '" (2026-12-05) by dc2jsx.\n// Every number here is design placeholder data; no API is wired yet.\n/* eslint-disable */\nimport React from "react";\nimport { DCLogic, css } from "./runtime";\n' +
    [...imports].map((n) => 'import ' + n + 'Screen from "./' + n + '";\n').join("") +
    "\n" + cls + "\n";
  writeFileSync(join(OUT, name + ".jsx"), src);
  report.push(name + ": " + src.length + " bytes" + (warnings.length ? " | " + [...new Set(warnings)].join("; ") : ""));
}
console.log(report.join("\n"));
