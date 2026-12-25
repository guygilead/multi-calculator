# Multi Calculator

A calculator, currency converter and unit converter in one page:
**https://guygilead.github.io/multi-calculator/**

- **Exact.** Results are worked out as fractions and rounded only on the screen, so 10 ÷ 3 × 3 is 10.
- **About 150 currencies.** Type an amount in any row and the others follow. *Add up* totals amounts in different currencies. Search by currency or country, in English or Hebrew.
- **14 kinds of units,** from length and weight to fuel and data, with exact factors.
- **History** of every calculation and conversion, with the rate that was used. Tap an entry to go on from it.
- **Paste a price, a list or a receipt, or choose a picture.** You check the amounts before they are used. Pictures are read on the device with [Tesseract.js](https://github.com/naptha/tesseract.js) and are not uploaded.
- **13 color sets,** or light and dark like the device.
- **Works without a connection** after the first visit, with the last rates and their date.

On an iPhone, open the page in Safari and choose **Share → Add to Home Screen** to use it like an app.

## Exchange rates

The page asks two free services directly, without a key:

- Live rates, checked every 5 minutes while the page is open: [MoneyConvert](https://moneyconvert.net)
- Daily rates, used to check the live ones and when those cannot be reached: [Rates By Exchange Rate API](https://www.exchangerate-api.com)

## Development

Everything is in `index.html`; there is no build step. `sw.js` keeps a copy for opening without a connection. The tests need only Node 22 or later:

```
node --test
```
