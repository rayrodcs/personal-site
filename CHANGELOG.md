# Changelog

## 1.2.0 — Outside the Garage — 2026-12-26

### Added

- The Skyline idles on desktop and mobile. The body vibrates slightly while the wheels stay planted, the taillights reflect on the pavement, and occasional wisps of exhaust drift from both pairs of pipes.

### Fixed

- On phones, Ray now walks around the Skyline to the RR garage and turns toward the workbench. He previously stopped beside the arcade. His shadow follows the corrected route in both directions.

## 1.1.0 — Exploring the Block — 2026-12-26

### Added

- Gold pixel arrows point out the four street destinations and interactive objects inside the rooms. They appear in sequence every 10 seconds and stay still when animation is paused or reduced motion is enabled.
- Selecting the arrow above the arcade target tries a center hit.

### Fixed

- On phones, the rooftop dish’s tap area, glow and camera zoom now line up with the artwork.

## 1.0.0 — Living Neighborhood — 2026-12-26

Explore Ray’s engineering work on a New York block after dark. The Work index links directly to all six stories, so visitors can also skip the walk.

### Added

- An animated street with separate desktop and phone artwork, two neighbors, a passing train and a satellite above the skyline.
- An upstairs office where visitors can retry a failed software update across three lanes and follow a player’s results from the venue to an online scorecard.
- An arcade with interactive scoring, display synchronization, touchscreen calibration and sprite playback examples.
- A rooftop simulation showing how sensor readings change as a satellite turns, based on Ray’s university lab work.
- An RR workshop where visitors can enlarge the monitor, toggle street layers and inspect the links over the artwork.
- A Spotify status beside Ray with a link to the current track and an animated equalizer. Paused playback leaves no previous track on display.
- A public guestbook with optional names, basic profanity and link filtering, a posting cooldown and room for the latest 50 notes.

### Changed

- Reworked the introduction, Work index and project stories to cover web development, cloud infrastructure, hardware integration, performance, embedded systems and creative coding.
- Restored the typing cursor, enlarged desktop navigation and introduction text, and sharpened Ray’s walking poses.
- Added camera transitions, keyboard navigation, focus and scroll restoration, reduced motion, a pause control and still artwork for loading failures.
- Updated the social preview, page metadata and local development instructions.

### Fixed

- The arcade entrance now zooms through the lit doorway before revealing the complete target.
- Short phone screens keep Ray in view, and the desktop listening status follows him to the garage.

### Setup

Local development and preview include both API handlers. Hosted comments require Redis, and live listening requires Spotify authorization. See the [setup instructions](README.md#listening-status-and-guestbook) for configuration.
