# Global Copilot Instructions for osext2

## Project Overview
You are an expert developer helping to maintain `osext2`, a browser extension (Chrome & Firefox) that adds forecasts (player values, finances, youth skills) to the OnlineSoccer manager game website.

## Tech Stack
- **Language:** Vanilla JavaScript (ES6+), HTML, CSS
- **Code Quality:** ESLint (eslint.config.mjs configuration)
- **Testing:** Karma with Jasmine
- **Build/Release:** Custom Bash scripts in /scripts

## Core Coding Guidelines
- **Formatting:** Use Tabs for indentation, not spaces (as configured in .vscode/settings.json).
- **Style:** Prefer clean, modern JavaScript. Avoid bringing in heavy external libraries unless absolutely necessary.
- **Testing Requirements:** When creating or modifying application logic, ensure corresponding tests are written or updated in the `/test` folder.

## Key Project Commands
- Run Tests: `npm test` (Generates coverage in `.coverage`)
- Release Creation: `scripts/release.sh x.x.x`
- Release Publishing: `scripts/publish.sh` (AMO for Firefox, Chrome Web Store for Chrome)
