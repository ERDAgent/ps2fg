export type UnlockPlatformId = 'dreamcast' | 'arcade' | 'psp' | 'pc'

/** `to` is a page on this site, `href` an outside one. */
export type UnlockStepLink =
  | { readonly label: string; readonly to: string }
  | { readonly label: string; readonly href: string }

export interface UnlockStep {
  readonly title: string
  readonly description: string
  readonly requirement?: string
  readonly link?: UnlockStepLink
  readonly image?: string
}

/** Something you earn, shown as a picture card that opens its page. */
export interface UnlockReward {
  readonly kind: 'fighter' | 'stage' | 'item'
  readonly name: string
  readonly image: string
  readonly cost: string
  readonly note?: string
  readonly to: string
}

export interface UnlockCategory {
  readonly id: string
  readonly label: string
  readonly image: string
  readonly rewards?: readonly UnlockReward[]
  readonly steps: readonly UnlockStep[]
}

export interface PlatformUnlockGuide {
  readonly platform: UnlockPlatformId
  readonly eyebrow: string
  readonly title: string
  readonly intro: string
  readonly status: string
  readonly categories: readonly UnlockCategory[]
  readonly sourceNote: string
}

/** The PSP exclusives have no 3D render, so they use their drawn art. */
const drawnFighters = ['kraken', 'valgas']
const fighterPicture = (slug: string) => drawnFighters.includes(slug) ? `/media/characters/full/${slug}-full.png` : `/media/characters/spin/${slug}-normal-still.webp`
const fighter = (slug: string, name: string, cost: string, note?: string): UnlockReward =>
  ({ kind: 'fighter', name, image: fighterPicture(slug), cost, note, to: `/characters/${slug}` })
const stage = (slug: string, picture: string, name: string, cost: string, note: string): UnlockReward =>
  ({ kind: 'stage', name, image: `/media/levels/${picture}.webp`, cost, note, to: `/levels/${slug}` })
const lightStone = (cost: string, note: string): UnlockReward =>
  ({ kind: 'item', name: 'Light Stone', image: '/media/items/121-lightstone.webp', cost, note, to: '/items/light-stone' })
/** PSP weapons show the fighter who earns them; the site has no pictures of the weapons. */
const signatureWeapon = (slug: string, owner: string, weapon: string): UnlockReward =>
  fighter(slug, weapon, `Clear with ${owner}`)

export const unlockGuides: readonly PlatformUnlockGuide[] = [
  {
    platform: 'dreamcast',
    eyebrow: 'Home console',
    title: 'Dreamcast',
    intro: 'Hidden fighters, arenas, and extra options all open through one shared count: how many different fighters you’ve cleared Arcade or 1-on-1 Mode with. Mel’s shop runs separately, on Adventure Mode.',
    status: 'Checked against the game code',
    sourceNote: 'Checked against the program code of the US Dreamcast release. Clear counts, qualifying modes, shop payouts, and Light Stone odds come straight from the game; other regional releases have not been checked and may differ. The Dark Castle Area weapons are the exception: their locations come from community FAQs.',
    categories: [
      {
        id: 'characters',
        label: 'Characters',
        image: '/media/characters/chips/pride-chip.png',
        rewards: [
          fighter('pride', 'Pride', '8 fighters cleared', 'Falcon’s father joins the roster.'),
          fighter('mel', 'Mel', '9 fighters cleared', 'The shopkeeper becomes playable. A clear with Pride counts toward this.'),
        ],
        steps: [
          {
            title: 'Beat the final boss with new fighters',
            description: 'Finish a run in Arcade Mode or 1-on-1 Mode by beating the final boss. Both modes feed the same count. Each fighter counts once, so switch to someone you haven’t finished a run with yet. Adventure and Original Mode don’t count.',
            requirement: 'Arcade or 1-on-1 Mode',
          },
          {
            title: 'Bring a friend to go faster',
            description: 'Every human player still in the game when the final boss falls gets credit for their fighter. Two players using two new fighters add two to the count in a single run.',
            requirement: 'Optional shortcut',
          },
        ],
      },
      {
        id: 'stages',
        label: 'Stages',
        image: '/media/levels/desert/plateau.webp',
        rewards: [
          stage('desert-area', 'desert/plateau', 'Desert Area', '7 fighters cleared', 'The open arena that became a community standard for competitive matches.'),
          stage('pharaoh-walker-area', 'pharaoh-walker/walker', 'Pharaoh Walker Area', '8 fighters cleared', 'A rematch with the Pharaoh Walker, for one or two fighters.'),
          stage('chaos-area', 'chaos/table', 'Chaos Area', '9 fighters cleared', 'A rematch with the final boss, for one or two fighters.'),
          stage('extra-stage-1', 'extra-stage-1/shop', 'Extra Stage 1', '10 fighters cleared', 'A cramped arena built around Mel’s shop and the tree growing through it.'),
          stage('extra-stage-2', 'extra-stage-2/beams', 'Extra Stage 2', '11 fighters cleared', 'Narrow beams hanging over a city skyline.'),
          stage('extra-stage-3', 'extra-stage-3/island', 'Extra Stage 3', '12 fighters cleared', 'A floating island with overhead bridges, and the last unlock on the list.'),
        ],
        steps: [
          {
            title: 'Keep clearing Arcade or 1-on-1 Mode',
            description: 'The count that unlocks Pride and Mel also opens new arenas. Clears with Pride and Mel count too, so any 12 of the 14 fighters are enough to open everything.',
            requirement: 'Same count as Characters',
          },
          {
            title: 'Find the new arenas at stage select',
            description: 'In Original Mode’s stage select, Desert Area and the two boss arenas appear in a new bottom row. The three Extra Stages sit off to the side: keep moving right past Random to reach them.',
            requirement: 'Original Mode only',
          },
        ],
      },
      {
        id: 'items',
        label: 'Items',
        image: '/media/items/121-lightstone.webp',
        rewards: [
          lightStone('About 1% per gift', 'One of Pride’s possible gifts, at roughly a 1 in 100 chance for each gift he hands over. Playing longer doesn’t improve those odds, but every new set of ten items guarantees another visit from him.'),
        ],
        steps: [
          {
            title: 'Earn shop money in Adventure Mode',
            description: 'Adventure is the only mode that pays into Mel’s shop. The money and items you collect are added to your save when the run ends. Arcade, 1-on-1, and Original don’t add to either.',
            requirement: 'Adventure Mode only',
          },
          {
            title: 'Keep coming back to Mel’s shop',
            description: 'Mel starts with eight basic items for sale, and her stock grows as you return. More weapons and food arrive over your first several visits, and mixing materials follow from visit seven. Finishing Adventure runs also moves her stock along.',
            requirement: 'Stock grows with visits',
          },
          {
            title: 'Meet Pride in the shop',
            description: 'Pride has a 10% chance of turning up each time you enter. He’s guaranteed when your collection reaches 10 different items, and at every further ten up to 120. He may hand you one to five gifts, ask for an item, or borrow 1–5% of your money.',
            requirement: '10% chance per visit',
          },
          {
            title: 'Grab the two hidden weapons in Dark Castle Area',
            description: 'In the stage’s final room — the one with the bell — punch the small object sticking out of the floor on the lower left for a projectile-firing prop, and knock the tridents off the left-hand wall for a throwable weapon. You can only use them inside that room.',
            requirement: 'From community FAQs',
          },
          {
            title: 'Browse the full catalog',
            description: 'Every item, material, and essence card the shop can produce is cataloged in the Items and Recipes sections of this guide.',
            link: { label: 'Go to Items', to: '/items' },
          },
        ],
      },
      {
        id: 'extras',
        label: 'Modes & Extras',
        image: '/media/menus/stone-yellow.png',
        steps: [
          {
            title: 'Fill out the Extra Options menu',
            description: 'One Extra Options entry is open from the start. Each different fighter you clear Arcade or 1-on-1 Mode with opens one more, and the whole list is open after seven.',
            requirement: '7 fighters for the full list',
          },
          {
            title: 'Skip the “instant unlock” title-screen code',
            description: 'A button sequence said to unlock every shop item from the title screen (Start, X, Y, X, Y, Start, X, X, Start) circulates online. It does nothing on the US release: the title screen only responds to Start.',
            requirement: 'Doesn’t work',
          },
        ],
      },
    ],
  },
  {
    platform: 'arcade',
    eyebrow: 'Sega NAOMI cabinet',
    title: 'Arcade',
    intro: 'An arcade board doesn’t save progress for each player. Whoever runs the cabinet unlocks things with passwords in the test menu.',
    status: 'Needs the cabinet’s operator',
    sourceNote: 'Sourced from a documented NAOMI test-menu password list. Arcade boards don’t keep a per-player save, so unlike the other tabs, nothing here is something an individual player can “earn” — it depends on what an operator has entered into that specific cabinet.',
    categories: [
      {
        id: 'characters',
        label: 'Characters',
        image: '/media/characters/chips/pride-chip.png',
        rewards: [
          fighter('pride', 'Pride', 'Password 914C', 'Enter it on the Password screen to unlock Pride for anyone playing on that board. It’s the only documented way to make him selectable in the arcade.'),
        ],
        steps: [
          {
            title: 'Open the NAOMI test menu',
            description: 'Power Stone 2’s arcade board runs on Sega’s NAOMI hardware. Press the cabinet’s Test button to reach the main NAOMI test menu, then find Power Stone 2’s own test menu inside it — that’s where a Password screen lives.',
            requirement: 'Operator access required',
          },
          {
            title: 'Mel isn’t confirmed via password',
            description: 'No password for Mel turned up in the documentation we could find. If a local cabinet has her selectable, that’s more likely an operator fix or hack than a publicly confirmed code.',
            requirement: 'Unconfirmed',
          },
        ],
      },
      {
        id: 'stages',
        label: 'Stages',
        image: '/media/levels/desert/plateau.webp',
        steps: [
          {
            title: 'No confirmed password for the extra arenas',
            description: 'The Pharaoh Walker Area, Chaos Area, Desert Area, and the three Extra Stages that Dreamcast players earn through Arcade Mode clears don’t have a documented NAOMI test-menu password. Treat any claim that they’re reachable on stock arcade hardware as unconfirmed until a legitimate source turns up.',
            requirement: 'Unconfirmed',
          },
        ],
      },
      {
        id: 'items',
        label: 'Items',
        image: '/media/items/121-lightstone.webp',
        steps: [
          {
            title: 'Unlock every shop item at once',
            description: 'On the same Password screen inside Power Stone 2’s NAOMI test menu, enter Y22I to unlock every item in the shop for that board.',
            requirement: 'Code: Y22I',
          },
        ],
      },
      {
        id: 'extras',
        label: 'Modes & Extras',
        image: '/media/menus/stone-yellow.png',
        steps: [
          {
            title: 'Passwords apply to the whole board, not a save file',
            description: 'Because these codes live in the cabinet’s own test menu rather than a per-player save, whatever an operator enters — or leaves at default — affects every credit played on that machine, not just yours.',
          },
        ],
      },
    ],
  },
  {
    platform: 'psp',
    eyebrow: 'Portable compilation',
    title: 'PSP',
    intro: 'Power Stone Collection has its own unlocks. Hidden fighters come from 1 vs. 3 Mode, and clearing either game adds that fighter’s own weapon to the shop.',
    status: 'From community guides',
    sourceNote: 'Sourced from Power Stone Collection–specific contributor cheats corroborated across two independent listings; the unlock chain below is distinct from the Dreamcast’s Arcade Mode clear-count ladder, so don’t mix the two up.',
    categories: [
      {
        id: 'characters',
        label: 'Characters',
        image: '/media/characters/chips/pride-chip.png',
        rewards: [
          fighter('kraken', 'Kraken', 'Win as Falcon', 'You can use continues.'),
          fighter('pride', 'Pride', 'Win as Falcon', 'This time, without a continue.'),
          fighter('mel', 'Mel', 'Win as Pride', 'Unlock Pride first.'),
          fighter('valgas', 'Valgas', 'Win as Kraken', 'Unlock Kraken first.'),
        ],
        steps: [
          {
            title: 'Find 1 vs. 3 Mode',
            description: 'Power Stone Collection adds 1 vs. 3 Mode to Power Stone 2 — you, alone, against three opponents in one match. This version uses that mode to unlock hidden fighters, in place of the Dreamcast’s Arcade Mode clear-count ladder.',
            requirement: 'PSP-exclusive mode',
          },
        ],
      },
      {
        id: 'stages',
        label: 'Stages',
        image: '/media/levels/desert/plateau.webp',
        steps: [
          {
            title: 'Extra arenas don’t appear tied to the same chain',
            description: 'This release doesn’t seem to gate the Dreamcast’s bonus arenas — Pharaoh Walker Area, Chaos Area, Desert Area, and the three Extra Stages — behind 1 vs. 3 Mode clears specifically. We haven’t found a confirmed, PSP-specific unlock condition for them, so treat the Dreamcast numbers as a starting guess rather than a confirmed match for this version.',
            requirement: 'Unconfirmed for this version',
          },
        ],
      },
      {
        id: 'items',
        label: 'Items',
        image: '/media/items/121-lightstone.webp',
        rewards: [
          signatureWeapon('ryoma', 'Ryoma', 'Amenomura\u00ADkuno'),
          signatureWeapon('rouge', 'Rouge', 'Crystal Ball'),
          signatureWeapon('ayame', 'Ayame', 'Decoy Bomb'),
          signatureWeapon('gunrock', 'Gunrock', 'Giant Boots'),
          signatureWeapon('jack', 'Jack', 'Machete Chainsaw'),
          signatureWeapon('falcon', 'Falcon', 'Soccer Ball'),
          signatureWeapon('julia', 'Julia', 'Stone Sweeper'),
          signatureWeapon('accel', 'Accel', 'Thunderbolt Rider'),
          signatureWeapon('galuda', 'Galuda', 'Totem Hammer'),
          signatureWeapon('pete', 'Pete', 'Turbo Helmet'),
          signatureWeapon('wang-tang', 'Wang-Tang', 'Twin Potion'),
          signatureWeapon('gourmand', 'Gourmand', 'Wok Gun'),
        ],
        steps: [
          {
            title: 'Clear either game with a fighter',
            description: 'Beat Power Stone or Power Stone 2 with one of these twelve fighters and their own weapon joins the shop for good.',
            requirement: '12 fighters, 12 weapons',
          },
          {
            title: 'Watch for the Light Stone',
            description: 'As on Dreamcast, the Light Stone stays a random gift from Pride rather than something you can farm on demand.',
            requirement: 'Random, not guaranteed',
          },
          {
            title: 'Browse the full catalog',
            description: 'Every item, material, and essence card the shop can produce is cataloged in the Items and Recipes sections of this guide.',
            link: { label: 'Go to Items', to: '/items' },
          },
        ],
      },
      {
        id: 'extras',
        label: 'Modes & Extras',
        image: '/media/menus/stone-yellow.png',
        steps: [
          {
            title: 'Fill out the two bonus mini-games',
            description: 'Power Stone Collection’s minigame menu starts with one game already unlocked. Earn at least 500 medals across the collection’s minigames to unlock Ayame’s Shuriken, and 1,000 medals to unlock Gunrock’s Slot.',
            requirement: '500 / 1,000 medals',
          },
        ],
      },
    ],
  },
  {
    platform: 'pc',
    eyebrow: 'Modern re-release',
    title: 'PC',
    intro: 'Capcom Fighting Collection 2 swaps most of the grind for a settings switch. Pride and Mel are one menu away.',
    status: 'Mostly settings-based',
    sourceNote: 'Sourced from Capcom’s official Capcom Fighting Collection 2 title page and patch notes, so the Characters step below is about as confirmed as this guide gets. The Stages step is our own inference, not something Capcom has spelled out.',
    categories: [
      {
        id: 'characters',
        label: 'Characters',
        image: '/media/characters/chips/pride-chip.png',
        rewards: [
          fighter('pride', 'Pride', 'Settings switch', 'Selectable as soon as you turn on Hidden Characters.'),
          fighter('mel', 'Mel', 'Settings switch', 'Comes with the same switch as Pride.'),
        ],
        steps: [
          {
            title: 'Open Game Settings → EX Settings',
            description: 'From Power Stone 2’s in-game menu, open Game Settings, then EX Settings.',
            requirement: 'No progress needed',
          },
          {
            title: 'Turn on Hidden Characters',
            description: 'Flip the Hidden Characters toggle inside EX Settings and Pride and Mel become selectable immediately — no Arcade Mode clears, no grinding, just a settings switch.',
            requirement: 'Unlocks Pride & Mel instantly',
          },
          {
            title: 'Or earn them the original way',
            description: 'This release keeps the same 1-on-1, Arcade, Original, and Adventure modes as the Dreamcast version, so the Arcade Mode clear-count ladder documented on the Dreamcast tab may still work here too. Nobody needs to grind for it anymore, though — the settings toggle above does the same job instantly.',
            requirement: 'Optional, unconfirmed if still required',
          },
        ],
      },
      {
        id: 'stages',
        label: 'Stages',
        image: '/media/levels/desert/plateau.webp',
        steps: [
          {
            title: 'No confirmed toggle for the extra arenas',
            description: 'Capcom’s own “Changes from Original” notes for this release call out Hidden Characters and a Sound Style option, and nothing else. Nothing similar has surfaced for the Pharaoh Walker Area, Chaos Area, Desert Area, or the three Extra Stages, so assume the Dreamcast’s Arcade Mode clear-count ladder is still the way to reach them here.',
            requirement: 'Unconfirmed shortcut',
          },
        ],
      },
      {
        id: 'items',
        label: 'Items',
        image: '/media/items/121-lightstone.webp',
        rewards: [
          lightStone('Achievement: A Rarefied Item', 'The achievement pops the moment you receive one. It’s still a random gift from Pride, so keep visiting the shop.'),
        ],
        steps: [
          {
            title: 'Same shop economy as the original release',
            description: 'Zenny, Mel’s shop, and the crafting loop carry over unchanged — see the Items and Recipes sections of this guide for the full catalog.',
            link: { label: 'Go to Items', to: '/items' },
          },
        ],
      },
      {
        id: 'extras',
        label: 'Modes & Extras',
        image: '/media/menus/stone-yellow.png',
        steps: [
          {
            title: 'Pick your soundtrack in EX Settings',
            description: 'A Sound Style option in the same EX Settings menu as Hidden Characters lets you flip between Original, the 2000 soundscape, and Ver.2K25, a newly remixed version. The choice carries over into online multiplayer too.',
            requirement: 'EX Settings',
          },
          {
            title: 'Chase the trophy/achievement list',
            description: 'Beyond the character toggle, most of this release’s Power Stone 2 goals are tracked as trophies and achievements rather than gameplay unlocks — clearing the game, clearing it with every character, finding the Light Stone, and a joke achievement for sitting in the Pharaoh Walker’s tail cockpit and firing its lasers.',
            requirement: 'Achievement-driven',
          },
        ],
      },
    ],
  },
]

/** How to get each hidden fighter, in short, and which version's guide has the steps. */
export const fighterUnlocks: Readonly<Record<string, { readonly platform: UnlockPlatformId; readonly text: string } | undefined>> = {
  'character-pride': { platform: 'dreamcast', text: 'On Dreamcast, beat the final boss with eight different fighters in Arcade or 1-on-1 Mode.' },
  'character-mel': { platform: 'dreamcast', text: 'On Dreamcast, beat the final boss with nine different fighters in Arcade or 1-on-1 Mode. Pride counts as one.' },
  'character-kraken': { platform: 'psp', text: 'On PSP, clear 1 vs. 3 Mode as Falcon. You can use continues.' },
  'character-valgas': { platform: 'psp', text: 'On PSP, clear 1 vs. 3 Mode as Kraken.' },
}

const unlockGuideLookup = new Map(unlockGuides.map(guide => [guide.platform, guide]))

export const getUnlockGuide = (platform: string) => unlockGuideLookup.get(platform as UnlockPlatformId)
