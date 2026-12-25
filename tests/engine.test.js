const test = require("node:test"), assert = require("node:assert/strict");
const { Engine } = require("./load.js");

// Presses keys the way the page does; "=" finishes a calculation, "C" clears
function type(keys) {
  let cell = { expr: "", q: null, fresh: false, note: "" };
  for (const key of keys) {
    if (key === "C") cell = { expr: "", q: null, fresh: false, note: "" };
    else if (key === "=") { const r = Engine.evaluate(cell.expr); if (r.q) cell = { expr: Engine.literal(r.q), q: r.q, fresh: true, note: cell.expr }; }
    else cell = Engine.press(cell, key, "calc") || cell;
  }
  return cell;
}
const value = keys => Engine.show(type(keys).q, "calc", true);
const convert = (group, amount, from, to) => Engine.show(Engine.convertUnit(group, Engine.parse(amount), from, to), "unit", true);

test("results are exact and only rounded for display", () => {
  for (const [keys, want] of [
    [".1+.2-.3=", "0"], ["10÷3=×3=", "10"], ["1÷6=×8400=", "1,400"], ["2÷3=×3=", "2"], ["122.3+774.4-896.7=", "0"], ["1-.00001=", "0.99999"], ["1.1×1.1×1.1×1.1×1.1=", "1.61051"],
    ["900719925474099×10+3=", "9,007,199,254,740,993"], ["22÷7=", "3.1428571429"], ["2+3×4=", "14"]
  ]) assert.equal(value(keys), want, keys);
});

test("percent works like on a phone", () => {
  for (const [keys, want] of [["200+10%=", "220"], ["200-10%=", "180"], ["250+18%=", "295"], ["80×15%=", "12"], ["200×8.875%=", "17.75"], ["50%=", "0.5"], ["1000+17%=", "1,170"]]) assert.equal(value(keys), want, keys);
});

test("signs, brackets and corrections", () => {
  for (const [keys, want] of [["5×-3=", "−15"], ["5×±3=", "−15"], ["±5", "−5"], ["5-×3=", "15"], ["5+-3=", "2"], ["(2+3)×4=", "20"], ["2(3+4)=", "14"], ["100-(20+30)=", "50"], ["100+50=⌫", "150"], ["1.5.5", "1.55"], ["007", "7"]]) assert.equal(value(keys), want, keys);
  assert.equal(type("100+50=⌫").expr, "100+50");
  assert.equal(Engine.evaluate("5÷0").error, "zero");
});

test("small results keep their digits", () => {
  for (const [keys, want] of [["1÷70000=", "0.000014285714"], ["1÷700000=", "1.428571429 × 10⁻⁶"], [".001×.001=", "0.000001"], [".0000015×1=", "0.0000015"], ["1÷7000000000=", "1.428571429 × 10⁻¹⁰"]]) assert.equal(value(keys), want, keys);
});

test("money is shown with the decimals of its currency", () => {
  for (const [amount, kind, want] of [["1234.5", "money", "1,234.50"], ["0.00123", "money", "0.00123"], ["13579.5", "money0", "13,580"], ["1.2345", "money3", "1.235"]]) assert.equal(Engine.show(Engine.parse(amount), kind), want, `${amount} ${kind}`);
});

test("units use the legal definitions", () => {
  for (const [group, amount, from, to, want] of [
    ["length", "1", "ft", "in", "12"], ["length", "5000", "mm", "ft", "16.404199"], ["area", "1", "acre", "sqft", "43,560"], ["area", "1", "sqmi", "acre", "640"], ["volume", "1", "cup_us", "tbsp", "16"],
    ["weight", "1", "ton_us", "lb", "2,000"], ["weight", "1", "st", "lb", "14"], ["time", "1", "yr", "mo", "12"], ["speed", "100", "kmh", "mph", "62.137119"], ["temperature", "0", "c", "f", "32"],
    ["temperature", "-40", "f", "c", "−40"], ["temperature", "98.6", "f", "k", "310.15"], ["fuel", "5", "lp100km", "kpl", "20"], ["power", "1", "hp", "ftlbs", "550"], ["angle", "180", "deg", "rad", "3.141593"]
  ]) assert.equal(convert(group, amount, from, to), want, `${amount} ${from} in ${to}`);
});

test("every unit converts there and back without a loss", () => {
  const q = Engine.parse("12.34");
  for (const group in Engine.UNITS) for (const [from] of Engine.UNITS[group].list) for (const [to] of Engine.UNITS[group].list) {
    if (group === "angle" && (from === "rad" || to === "rad")) continue;   // π is rounded
    assert.ok(Engine.same(q, Engine.convertUnit(group, Engine.convertUnit(group, q, from, to), to, from)), `${group}: ${from} and ${to}`);
  }
});
