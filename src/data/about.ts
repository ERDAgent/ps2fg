export const contactEmail = 'contact@ps2fg.com'

/** How the guide was put together, including where it's weakest. */
export const guideMethods: readonly { readonly title: string; readonly text: string }[] = [
  { title: 'Checked against the game', text: 'Prices, recipes, unlock rules, and fighter stats were compared with the code of the US Dreamcast version. Where players’ notes and the game disagreed, the game won.' },
  { title: 'Filmed in the game', text: 'More than 200 short clips show the moves, stages, and bosses. We recorded them for this guide from the Dreamcast version.' },
  { title: 'Drawn from the game', text: 'The item pictures and the spinning fighters are rendered from the original models, so everything matches.' },
  { title: 'Still to confirm', text: 'We haven’t tested the Arcade, PSP, and PC versions as closely. Those pages lean on Capcom’s own notes and players’ reports.' },
]

export interface AboutLink {
  readonly label: string
  readonly href: string
  readonly text: string
}

export const aboutLinks: readonly { readonly title: string; readonly links: readonly AboutLink[] }[] = [
  {
    title: 'Play',
    links: [
      { label: 'Capcom Fighting Collection 2', href: 'https://www.capcom-games.com/cfc2/en-us/title/power-stone2', text: 'Capcom’s page for the newest release' },
      { label: 'Fightcade', href: 'https://www.fightcade.com/', text: 'Online lobbies for classic fighting games' },
      { label: 'Flycast Dojo', href: 'https://github.com/blueminder/flycast-dojo', text: 'Dreamcast and arcade emulator with online play' },
      { label: 'PPSSPP', href: 'https://www.ppsspp.org/', text: 'PSP emulator for Power Stone Collection' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'Sega Retro', href: 'https://segaretro.org/Power_Stone_2', text: 'Box scans, manuals, magazine reviews, and credits' },
      { label: 'Fighters Generation', href: 'https://fightersgeneration.com/games/powerstone2.html', text: 'Artwork, screenshots, and a review' },
      { label: 'Tezuka interview', href: 'https://shmuplations.com/?p=18118', text: 'The first game’s producer, translated from 1999' },
      { label: 'Power Stone 2 decompilation', href: 'https://github.com/FrescoFlacko/power-stone-2', text: 'The game’s program, rebuilt as C code' },
    ],
  },
]
