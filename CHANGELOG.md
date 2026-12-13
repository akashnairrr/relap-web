# Changelog

All notable changes to the ReLap site are recorded here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

## 0.1.2 - 2026-12-13

### Fixed

- The home page no longer leaves a long empty stretch below the footer on wide screens.

### Changed

- On a desktop screen the whole home page now fits without scrolling: the headline sits on one line and there's less space around it and the footer.

## 0.1.1 - 2026-12-13

### Changed

- On wide screens, the home page's race list now ends level with the left column and scrolls inside its box, with its heading and search staying in view. On phones the list still runs down the page.

## 0.1.0 - 2026-12-13

First public release of ReLap.

### Added

- Home page with a race list: slide through a season's races and open one straight into its what-if page.
- Saved what-ifs on the home page, kept in your browser, so you can jump back into any race.
- One what-if page per race: pick a driver from a selector, build a strategy (pit laps, tyre compounds, number of stops) or start from a suggested plan.
- Race feed with the new classification, gap and position charts, and a lap-by-lap table.
- Wet and intermediate tyres, with estimated tyre data and doubtful timing marked for each driver.
- Drivers who didn't start are greyed out, and races that can't be simulated yet say why.
- Phone-first layout that also works on desktop, with keyboard and screen reader support.
- Built on Material UI components.
- ReLap's Rewind Tyre logo, wordmark and app icons.
- A footer saying ReLap is an unofficial fan project.
- A version chip in the footer that opens this changelog as a page on the site.
