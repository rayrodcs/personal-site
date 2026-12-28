// The Work index covers projects beyond the four places on the street.
export const projects = {
  'software-distribution': {
    field: 'Distributed systems',
    title: 'Updating a venue from one lane',
    intro: 'I built an online updater so an operator can start one rollout and let each lane figure out which files it needs. We’ve used it at customer locations.',
    paragraphs: [
      'We once changed the text on a button. To get those few words onto a machine in the next building, we had to rebuild the app, copy it to a USB drive and walk it over.',
      'I built an installer that anyone on the team could use without opening a terminal. Then I gave my manager a tool to package just the files that changed.',
      'When we took updates online, we had to account for lanes running different versions. One might need two patches to catch up, while the lane right next to it only needed the second one.',
      'I made one lane coordinate the rollout. Each machine checks its own version and picks the smallest compatible download from AWS. After the restart, the operator can see which lanes came back on the right version and retry just the ones that didn’t.',
    ],
  },
  'customer-accounts': {
    field: 'Full-stack web',
    title: 'A scorecard you can take home',
    intro: 'I connected a venue’s point-of-sale system to a web app so players could look up their results after they left.',
    paragraphs: [
      'The venue already had a PHP system that handled player accounts. I used its REST API for registration and account updates so players could use the same account online.',
      'I used SQL to tie each game’s results to the right player. Then I built the pages where they could pull up an old scorecard and see how their stats had changed over time.',
    ],
  },
  'physical-scoring': {
    field: 'Hardware integration',
    title: 'One throw, three displays',
    intro: 'In Royal Twenty-one, you throw a dart to hit, stand or double. I wrote the game logic and kept the touchscreen, projector and scoreboard in sync.',
    paragraphs: [
      'An infrared frame tells me where the dart landed. I calibrate the mapping for each board size so I can tell which target you hit. What happens next depends on the game. In Royal Twenty-one, you can even pick your next card with a dart.',
      'The bug that took more digging happened between throws. Sometimes the touchscreen was ready for the next turn while the projector was still on the last one. I logged the order the messages came in, then added a handshake so the game would wait for both displays.',
      'I rarely see the screens get out of sync now. When a response does come in late, I can follow the messages to see where things went wrong.',
    ],
  },
  'animation-rendering': {
    field: 'Performance',
    title: 'Making room for the next game',
    intro: 'I changed how we load animations across three products. In one game, just trimming transparent pixels cut the raw image data for three reels from 346.2 MiB to 62.5 MiB.',
    paragraphs: [
      'We used to unpack every GIF into individual frames and put them all in browser storage before you’d even picked a game. Each new game slowed down startup. Eventually we hit the storage limit and the app could freeze or crash.',
      'I built a demo that only loaded animations for the game you picked. I packed the frames into PNG sprite sheets, which meant I had to handle the timing myself. I wrote one playback API so I wouldn’t have to do that again for every game.',
      'We rolled it out across three products. Startup got faster and the storage crashes stopped.',
      'On the Raspberry Pi, I still had to watch how much memory the artwork took up. In Hit the Jackpot, most of each reel frame was empty space. I cut it out and kept the original drawing coordinates so the reels stayed put.',
    ],
  },
  'concept-handoff': {
    field: 'AI prototyping',
    title: 'From an idea to an engineering brief',
    intro: 'I showed our executives a prototype that helps turn a game pitch into rules an engineer can test. They gave me the go-ahead to keep building it.',
    paragraphs: [
      'Say your robot delivers a package but runs out of battery on the way home. Did you win? That’s the kind of thing I’d want to settle before I start writing the game.',
      'In the prototype, the person pitching the game sets the ground rules and decides which suggestions to keep. They can then export a brief for the developer.',
      'I scripted the suggestions for the demo I showed our executives. I still have to connect an AI model and test its suggestions against the rules. The rooftop delivery game is a fictional example I made for this site.',
    ],
  },
  'satellite-lab': {
    field: 'Embedded systems',
    title: 'Testing satellite navigation on Earth',
    intro: 'I wrote tools to simulate GPS and magnetometer readings so we could test a nanosatellite’s navigation software in the lab.',
    paragraphs: [
      'During my internship with the GLADOS team at the University at Buffalo, we had to test whether the satellite could tell which way it was pointing.',
      'I integrated gyroscope readings into the software alongside the simulated data. Our team used C, Python and NASA’s core Flight System to test guidance, navigation and control in simulated flights.',
      'The flight computer didn’t have much memory. To figure out how we were using it, we kept looking up function parameters by hand. I wrote a tool to pull them out for us.',
    ],
  },
  neighborhood: {
    field: 'Creative coding',
    title: 'Building this neighborhood',
    intro: 'I wanted you to be able to open the garage without making the clouds start over.',
    paragraphs: [
      'I split the street into layers in Aseprite so the garage door can open while the clouds keep moving. You can even pause the whole scene and still go inside.',
    ],
  },
} as const

export type ProjectId = keyof typeof projects
export const projectIds: ProjectId[] = [
  'software-distribution', 'physical-scoring', 'animation-rendering', 'customer-accounts',
  'concept-handoff', 'satellite-lab', 'neighborhood',
]
export const workshop = 'neighborhood/workshop'
export type Route = ProjectId | typeof workshop
export type RoomId = Exclude<Route, 'neighborhood'>
export const rooms = {
  'software-distribution': 'office',
  'customer-accounts': 'office',
  'physical-scoring': 'arcade',
  'animation-rendering': 'arcade',
  'satellite-lab': 'roof',
  'concept-handoff': 'workshop',
  [workshop]: 'workshop',
} as const

export const projectUrl = (id: Route) => '#work/' + id

export function currentProject(hash = location.hash): Route | undefined {
  const [path] = hash.split('?')
  if (path === projectUrl(workshop)) return workshop
  return projectIds.find(id => projectUrl(id) === path)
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
