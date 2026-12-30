import type { UnlockStep } from '@/data/unlocks'

export type PlatformId = 'dreamcast' | 'arcade' | 'psp' | 'pc'

export interface StartGuide {
  readonly id: string
  /** Tab label. */
  readonly label: string
  /** Tab artwork. Tabs without artwork show their label. */
  readonly image?: string
  readonly eyebrow: string
  readonly title: string
  readonly intro: string
  readonly status: string
  readonly steps: readonly UnlockStep[]
  readonly sourceNote: string
}

export interface ModeGuide extends StartGuide {
  /** Name in the address. Systems can share one. */
  readonly slug: string
  readonly platform: PlatformId
}

const manualAndCode = 'Based on the US Dreamcast manual and the program code of the US release. Other regional releases may differ.'
const capcomAndPlayers = 'Based on Capcom’s Fighting Collection 2 website, the Steam page, and player reports. Capcom doesn’t publish a full mode list for Power Stone 2.'
const pspSources = 'Based on press reviews and community cheat lists for Power Stone Collection. We haven’t checked these against the PSP manual or the game itself.'
const arcadeSources = 'Based on player reports about the NAOMI version and the matching Arcade Mode in the US Dreamcast program code. We haven’t checked an original cabinet.'

export const platformGuides: readonly (StartGuide & { readonly id: PlatformId })[] = [
  {
    id: 'dreamcast',
    label: 'Dreamcast',
    image: '/media/consoles/dc-console-small-withshadow-compressed.png',
    eyebrow: 'Home console',
    title: 'Dreamcast',
    intro: 'The most complete way to play: Adventure Mode, Mel’s Item Shop, item mixing, and custom team battles are all here.',
    status: '1–4 players',
    sourceNote: manualAndCode,
    steps: [
      { title: 'Plug everything in first', description: 'Connect one controller per player before you turn the console on. The Dreamcast has four controller ports, so four people can play without an adapter.' },
      { title: 'Add a VMU to save', description: 'Put a memory unit in slot 1 of the controller before powering on. Without one, your unlocks, gold, and items are gone when you switch off.', requirement: '5 free blocks' },
      { title: 'Learn the buttons', description: 'X attacks, A jumps, and B is Action: pick up items, climb, grab poles, and board vehicles. Y drops the item you’re holding. You can change these under Button Config in Game Options.' },
      { title: 'Collect three Power Stones', description: 'Three stones transform your fighter. While transformed, press X for a Power Drive, or L or R for one of your two Power Fusions. Each one drains the gauge that keeps you transformed.', link: { label: 'See each fighter’s moves', to: '/characters' } },
      { title: 'Start with Arcade Mode', description: 'It’s the quickest way to learn, and finishing runs with different fighters unlocks characters and stages.', link: { label: 'See what you can unlock', to: '/unlocks/dreamcast' } },
    ],
  },
  {
    id: 'arcade',
    label: 'Arcade',
    image: '/media/consoles/arcade-cabinet-small-withshadow-compressed.png',
    eyebrow: 'Sega NAOMI cabinet',
    title: 'Arcade',
    intro: 'The original April 2000 release. It’s one straight run to the final boss, with no Adventure Mode, Item Shop, or saved progress.',
    status: '1–4 players',
    sourceNote: arcadeSources,
    steps: [
      { title: 'Find a cabinet', description: 'Look for a venue running Power Stone 2 on Sega NAOMI hardware. Cabinets vary, so ask how many players the setup supports before you bring a group.' },
      { title: 'Check the control panel', description: 'The game uses three basic actions: attack, jump, and action. Button order can vary by cabinet, so follow the labels on the panel.' },
      { title: 'Go for the stones', description: 'Knock Power Stones out of the other fighters and collect three to transform. Until then, open treasure boxes for weapons.', link: { label: 'Browse the items', to: '/items' } },
      { title: 'No cabinet nearby?', description: 'Capcom Fighting Collection 2 is based on this arcade version and is the easiest way to play it today.' },
    ],
  },
  {
    id: 'psp',
    label: 'PSP',
    image: '/media/consoles/psp-console-small-withshadow-compressed.png',
    eyebrow: 'Portable compilation',
    title: 'PSP',
    intro: 'Power Stone Collection (2006) puts both games on one disc. It keeps Adventure Mode and adds widescreen, training, new weapons, and extra characters.',
    status: '1–4 players over ad hoc wireless',
    sourceNote: pspSources,
    steps: [
      { title: 'Get Power Stone Collection', description: 'Power Stone 2 wasn’t sold separately on PSP. Look for the collection, which includes the first game too.' },
      { title: 'Choose your picture', description: 'The game supports the PSP’s wide screen, or you can switch back to the original 4:3 shape.' },
      { title: 'Warm up in training', description: 'This version adds a training mode, a good place to try each fighter’s Power Drive and Power Fusions.' },
      { title: 'Unlock the hidden fighters', description: 'Pride, Mel, Kraken, and Valgas are all tied to 1 vs. 3 Mode in this version.', link: { label: 'See the PSP unlocks', to: '/unlocks/psp' } },
      { title: 'Expect some waiting', description: 'Reviewers noted long loading times between matches. The fights themselves aren’t affected.' },
    ],
  },
  {
    id: 'pc',
    label: 'PC',
    image: '/media/consoles/pc-small-withshadow-compressed.png',
    eyebrow: 'Modern re-release',
    title: 'PC',
    intro: 'Power Stone 2 is one of eight games in Capcom Fighting Collection 2 (2025). It’s the arcade version with online play, so there’s no Adventure Mode or Item Shop.',
    status: 'Also on PS4, Switch, and Xbox One',
    sourceNote: capcomAndPlayers,
    steps: [
      { title: 'Buy it on Steam', description: 'Get Capcom Fighting Collection 2, then pick Power Stone 2 from its game list.', link: { label: 'Open the Steam page', href: 'https://store.steampowered.com/app/2400430/Capcom_Fighting_Collection_2/' } },
      { title: 'Check your buttons', description: 'You can remap the controls, and the marquee card shows them at any time while you play offline.' },
      { title: 'Turn on Pride and Mel', description: 'Open Game Settings, then EX Settings, and switch on Hidden Characters. There’s nothing to unlock.' },
      { title: 'Pick a soundtrack', description: 'EX Settings also has Sound Style: Original, or the remixed Ver.2K25. Your choice carries into online matches.' },
      { title: 'Save when you like', description: 'You can pause and resume single-player runs, retry a hard fight, and lower the difficulty.' },
    ],
  },
]

export const modeGuides: readonly ModeGuide[] = [
  {
    id: 'dreamcast-original',
    slug: 'original',
    platform: 'dreamcast',
    label: 'Original',
    image: '/media/menus/dc/dc-menu-original-compressed.png',
    eyebrow: 'Dreamcast mode',
    title: 'Original',
    intro: 'Build your own match. Choose who plays, who’s on which team, and where you fight. The last team standing wins.',
    status: '1–4 players',
    sourceNote: `${manualAndCode} The code shows a different label for two, three, and four teams; we matched the three logos to them by name.`,
    steps: [
      { title: 'Set up four slots', description: 'Move between the four windows with L and R. Set each one to a human player, the computer, or off.' },
      { title: 'Pick team colors', description: 'Fighters with the same color are on the same team. You need at least two colors in play to start.' },
      { title: 'Two colors: Team Battle', description: 'Two sides face off. Use it for 1-on-1, 2-on-2, or one player against three.', image: '/media/menus/mode-teambattle-compressed.png' },
      { title: 'Three colors: 3 Team Battle', description: 'A pair and two solo fighters, or three solo fighters if you leave a slot off.', image: '/media/menus/mode-3teambattle-compressed.png' },
      { title: 'Four colors: Battle Royal', description: 'Everyone for themselves. Unlike Arcade Mode, the fight continues until only one fighter is left.', image: '/media/menus/mode-battleroyal-compressed.png' },
      { title: 'Choose fighters, then a stage', description: 'Pick each fighter and press Start to reach Stage Select. Five stages are open from the beginning, plus Random. The boss arenas only appear in matches with one or two fighters.', link: { label: 'Unlock more stages', to: '/unlocks/dreamcast' } },
    ],
  },
  {
    id: 'dreamcast-1on1',
    slug: '1-on-1',
    platform: 'dreamcast',
    label: '1-on-1',
    image: '/media/menus/dc/dc-menu-1on1-compressed.png',
    eyebrow: 'Dreamcast mode',
    title: '1-on-1',
    intro: 'One opponent at a time, with nobody else getting in the way. Play a friend, or fight the computer all the way to the final boss.',
    status: '1–2 players',
    sourceNote: manualAndCode,
    steps: [
      { title: 'Play alone or with a friend', description: 'Two players always fight each other here. To team up, choose Arcade Mode instead.' },
      { title: 'Knock out your opponent', description: 'The last fighter standing wins the match.' },
      { title: 'Control the stones', description: 'With only one rival, every stone you hold is one they can’t use. Hit them to knock theirs loose.' },
      { title: 'Finish the run', description: 'Beating the final boss counts toward the same character and stage unlocks as Arcade Mode.', requirement: 'Counts toward unlocks', link: { label: 'See what you can unlock', to: '/unlocks/dreamcast' } },
    ],
  },
  {
    id: 'dreamcast-arcade',
    slug: 'arcade',
    platform: 'dreamcast',
    label: 'Arcade Mode',
    image: '/media/menus/dc/dc-menu-arcade-compressed.png',
    eyebrow: 'Dreamcast mode',
    title: 'Arcade Mode',
    intro: 'A five-match run to the final boss. Four fighters start each regular match and two survive, so you don’t have to beat everyone yourself.',
    status: '1–4 players',
    sourceNote: manualAndCode,
    steps: [
      { title: 'Pick a fighter and a first stage', description: 'Friends can join by pressing Start on their controllers. With exactly two players, the game asks whether you want to cooperate or compete.' },
      { title: 'Be one of the last two standing', description: 'A regular match ends when two of the four fighters are knocked out. Both survivors move on.' },
      { title: 'Beat the clock', description: 'If time runs out, sudden death cuts everyone’s health to almost nothing. If nobody settles it then, the match is a draw.' },
      { title: 'Choose where to go next', description: 'After most matches you pick between two stages. The third match is always Pharaoh Walker, and the fifth is the final boss, Dr. Erode.', link: { label: 'Study the bosses', to: '/enemies' } },
      { title: 'Finish with different fighters', description: 'You can continue after losing. Each new fighter you finish with counts toward more characters and stages.', requirement: 'Counts toward unlocks', link: { label: 'See what you can unlock', to: '/unlocks/dreamcast' } },
    ],
  },
  {
    id: 'dreamcast-adventure',
    slug: 'adventure',
    platform: 'dreamcast',
    label: 'Adventure',
    image: '/media/menus/dc/dc-menu-adventure-compressed.png',
    eyebrow: 'Dreamcast mode',
    title: 'Adventure',
    intro: 'The solo mode for collectors. Fight through the stages, gather gold and cards, then spend and mix them at Mel’s Item Shop.',
    status: '1 player',
    sourceNote: manualAndCode,
    steps: [
      { title: 'Use a VMU', description: 'This mode is all about what you bring home, so make sure you can save it.', requirement: 'VMU recommended' },
      { title: 'Pick up everything', description: 'Grab gold, items, and materials as you fight. After each stage, the game lists what you’ve collected.' },
      { title: 'Hit the Secret Points', description: 'Stages hide spots that release treasure when you attack them.' },
      { title: 'Finish fast', description: 'You earn a better reward for a quick run, and beating bosses quickly gives you more bonus boxes.' },
      { title: 'Visit Mel’s Item Shop', description: 'Your gold and cards go to the shop when the run ends. Buy items there, or mix two cards to make something new.', link: { label: 'Look up a recipe', to: '/recipes' } },
      { title: 'Use your creations elsewhere', description: 'Turn on Extra Item in Extra Options and the items you’ve made or found can appear in the other modes. Adventure runs don’t count toward character unlocks.' },
    ],
  },
  {
    id: 'arcade-run',
    slug: 'arcade',
    platform: 'arcade',
    label: 'Arcade Run',
    eyebrow: 'Arcade mode',
    title: 'Arcade Run',
    intro: 'The cabinet has one way to play: a run of four-fighter matches with boss fights along the way. The Dreamcast’s Arcade Mode recreates it.',
    status: '1–4 players',
    sourceNote: arcadeSources,
    steps: [
      { title: 'Start, or join in', description: 'Pick a fighter. The computer fills any spots that aren’t taken by players.' },
      { title: 'Outlast two fighters', description: 'Each regular match ends when two of the four are knocked out, and both survivors move on. You can’t play until only one is left.' },
      { title: 'Beat both bosses', description: 'Expect Pharaoh Walker partway through and Dr. Erode at the end.', link: { label: 'Study the bosses', to: '/enemies' } },
      { title: 'Want custom teams?', description: 'Choosing your own teams and playing to the last fighter came later, in the Dreamcast’s Original Mode.' },
    ],
  },
  {
    id: 'psp-1vs3',
    slug: '1-vs-3',
    platform: 'psp',
    label: '1 vs. 3',
    eyebrow: 'PSP mode',
    title: '1 vs. 3',
    intro: 'New to this version: just you against three opponents. It’s also how you unlock the hidden fighters.',
    status: '1 player',
    sourceNote: pspSources,
    steps: [
      { title: 'Start with Falcon', description: 'Beat the mode as Falcon to unlock Kraken. Do it without continuing and you’ll unlock Pride as well.' },
      { title: 'Keep moving', description: 'Three opponents can surround you quickly. Stay out of the middle, and use the stage to split them up.' },
      { title: 'Transform early', description: 'Three stones are your best answer to being outnumbered. Save your Power Fusions for when they bunch together.' },
      { title: 'Follow the chain', description: 'Beat it as Pride for Mel, and as Kraken for Valgas.', link: { label: 'See the PSP unlocks', to: '/unlocks/psp' } },
    ],
  },
  {
    id: 'psp-original',
    slug: 'original',
    platform: 'psp',
    label: 'Original',
    eyebrow: 'PSP mode',
    title: 'Original',
    intro: 'The custom match mode carried over from Dreamcast, and the one to pick when friends are nearby.',
    status: 'Up to 4 players',
    sourceNote: pspSources,
    steps: [
      { title: 'Choose who’s playing', description: 'Fight the computer on your own, or connect up to four PSP systems over ad hoc wireless.' },
      { title: 'Set the teams', description: 'Play in teams or put three fighters against one.' },
      { title: 'Pick a stage and fight', description: 'The basics match the Dreamcast version, so its guide is a good starting point. Menus may differ.' },
    ],
  },
  {
    id: 'psp-adventure',
    slug: 'adventure',
    platform: 'psp',
    label: 'Adventure',
    eyebrow: 'PSP mode',
    title: 'Adventure',
    intro: 'The Dreamcast’s solo collecting mode, in your pocket. Earn gold and items, then combine them into new gear.',
    status: '1 player',
    sourceNote: pspSources,
    steps: [
      { title: 'Collect as you fight', description: 'Pick up the gold and items that drop during each stage.' },
      { title: 'Combine what you find', description: 'Use the Item Shop to turn your finds into new items.', link: { label: 'Look up a recipe', to: '/recipes' } },
      { title: 'Treat our recipes as a guide', description: 'The recipes on this site come from the Dreamcast version. We haven’t confirmed that every one works the same way on PSP.' },
    ],
  },
  {
    id: 'pc-arcade',
    slug: 'arcade',
    platform: 'pc',
    label: 'Arcade',
    eyebrow: 'PC mode',
    title: 'Arcade',
    intro: 'The original arcade run with modern comforts: adjustable difficulty, saving, and retries.',
    status: 'Solo or with friends',
    sourceNote: capcomAndPlayers,
    steps: [
      { title: 'Set the difficulty', description: 'Lower it for your first few runs. You can always raise it later.' },
      { title: 'Be one of the last two standing', description: 'As in the arcade, regular matches end when two of the four fighters are out, and both survivors move on.' },
      { title: 'Save before a boss', description: 'If Pharaoh Walker or Dr. Erode beats you, retry the fight without starting over.', link: { label: 'Study the bosses', to: '/enemies' } },
      { title: 'Chase a record', description: 'Try the online High Score Challenge, or earn the Fighter Awards for each game.' },
    ],
  },
  {
    id: 'pc-versus',
    slug: 'versus',
    platform: 'pc',
    label: 'Versus',
    eyebrow: 'PC mode',
    title: 'Versus',
    intro: 'Skip the run and go straight to a match on a stage you choose.',
    status: 'Offline',
    sourceNote: capcomAndPlayers,
    steps: [
      { title: 'Choose your fighters', description: 'Pride and Mel are available if you’ve turned on Hidden Characters in EX Settings.' },
      { title: 'Pick a stage', description: 'Players report four extra stages: hold Start while you select any stage except the castle.', requirement: 'Player-reported' },
      { title: 'Know the limits', description: 'You can’t set up custom teams here as you can in the Dreamcast’s Original Mode.' },
    ],
  },
  {
    id: 'pc-training',
    slug: 'training',
    platform: 'pc',
    label: 'Training',
    eyebrow: 'PC mode',
    title: 'Training',
    intro: 'Pick any fighter and any stage, and practice for as long as you like.',
    status: '1 player',
    sourceNote: capcomAndPlayers,
    steps: [
      { title: 'Turn on the displays', description: 'Show your inputs and damage numbers to see what each attack does.' },
      { title: 'Practice your transformation', description: 'Try your fighter’s Power Drive and both Power Fusions, on the ground and in the air.', link: { label: 'See each fighter’s moves', to: '/characters' } },
      { title: 'Learn the stages', description: 'Arenas move and change during a match. Knowing what’s coming is half the fight.', link: { label: 'Browse the stages', to: '/levels' } },
    ],
  },
]

export const playGuides: readonly (StartGuide & { readonly slug: string })[] = [
  {
    id: 'local-play',
    slug: 'local',
    label: 'Local Play',
    image: '/media/consoles/couch-small-compressed.png',
    eyebrow: 'Same room',
    title: 'Local Play',
    intro: 'Power Stone 2 is at its best with four people in one room. Here’s what each version needs.',
    status: 'Up to 4 players',
    sourceNote: 'Based on the US Dreamcast manual, GameSpot’s 2006 review of Power Stone Collection, and the Capcom Fighting Collection 2 Steam page.',
    steps: [
      { title: 'Dreamcast', description: 'You need one console, one copy, and a controller for each player. Plug them in before turning it on. Use Original Mode for free-for-alls and teams, or Arcade Mode to take on the bosses together.', requirement: 'Best for four players' },
      { title: 'PSP', description: 'Everyone needs their own PSP and their own copy, connected over ad hoc wireless. Game Sharing only sends a single-player demo.', requirement: 'One copy each' },
      { title: 'PC', description: 'Capcom Fighting Collection 2 supports shared-screen versus and co-op. Capcom only mentions four-player matches for online Custom Match, so test your setup before planning a four-player night.' },
      { title: 'Arcade', description: 'Up to four can play together if the cabinet has the controls for it.' },
    ],
  },
  {
    id: 'capcom-fighting-collection-2',
    slug: 'cfc2',
    label: 'Capcom Fighting Collection 2',
    image: '/media/logos/fighting-collection-2-small-compressed.png',
    eyebrow: 'Official online play',
    title: 'Capcom Fighting Collection 2',
    intro: 'The simplest way to play online. Everything is built in, and rollback netcode helps keep matches smooth.',
    status: 'Up to 4 players in Custom Match',
    sourceNote: 'Based on Capcom’s official Capcom Fighting Collection 2 website.',
    steps: [
      { title: 'Agree on a platform', description: 'The collection is on PC, PS4, Switch, and Xbox One, but there’s no crossplay. Everyone needs the same one.', requirement: 'No crossplay' },
      { title: 'Check your subscription', description: 'Consoles need their paid online service. Capcom lists no subscription for PC.' },
      { title: 'Playing with friends: Custom Match', description: 'Create a room, set your own rules, and play or watch. This is where four-player Power Stone 2 matches happen.', requirement: '2–4 players' },
      { title: 'Playing for fun: Casual Match', description: 'Find an opponent without putting any points on the line.' },
      { title: 'Playing to win: Ranked Match', description: 'Earn League Points and climb the leaderboards. One-button specials are turned off here.' },
      { title: 'Read the official details', description: 'Capcom keeps its feature list and notes on the collection’s website.', link: { label: 'Open Capcom’s feature page', href: 'https://www.capcom-games.com/cfc2/en-us/feature/' } },
    ],
  },
  {
    id: 'flycast-dojo',
    slug: 'emulation',
    label: 'Emulation',
    image: '/media/consoles/pc-small-withshadow-compressed.png',
    eyebrow: 'Community netplay',
    title: 'Emulation',
    intro: 'Fan-made tools let you play the original release online. They take more setup than the official collection, and you’ll need your own copy of the game.',
    status: 'Plan for 2 players',
    sourceNote: 'Based on the Flycast Dojo documentation and project page. Its guides only show two-player sessions and don’t mention Power Stone 2 by name; we haven’t tested an online match.',
    steps: [
      { title: 'Choose a tool', description: 'Fightcade gives you lobbies for finding opponents and comes with its own emulator. Flycast Dojo connects you directly to a friend. Everyone must use the same one, because the newest Dojo version doesn’t work with Fightcade.' },
      { title: 'Download it from the source', description: 'Get Flycast Dojo from its GitHub page, or Fightcade from fightcade.com. Dojo has builds for Windows, Linux, and macOS.', link: { label: 'Open Flycast Dojo on GitHub', href: 'https://github.com/blueminder/flycast-dojo' } },
      { title: 'Add your own game files', description: 'Neither project supplies games. Both players need identical game and BIOS files, or the connection will fail its check.', requirement: 'Files must match' },
      { title: 'Set up your controller', description: 'Map your buttons to Port A, then test them offline before you connect.' },
      { title: 'Connect with a match code', description: 'In Flycast Dojo, the host selects Host, opens the game, and copies the match code. The other player selects Join, enters the code, and starts the session. You don’t need an account.', link: { label: 'Read the match code guide', href: 'https://dojo-project.gitbook.io/flycast-dojo/features/match-codes' } },
      { title: 'Fix a rough connection', description: 'Use a wired connection if you can. If the game asks for a delay, let the host detect it automatically. If you’re stuck on “Starting Network”, check your firewall.' },
    ],
  },
]

export const getPlatformGuide = (id: string) => platformGuides.find(guide => guide.id === id)
export const getModeGuides = (platform: string) => modeGuides.filter(guide => guide.platform === platform)
export const getPlayGuide = (id: string) => playGuides.find(guide => guide.id === id)
