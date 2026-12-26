---
name: Ray Rodriguez
description: A New York street in pixel art links Ray’s engineering projects.
colors:
  sky: "#00051f"
  paper: "#fff6e8"
  blue: "#10adff"
  yellow: "#ffca3a"
  secondary: "#bccae6"
  line: "#253054"
  ground: "#040a21"
  field: "#64caff"
  arcade: "#ffab62"
typography:
  display:
    fontFamily: "Tomorrow, sans-serif"
    fontSize: "min(7.05cqw, 10.6svh)"
    fontWeight: 700
    lineHeight: 0.91
    letterSpacing: "-.022em"
  room-title:
    fontFamily: "Tomorrow, sans-serif"
    fontSize: "clamp(2.25rem, 3.8vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-.035em"
  intro:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "clamp(1.125rem, 1.95cqw, 2.125rem)"
    fontWeight: 500
    lineHeight: 1.38
    letterSpacing: "-.025em"
  headline:
    fontFamily: "Inter, sans-serif"
    fontSize: "clamp(2rem, 4.3vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-.038em"
  title:
    fontFamily: "Inter, sans-serif"
    fontSize: "clamp(1.35rem, 2.65vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-.027em"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.65
  label:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: ".94rem"
    fontWeight: 600
    lineHeight: 1.6
rounded:
  hint: "3px"
  circle: "50%"
spacing:
  gutter: "clamp(1.25rem, 6vw, 5rem)"
  section: "clamp(3.25rem, 7vw, 6.5rem)"
  row: "1.8rem"
components:
  navigation:
    textColor: "{colors.paper}"
  action:
    textColor: "{colors.yellow}"
  action-hover:
    textColor: "{colors.paper}"
  pause:
    rounded: "{rounded.circle}"
    size: "44px"
  project-row:
    padding: "1.8rem 0"
    textColor: "{colors.paper}"
  disclosure:
    textColor: "{colors.paper}"
    padding: ".75rem 0"
---

# Design System: Ray Rodriguez

## Overview

**Creative North Star: "Ray’s New York block"**

Ray’s red cap and blue coupe stand out against an indigo skyline. Warm light from the arcade meets the cool blue of the RR garage shutter.

Crisp live type sits over the open sky. Four destinations lead to interactive rooms where the equipment demonstrates an engineering decision. The ruled project index groups the work by discipline.

**Key Characteristics**

- Sharp pixel edges and discrete sprite frames
- Cream and blue display type
- Yellow links with directional arrows

## Colors

Marquee yellow marks actions, selection and keyboard focus. Electric blue picks out the surname and disclosure icons. Sky blue labels disciplines and locations. The arcade uses warm orange for its location.

Use warm cream on midnight indigo for the street. The reading area pairs deep navy with pale blue grey paragraphs and slate indigo rules.

## Typography

Tomorrow sets the uppercase name in two lines and room titles in sentence case. JetBrains Mono carries navigation, introduction, actions and instrument readings. Inter carries section headings, index titles and prose. Keep paragraphs within 66ch on the home page and 62ch in rooms.

Use place names in street hints and engineering disciplines in the index. Keep project titles consistent between them.

## Layout

Anchor the street to the bottom of the view. Use the 836 × 522 composition by default. Portrait screens up to 600px wide use the 432 × 935 composition, 5.5% side padding and a 13.5vw name.

On shorter portrait phones (width at least half the height), reduce the composition height from 216.44vw to 196vw and the name to 12vw. Shift the moon and satellite clear of navigation while keeping Ray’s feet in view.

Center home sections within 75rem. At 720px and below, stack the split sections and move the discipline below the project title.

Rooms use two columns within 96rem. Keep the square scene and controls sticky on the left when height permits, with the title and story on the right. At 850px and below, stack the title, dedicated landscape crop (100:66), controls and story within 40rem. Inset text by 5vw and align interactive regions to the crop.

## Elevation & Depth

Light masks brighten the selected building. A subtle shadow behind sky text preserves contrast. Stars continue through the rooms and reading area. Water fades behind the index and moves in four steps below Contact. Thin rules separate flat project rows.

## Shapes

Keep pixel edges crisp. Hints have slightly softened corners. The pause control is circular.

## Components

- **Navigation** keeps the RR mark on the left and four text links visible across sizes. Rooms show Back, location, Work and playback across the top.
- **Actions** pair bold mono text with an arrow. On hover the text turns cream and the arrow moves 2px right unless motion is reduced.
- **Listening status** sits beside Ray on desktop and beside Chat on phones. Four small bars animate only during playback and respect the motion controls. Show the current track and artist, or a quiet Spotify state without history.
- **Chat** opens a public guestbook over the street with a waterfront header. Keep the same option in Contact.
- **Rooftop TV** rests on the building behind the garage. Blue pixel lettering and amber digits show the shared visit count. Keep it clear of the bridge lights and the garage link in both compositions.
- **Street links** reveal a hint on hover or keyboard focus. Use a 3px yellow focus outline with a 4px offset.
- **Entrance** types the role once at 35ms per character. Keep the neighbors and satellite secondary to Ray. The garage story replaces the introduction while Ray walks over. Step inside opens the workshop.
- **Playback** uses 80ms street frames. A camera push connects street entrances to rooms. Index links skip the push. Reduced motion starts still and skips typing and camera movement. Manual controls remain usable.
- **Office** monitors demonstrate a release and retry across three lanes. The laptop opens the player scorecard example.
- **Arcade** pairs a playable target with timing and calibration controls. The cabinet opens a six-frame playback example.
- **Rooftop** pairs the turn slider with a rotating satellite and live sensor values.
- **Workshop** lets visitors enlarge the monitor, toggle street layers and reveal the link areas. The paper sketchbook opens a fictional design exercise.
- **Engineering stories** lead with a first-person result and a text action that duplicates the room prop. Keep the narrative readable without a demonstration.
- **Closer views** keep the room behind the equipment. Preserve software proportions and put explanations beside it on desktop and below it on phones. Distinguish development captures, simulations and local measurements. Load media on request and keep the manual controls usable while paused.
- **Project rows** align discipline, title with summary, and arrow. The whole row opens the story.
- **Disclosures** rotate a blue plus 45 degrees when open.

## Do's and Don'ts

- Do keep the RR mark and original lighting masks with the street.
- Do keep every project reachable through text links.
- Don't smooth the sprites or stretch the artwork out of proportion.
- Don't make readers wait for Ray’s walk to finish.
