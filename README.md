# Multi Calculator

A multi-currency and unit calculator that runs in the browser:
**https://guygilead.github.io/multi-calculator/**

- Live exchange rates for 38 currencies from [open.er-api.com](https://www.exchangerate-api.com/docs/free), refreshed on load and every 30 minutes; the last rates are kept for offline use.
- Unit conversion for length, weight, volume, temperature, area, speed, time, data, energy, power, pressure, force, fuel and angle.
- A general calculator with a running tape, history, undo/redo and themes.
- Paste amounts as text, or pick an image of a receipt: the text is read on the device with [Tesseract.js](https://github.com/naptha/tesseract.js) and shown for review before it is applied.

On an iPhone, open the page in Safari and choose **Share → Add to Home Screen** to use it like an app.

Everything is in `index.html`; there is no build step. The native macOS and iOS app lives in the `Calculator` repository.
