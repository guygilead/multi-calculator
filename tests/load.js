// The calculation engine and the text reader, taken straight from index.html
const fs = require("node:fs"), path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const script = id => new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`).exec(html)[1];
exports.Engine = new Function(script("engine") + "\nreturn Engine;")();
exports.Reader = new Function("Engine", script("reader") + "\nreturn Reader;")(exports.Engine);
