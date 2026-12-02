---
applyTo: "extension/**/*"
---
# Extension Code Guidelines

## Context
This directory contains the actual source code of the Chrome/Firefox extension (Manifest, Content Scripts, Background Scripts, Popups).

## Website Page processing
For pages processed by the extension, the following steps are performed:
1. **Page Identification:** The extension identifies the page type (e.g. team overview, match report) based on the URL.
2. **Page Extraction:** The extension scrapes relevant data from the page using DOM selectors, and stored in a structured format (./source/model) for further processing.
3. **Page Extendsion:** The extension injects additional UI elements into the page to display forecasts, player values, finances, and youth skills.

## Specific Rules for Copilot
1. **Manifest V3 Compatibility:** Ensure all browser extension APIs and structures proposed conform strictly to Manifest V3 standards.
2. **Cross-Browser Compatibility:** Write extension API calls in a way that remains compatible with both Chrome and Firefox (using `chrome.*` for both).
3. **DOM Manipulation:** Since this extension scrapes and modifies the OnlineSoccer website, ensure DOM selectors are robust to avoid data inconsistencies. Always check if elements exist before reading properties to avoid runtime exceptions.
4. **CSS Styling:** Match the existing theme of the game. Use vanilla CSS, scoped properly so it doesn't break the host site's styling.
