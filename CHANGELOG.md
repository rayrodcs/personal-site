# Changelog

## 1.4.3 — Visit Counter — 2026-12-28

### Fixed

- Fixed visit counter being easily spammable. Refreshing the page or using Back and Forward no longer adds visits to the rooftop TV.

## 1.4.2 — Neighborhood Notes — 2026-12-28

### Added

- A Privacy link explains what the site counts and how the guestbook works.
- A private dashboard runs locally and shows daily totals for page loads, résumé requests and selected demo files. Daily totals expire after 90 days.

### Changed

- The rooftop TV keeps its existing total and now counts page loads, including refreshes. Exploring rooms leaves the count alone.
- Ray tells the stories behind all seven projects in his own words, from walking updates between buildings on a USB drive to troubleshooting a touchscreen with a customer.

## 1.4.1 — Forward-Deployed Résumé — 2026-12-27

### Changed

- The navigation and Contact links now open Ray’s Forward-Deployed Software Engineer résumé. The PDF keeps its existing URL so saved links still work.

## 1.4.0 — Rooftop TV — 2026-12-26

### Added

- A pixel-art TV on the roof behind the RR garage shows the neighborhood’s visit count on desktop and mobile. The same TV appears on the workshop monitor.
- The counter registers one visit per browser tab session and refreshes every minute while the tab is visible. Reloading the page or exploring rooms keeps the same visit.
- The server stores only the total. Local development, Vercel previews and production keep separate counts.

## 1.3.0 — Behind the Screens — 2026-12-26

### Added

- Explore the desktop update builder in the upstairs office. Try a mixed-version rollout, reconnect a lane and see how the operator verifies that an update started successfully.
- Follow a Royal Twenty-one throw across the touchscreen, projector and scoreboard. Correct the throw, watch card selection or try the axe detection example.
- Compare historical and redesigned touchscreens for Krazy Darts Standard, Krazy Darts XL, Krazy Arrowz and Krazy Axes. Drag the divider or enlarge either view.
- Inspect a Hit the Jackpot reel frame by frame and see how trimming transparent pixels reduced storage. Separate timing tests show local browser results for loading, touch response and video playback.
- Open the RR workshop sketchbook to try a fictional delivery game, revise its rules with scripted suggestions and save an engineering brief.

### Changed

- The Work index now leads with software distribution, hardware integration and rendering performance. All seven stories are readable without running a demo.
- Each demonstration has a shareable chapter link. Back returns to the room with its controls and scroll position preserved.
- Demonstrations load on demand. Recordings load only when selected, and captions distinguish software captures, simulations and local measurements.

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
