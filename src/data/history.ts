export interface HistoryLink {
  readonly label: string
  readonly href: string
}

export interface HistoryEntry {
  /** Machine-readable, and what the order is checked against. */
  readonly date: string
  readonly dateLabel: string
  readonly title: string
  readonly text: string
  readonly facts?: readonly string[]
  /** Entries with a picture get the large card. `photo` fills its frame; `cutout` sits on a glow. */
  readonly picture?: { readonly src: string; readonly alt: string; readonly kind: 'photo' | 'cutout' }
  readonly showsOriginalCast?: boolean
  readonly sources: readonly HistoryLink[]
}

const segaRetroOne = { label: 'Sega Retro', href: 'https://segaretro.org/Power_Stone' }
const segaRetroTwo = { label: 'Sega Retro', href: 'https://segaretro.org/Power_Stone_2' }
const famitsu = { label: 'Famitsu (Japanese)', href: 'https://www.famitsu.com/article/202502/34342' }
const interview1999 = { label: '1999 interview with Takeshi Tezuka', href: 'https://shmuplations.com/?p=18118' }
const interview2019 = { label: '2019 interview coverage', href: 'https://fightersgeneration.com/news1/powerstone-2019.htm' }

export const historyEntries: readonly HistoryEntry[] = [
  {
    date: '1999-02',
    dateLabel: 'February 1999',
    title: 'Power Stone',
    text: 'Capcom drops two fighters into a small 3D stage full of furniture, weapons, and three gems worth fighting over. It reaches Japanese arcades and the Dreamcast in the same month. Critics love it, but sales in Japan fall short of what Capcom hoped for.',
    facts: ['One-on-one fights', 'Eight fighters, all of whom return in the sequel', 'Dreamcast version out February 25'],
    showsOriginalCast: true,
    sources: [famitsu, { label: 'Time Extension', href: 'https://www.timeextension.com/news/2024/02/anniversary-power-stone-one-of-capcoms-forgotten-classics-turns-25-today' }],
  },
  {
    date: '1999-04-03',
    dateLabel: 'April 3, 1999',
    title: 'The anime begins',
    text: 'Falcon and the rest get a TV series on TBS in Japan. Studio Pierrot makes 26 episodes, and the last one airs on September 25.',
    sources: [{ label: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/Power_Stone_(TV_series)' }],
  },
  {
    date: '1999-09-09',
    dateLabel: 'September 9, 1999',
    title: 'A Dreamcast launch game',
    text: 'Sega launches the Dreamcast in North America, and Power Stone is on the shelf beside it on day one. Europe follows on October 14.',
    sources: [segaRetroOne],
  },
  {
    date: '2000-04-27',
    dateLabel: 'April 2000',
    title: 'Power Stone 2',
    text: 'Four fighters share the screen now, and the stages come apart under them. The arcade game and the Dreamcast version arrive in Japan in the same month. The home version adds Adventure Mode and Mel’s Item Shop.',
    facts: ['Up to four players', 'Accel, Gourmand, Julia, and Pete join the cast', 'Dreamcast version out April 27'],
    picture: { src: '/media/levels/blue-sky/cover.webp', alt: 'Fighters on the airship in Blue Sky Area', kind: 'photo' },
    sources: [segaRetroTwo, famitsu],
  },
  {
    date: '2000-08-23',
    dateLabel: 'August 23, 2000',
    title: 'The sequel goes west',
    text: 'Capcom releases Power Stone 2 for the Dreamcast in North America at $49.95, promising more than 120 items. Eidos brings it to Europe in September. It holds an 87 on Metacritic.',
    facts: ['T for Teen in the US', 'Europe from September 15', 'Australia on October 20'],
    picture: { src: '/media/box-art/dreamcast-box-art.jpg', alt: 'US Dreamcast box art for Power Stone 2, with Ryoma on the cover', kind: 'cutout' },
    sources: [
      { label: 'Capcom press release', href: 'https://segaretro.org/Press_release:_2000-08-23:_Power_Stone_2_Now_Available' },
      segaRetroTwo,
      { label: 'Metacritic', href: 'https://www.metacritic.com/game/power-stone-2/critic-reviews/?platform=dreamcast' },
    ],
  },
  {
    date: '2006-10-20',
    dateLabel: 'October 2006',
    title: 'Power Stone Collection',
    text: 'Both games fit on one PSP disc. This version of Power Stone 2 adds 1 vs. 3 Mode and new weapons, and it’s the only one where you can play as Kraken and Valgas. In Japan it’s called Power Stone Portable and arrives on November 30.',
    facts: ['Europe on October 20', 'North America on October 31', 'Four players over ad hoc wireless'],
    picture: { src: '/media/consoles/psp-console-small-withshadow-compressed.png', alt: 'Sony PSP', kind: 'cutout' },
    sources: [famitsu, { label: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/Power_Stone_2' }],
  },
  {
    date: '2019-08-14',
    dateLabel: 'August 2019',
    title: 'The creators look back',
    text: 'Producer Takeshi Tezuka and designer Hideaki Itsuno tell The Guardian how the first game was made. Tezuka says fans still ask him for another one, and that he’d love to make it.',
    sources: [interview2019],
  },
  {
    date: '2021-11',
    dateLabel: 'Late 2021',
    title: 'Fans take it online',
    text: 'Fightcade adds Dreamcast and NAOMI games through Flycast Dojo. Both Power Stone games get online lobbies, so finding a match no longer means setting one up yourself.',
    sources: [{ label: 'Power Stone fan account on X', href: 'https://twitter.com/PowerStoneWorld/status/1456268564126597127' }],
  },
  {
    date: '2025-05-16',
    dateLabel: 'May 16, 2025',
    title: 'Back on modern consoles',
    text: 'Capcom Fighting Collection 2 brings both Power Stone games to PC, PlayStation 4, Switch, and Xbox One. You get the arcade version of Power Stone 2, now with official online play and rollback netcode.',
    facts: ['One of eight games in the set', 'Announced on August 27, 2024', 'No Adventure Mode or Item Shop'],
    picture: { src: '/media/logos/fighting-collection-2-small-compressed.png', alt: 'Capcom Fighting Collection 2 logo', kind: 'cutout' },
    sources: [
      { label: 'Capcom', href: 'https://www.capcom-games.com/cfc2/en-us/title/power-stone2' },
      { label: 'Gematsu', href: 'https://www.gematsu.com/2025/02/capcom-fighting-collection-2-launches-may-16' },
    ],
  },
  {
    date: '2026-12-13',
    dateLabel: 'December 13, 2026',
    title: 'The code is readable at last',
    text: 'A fan project publishes Power Stone 2’s program as C code that rebuilds the US Dreamcast version byte for byte. About 97% of the code is done this way, and you still need your own disc for the graphics, sound, and everything else. Many of the numbers in this guide were checked against it.',
    sources: [{ label: 'Project on GitHub', href: 'https://github.com/FrescoFlacko/power-stone-2' }],
  },
]

/** How the first game found its shape. Both men are named in its credits. */
export const designStories: readonly { readonly title: string; readonly text: string; readonly source: HistoryLink }[] = [
  { title: 'It began as a side-view fighter', text: 'Early on it played like Street Fighter, with a double tap to step in or out of the screen. The overhead camera only arrived halfway through development.', source: interview2019 },
  { title: 'Two teams made it', text: 'Itsuno mixed arcade developers, who knew fighting games, with console developers, who knew 3D. The aim was to be unlike any fighting game around.', source: interview2019 },
  { title: 'Blocking had to go', text: 'Tezuka felt that taking out the guard button is what finally broke the mold. The team also tried six buttons, then two, before settling on three.', source: interview1999 },
  { title: 'The stones are meant to be strong', text: 'If transforming weren’t worth it, nobody would chase the stones. Making them powerful also gives you a second job: keeping them away from everyone else.', source: interview1999 },
  { title: 'The 19th century won', text: 'Itsuno considered a modern setting, but said of today’s technology: “there’s just no romance to it!” Jackie Chan and Indiana Jones films set the mood instead.', source: interview2019 },
  { title: 'Arcade and home, almost at once', text: 'NAOMI and the Dreamcast share the same hardware, so a home version was always the plan. Getting both out in one month still made for a very tight schedule.', source: interview1999 },
]

/** From the credits in the US version of the game. */
export const sequelCredits: readonly (readonly [role: string, name: string])[] = [
  ['Director', 'Hideaki Itsuno'],
  ['Producer', 'Yoshihiro Sudo'],
  ['Character design', 'Akiman and Hideki'],
  ['Original artwork', 'Wsu'],
  ['Music', 'Tetsuya Shibata'],
  ['Executive producer', 'Yoshiki Okamoto'],
]
export const sequelCreditsSource: HistoryLink = { label: 'Full credits on Sega Retro', href: 'https://segaretro.org/Power_Stone_2/Production_credits' }

export const releases: readonly { readonly title: string; readonly dates: readonly (readonly [place: string, date: string])[] }[] = [
  { title: 'Power Stone', dates: [['Arcade, Japan', 'February 1999'], ['Japan', 'February 25, 1999'], ['North America', 'September 9, 1999'], ['Europe', 'October 14, 1999'], ['Australia', 'November 30, 1999']] },
  { title: 'Power Stone 2', dates: [['Arcade, Japan', 'April 2000'], ['Japan', 'April 27, 2000'], ['North America', 'August 23, 2000'], ['Europe', 'September 2000'], ['Australia', 'October 20, 2000']] },
  { title: 'Power Stone Collection', dates: [['Europe', 'October 20, 2006'], ['Australia', 'October 25, 2006'], ['North America', 'October 31, 2006'], ['Japan', 'November 30, 2006']] },
  { title: 'Capcom Fighting Collection 2', dates: [['Worldwide', 'May 16, 2025']] },
]
