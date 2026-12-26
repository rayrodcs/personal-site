// The Work index covers projects beyond the four places on the street.
export const projects = {
  'software-distribution': {
    field: 'Cloud infrastructure',
    title: 'Updating a venue from one lane',
    intro: 'I built a release tool that lets each machine choose its own update path. If one loses its connection, the others keep going.',
    paragraphs: [
      'We once changed the text on a button. To get those few words onto a machine in the next building, we had to rebuild the app, copy it to a USB drive and walk it over.',
      'I built an installer that anyone on the team could use without opening a terminal. Then I gave my manager a tool to package just the files that changed.',
      'The next challenge was getting updates to customers online. Each lane in a venue runs its own copy of the app, and the lanes can be several versions apart.',
      'I made it possible to start an update from one lane. That machine coordinates the others. Each lane checks its own version and picks the smallest compatible download from AWS.',
    ],
  },
  'customer-accounts': {
    field: 'Full-stack web',
    title: 'A scorecard you can take home',
    intro: 'I connected a venue’s point-of-sale system to a web app so players could look up their results after they left.',
    paragraphs: [
      'A player registers at the venue, plays a few rounds and heads home. Later, they want to see how they did. The venue already had their account in its point-of-sale system. I needed to get their results back to that same person on the web.',
      'I connected registration and account updates to the existing PHP system through its REST API. I used SQL to store each player’s results and built the pages where they could look through their scorecards and compare their stats over time.',
    ],
  },
  'physical-scoring': {
    field: 'Device integration',
    title: 'When two screens disagree',
    intro: 'I mapped sensor readings to scores and tracked down a timing bug between a touchscreen and a projector.',
    paragraphs: [
      'When a dart hits the board, an infrared frame reports a position. I map those coordinates onto the target the player sees. The same reading can land in a different spot on a larger board, so I calibrate the mapping before applying the scoring rules.',
      'The harder bug showed up between throws. Sometimes the touchscreen and projector disagreed about what came next. I added logging to trace the order of the messages, then built a handshake so the software could check that both sides were ready.',
      'I rarely see the screens get out of sync now. When a response does come in late, I can follow the messages to see where things went wrong.',
    ],
  },
  'animation-rendering': {
    field: 'Performance',
    title: 'Loading only the game you picked',
    intro: 'I stopped preloading every animation at startup and built a sprite sheet API that three products now share.',
    paragraphs: [
      'Before anyone picked a game, we were unpacking GIFs for every game into individual frames and putting them in browser storage. Each new game made startup slower. Eventually we hit the storage limit and the app could freeze or crash.',
      'I proposed loading animations as soon as someone chose a game. I built a demo that packed the frames into PNG sprite sheets. That meant I had to handle the timing myself, so I put frame selection and playback behind a single API.',
      'We rolled it out across three products. Startup got faster and the storage crashes stopped. The next time I built a game, I could call the animation where I needed it and get back to the rules, scoring and artwork.',
    ],
  },
  'satellite-lab': {
    field: 'Embedded systems',
    title: 'Testing satellite navigation on Earth',
    intro: 'I integrated gyroscope readings and wrote tools to simulate GPS and magnetometer data in a university lab.',
    paragraphs: [
      'How do you test which way a satellite is pointing while it’s still in the lab? I worked on that question during my research internship with the GLADOS team at the University at Buffalo.',
      'I integrated gyroscope readings into the software and built tools that let us feed it simulated GPS and magnetometer readings. Our team used C, Python and NASA’s core Flight System to test guidance, navigation and control in simulated flights.',
      'The flight computer had limited memory. To help the team investigate how we were using it, I automated the work of looking up function parameters by hand.',
    ],
  },
  neighborhood: {
    field: 'Creative coding',
    title: 'Building this neighborhood',
    intro: 'I wanted you to be able to open the garage without making the clouds start over.',
    paragraphs: [
      'I split the street into Aseprite layers so the clouds and garage can run on separate clocks. Pause the canvas and the React links still work.',
    ],
  },
} as const

export type ProjectId = keyof typeof projects
export const projectIds = Object.keys(projects) as ProjectId[]
export const workshop = 'neighborhood/workshop'
export type Route = ProjectId | typeof workshop
export type RoomId = Exclude<Route, 'neighborhood'>
export const rooms = {
  'software-distribution': 'office',
  'customer-accounts': 'office',
  'physical-scoring': 'arcade',
  'animation-rendering': 'arcade',
  'satellite-lab': 'roof',
  [workshop]: 'workshop',
} as const

export const projectUrl = (id: Route) => '#work/' + id

export function currentProject(): Route | undefined {
  if (location.hash === projectUrl(workshop)) return workshop
  return projectIds.find(id => projectUrl(id) === location.hash)
}

// Shared by the camera, glow and street link.
export const dish = { desktop: [688, 134], phone: [335, 383] } as const

// Include signs and windows in each target, in native V4 coordinates.
export const destinations = [
  {
    id: 'satellite-lab', place: 'Rooftop dish', light: 'Roof',
    area: {
      desktop: [dish.desktop[0] - 22, dish.desktop[1] - 23, 44, 46],
      phone: [dish.phone[0] - 26, dish.phone[1] - 26, 52, 52],
    },
  },
  {
    id: 'physical-scoring', place: 'Arcade', light: 'Arcade',
    area: { desktop: [530, 309, 170, 133], phone: [212, 574, 165, 143] },
  },
  {
    id: 'software-distribution', place: 'Upstairs office', light: 'Office',
    area: { desktop: [581, 219, 118, 85], phone: [257, 475, 107, 91] },
  },
  {
    id: 'neighborhood', place: 'RR garage', light: 'RR',
    area: { desktop: [411, 278, 109, 112], phone: [111, 555, 96, 120] },
  },
] as const
