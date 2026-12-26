# Ray Rodriguez Portfolio

[View the live portfolio](https://rayrod.dev/)

[Changelog · v1.4.0](CHANGELOG.md)

![Ray Rodriguez portfolio preview](ray-portfolio/public/og-image.png)

I build web apps, cloud services and software that talks to hardware. My portfolio brings that work to a New York block inspired by the things I love.

## Explore the neighborhood

Follow the gold pixel arrows to find places to visit. The little TV on the roof behind the RR garage shows the neighborhood’s visit count. Watch the parked Skyline for a few seconds and you’ll see its taillights shimmer on the pavement and a puff of exhaust drift past the bumper.

- The upstairs desk opens a three-lane update example at `#work/software-distribution`. Select a monitor for the desktop builder, mixed versions, installation and recovery.
- The arcade explores scoring, display timing and a touchscreen calibration fix at `#work/physical-scoring`. Select the controller to follow one Royal Twenty-one turn across displays, compare an axe throw and inspect four touchscreen redesigns.
- Select the RR garage to watch Ray walk to the workbench while the story opens in the sky at `#work/neighborhood`. Choose **Step inside** for the layer inspector at `#work/neighborhood/workshop` or **Back to street** to walk back.
- The dish opens a rooftop sensor simulation at `#work/satellite-lab`.
- Select the office laptop for `#work/customer-accounts` or the arcade cabinet for `#work/animation-rendering`. Inspect the reel frames for a storage comparison and local browser measurements.
- The sketchbook in the workshop opens `#work/concept-handoff`. Try a fictional delivery route, revise the rules and save the brief. Suggestions run locally from scripted rules.

The Work index links directly to all seven stories. Append a chapter to share a deeper view, for example `#work/software-distribution?chapter=delivery`. Use Tab and Enter to explore with the keyboard. Escape or Back returns to the previous view. A pause control and reduced-motion mode keep the street and rooms usable as stills.

## Local Development

Use Node 22.24.0 or a compatible release. Run these commands from the repository root.

```bash
cd ray-portfolio
npm ci
npm run dev
```

Vite will print the local development URL in the terminal.

## Rooftop visit counter

The TV counts one visit per browser tab session, including visits that start at a project link. A session flag keeps reloads and room changes from counting again. If the browser blocks session storage, the flag lasts until the page reloads. The total starts when counting is enabled. It measures visits, so the same person can visit more than once.

The page registers an arrival through `POST /api/visits` and reads the total with `GET /api/visits` every minute while the tab is visible. Only the total is stored on the server. Local Vite sessions use `.neighborhood/visits.json`. Hosted visits use the existing Redis connection with separate keys for production (`ray:visits`) and Vercel previews (`ray:visits:preview`).

## Listening status and guestbook

The Chat button and Contact section open the same public guestbook. While open, it checks for notes every five seconds. It keeps the newest 50 notes with an optional display name and a 240-character message. The server rejects common English profanity and common links and allows one post per address every 15 seconds. Display names are unverified. Review public posts and remove unwanted entries from storage as needed.

Local development and preview use the ignored `.neighborhood/` directory. Vite serves all three APIs. Static hosting of `dist` alone does not run them.

### Connect your Spotify account locally

1. Create a Web API app in the [Spotify developer dashboard](https://developer.spotify.com/dashboard) with the exact redirect URI `http://127.0.0.1:43821/callback`.
2. Set `SPOTIFY_CLIENT_ID=your_client_id` in `ray-portfolio/.env.local`. No client secret is needed.
3. From `ray-portfolio`, run `npm run spotify`. Open the printed authorization link, sign in and approve current playback access. Start or restart `npm run dev`.

The helper uses [authorization code with PKCE](https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow) and a loopback listener. Only the account owner signs in. The status checks every 15 seconds while the landing page is active. Paused music, local files and podcasts yield an idle state. Reconnect if the [refresh token expires](https://developer.spotify.com/documentation/web-api/tutorials/refreshing-tokens). Keep the token private.

### Hosting configuration

The `api/` handlers run on Vercel with `ray-portfolio` as the project root. Configure a private [Upstash Redis REST](https://upstash.com/docs/redis/features/restapi) database with `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for persistent notes, throttling and Spotify token rotation. The comment list is `ray:guestbook`. Missing storage returns an unavailable guestbook.

For hosted Spotify, provide `SPOTIFY_CLIENT_ID` and `SPOTIFY_REFRESH_TOKEN` as server environment variables. Use a separate authorization for hosting. The helper stores its latest refresh token as a JSON string in `.neighborhood/spotify.json`. Set the variable to the value without quotes. Reauthorize locally afterward to avoid sharing a rotating token between environments. Keep credentials out of Git, public files and all `VITE_` variables.

## Available Scripts

```bash
npm run dev      # Start the development server
npm run build    # Type-check and create a production build
npm run lint     # Run ESLint
npm test         # Check guestbook and playback handlers
npm run preview  # Preview the production build locally
```

Run these commands from the `ray-portfolio` directory.

## Design and Architecture

React 19 renders the live text, navigation and project links. Canvas 2D draws a native-resolution street every 80 ms while visible. The actor, garage and street lighting have separate playback controls. Both compositions share the same renderer. Each uses its own coordinates for the artwork and the corresponding HTML links.

- `src/components/street.ts` handles scene loading, timing and compositing.
- `src/components/skyline.ts` uses a separate body outline for each layout to keep the wheels still. The taillights and exhaust share the street clock and respect pause and reduced motion.
- `src/data/neighborhood.ts` supplies project text and interactive regions to the street and Work index.
- `src/components/StoryExamples.tsx` runs local simulations and the workshop inspector. All examples use fictional data.
- `src/data/chapters.ts` lists the supported chapters per story. The room stays mounted during inspection. Stepping between chapters replaces the current history entry.
- `src/exhibits` loads on demand. `public/exhibits` holds prepared operator and game captures, a reduced reel sample and two silent clips. Clips load only when requested. Keep original recordings, project sources and private reference documents outside the site.
- `src/sections/Room.tsx` pairs the story and controls with each scene. `src/components/camera.ts` animates a snapshot of the street on entry and return.
- `public/rooms` contains room compositions, portrait crops, the frame strip and artwork for the rest of the page.
- `public/neighborhood` contains the stills, scenery, sprite atlases and timing data. Keep editable masters and private review material outside the checkout.
- Vite builds the TypeScript application, Tailwind CSS and section styles. The fonts are served locally.

### Checking street animation changes

Keep each layout’s sprite sheet and frame data together when exporting artwork. For example, `phone.json` contains the frame coordinates for `phone-sprites.webp`. Replacing just one can put the wrong artwork on screen.

On desktop and a portrait phone, open the RR garage and check that Ray stops beside the open door facing the workbench. Try **Back to street** halfway through the walk and watch for jumps in Ray’s position or shadow. Pause the street to check that the Skyline stops moving too.

## Deployment

The production site is deployed through Vercel at [rayrod.dev](https://rayrod.dev/). Updates pushed to the connected production branch are built and deployed automatically by Vercel.

## Asset Usage

The branding, résumé, artwork and sprites are personal portfolio materials. The commercial software images and clips are shown with permission and belong to their respective owners. These assets are not licensed for reuse or redistribution.
