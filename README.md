# YouTube Speed Controller

A simple Chrome extension to control the playback speed of videos directly from a popup UI.

## Features
- Adjust video speed from 0.25x to 10x using a slider or input box
- Reset speed to normal (1x) with a button
- Remembers your last used speed

## Installation

1. **Clone or Download** this repository to your computer.
2. Open [chrome://extensions](chrome://extensions) in your Chrome browser.
3. Enable **Developer mode** (toggle in the top right).
4. Click **Load unpacked** and select the folder containing this extension's files (where `manifest.json` is located).
5. The extension will appear in your extensions bar. Pin it for quick access.

## Usage
- Click the extension icon to open the popup.
- Use the slider, input box or the buttons to set your desired playback speed.
- Click the reset button to return to normal speed (1x).

## Requirements
- Google Chrome browser

## Tests

This project uses [Jest](https://jestjs.io/) for unit testing and Playwright for end-to-end (E2E) browser testing.

### Run all unit tests
```sh
npm test
```

### Run E2E browser tests
```sh
npm run test:e2e
```

- Unit tests are located in `tests/unit/`.
- E2E tests are located in `tests/e2e/`.
- Mock Chrome APIs for testing are in `test-utils/mockChrome.js`.

To run tests, make sure dependencies are installed:
```sh
npm install
```

You can add or modify tests in the respective folders. For more details, see the test files themselves.