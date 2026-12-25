const test = require("node:test"), assert = require("node:assert/strict");
const { Engine, Reader } = require("./load.js");

const known = c => "USD EUR ILS GBP JPY CHF CAD AUD CNY INR TRY JOD AED SEK NOK DKK PLN CZK HUF RON ARS CLP COP IDR VND KWD BHD THB SGD HKD NZD MXN BRL ZAR KRW ALL TOP MAD GEL".split(" ").includes(c);
const options = (base = "USD") => ({ base, known, kept: [...new Set(["USD", "EUR", "ILS", base])], money: true });
const plain = q => Engine.plain(q, "calc");
const say = list => list.map(x => (plain(x.q) + " " + (x.code || "")).trim());
const sorted = list => [...list].sort().join(", ");

// What the page offers first, and what "All amounts" holds when there is a choice
function read({ text, base, calculator }) {
  const got = Reader.read(text, { ...options(base), money: !calculator });
  if (!got) return { first: [] };
  if (!got.items) return { first: say([{ q: got.q, code: calculator ? "" : got.code || base }]) };
  if (got.items.length === 1) return { first: say(got.items) };
  const { sets } = Reader.choices(got.items);
  return { first: say(sets[0]), all: sets[1] && say(sets[1]) };
}

test("messages, receipts, quotes and tables, with the answer a person would give", () => {
  for (const x of require("./texts.json")) {
    const got = read(x);
    assert.ok(x.want.some(w => sorted(w) === sorted(got.first)), `${JSON.stringify(x.text)}\nwant ${x.want[0]}\ngot  ${got.first}`);
    if (x.all) assert.equal(sorted(got.all || []), sorted(x.all), `All amounts of ${JSON.stringify(x.text)}`);
  }
});

test("pictures, from what the text recognition really returned", () => {
  for (const { name, want, all, eng, heb } of require("./pictures.json")) {
    const { sets } = Reader.choices(Reader.picture(eng, heb, options("ILS")));
    assert.equal(sorted(say(sets[0])), sorted(want), name);
    if (all) assert.equal(sorted(say(sets[sets.length - 1])), sorted(all), name + ", all amounts");
  }
});

test("one number", () => {
  for (const [text, want] of [["1,234.50", "1234.5"], [" 45,90 ", "45.9"], ["-12", "-12"], ["1.234", "1.234"], ["(1,250.00)", "-1250"], ["12a", null], ["3 4", null]]) {
    const q = Reader.number(text); assert.equal(q ? plain(q) : null, want, text);
  }
});

test("one calculation", () => {
  for (const [text, want] of [["12.5 + 30 * 2", "72.5"], ["(12.5 + 30) * 2 =", "85"], ["₪1,000 - ₪200", "800 ILS"], ["12,50+7,50", "20"], ["50%", "0.5"], ["24/12/2026", null], ["03-5551234", null], ["3 4", null], ["5", null]]) {
    const e = Reader.expression(text, options()); assert.equal(e ? (plain(Engine.evaluate(e.expr).q) + " " + (e.code || "")).trim() : null, want, text);
  }
});

test("long and odd texts are read quickly", () => {
  const at = Date.now();
  for (const text of ["\t".repeat(50000) + "5 $\t6.00", " ".repeat(50000) + "5 $", "9".repeat(5000) + " $", "2 3 12.34.56 5.00 $", Array.from({ length: 4000 }, (_, i) => `VAT ${i}.17 ₪`).join("\n") + "\nTotal 12.00 ₪"]) {
    const got = Reader.read(text, options()); if (got && got.items) Reader.choices(got.items);
  }
  assert.ok(Date.now() - at < 5000);
});
