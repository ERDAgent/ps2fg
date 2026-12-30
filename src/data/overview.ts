const clip = (name: string) => ({ video: `/media/videos/overview/${name}.mp4`, poster: `/media/videos/overview/${name}-poster.webp` })

/** Recorded from a real Arcade Mode match with four fighters. */
export const overviewClip = clip('four-way')

/** Element cards that flip over. The clip plays faintly behind the text. */
export const highlights = [
  { title: 'Easy to learn', text: 'Attack, jump, and pick up. You’ll have it in minutes, then spend years getting good.', front: '/media/materials/01-flame-element.webp', ...clip('fight') },
  { title: 'Hard to master', text: 'Use timing, strategy, item combinations, and more to dominate your opponents.', front: '/media/materials/02-ice-element.webp', ...clip('rivals') },
  { title: 'Lots to discover', text: 'Win items, mix new ones, unlock hidden fighters and stages, and more.', front: '/media/materials/03-thunder-element.webp', ...clip('shop') },
  { title: 'Everything’s a weapon', text: 'Swords, bombs, boulders, and beehives. Whatever’s around is yours to use.', front: '/media/materials/04-light-element.webp', ...clip('weapons') },
] as const

/** What makes a match, in the order it tends to happen. */
export const matchSteps = [
  { title: 'Grab something', text: 'Crack open a chest, throw a crate, swing on a pole, or climb into a tank. Good fighters use the whole stage.', video: '/media/videos/levels/blue-sky/tank.mp4', poster: '/media/videos/levels/blue-sky/tank-poster.webp', label: 'See items', to: '/items' },
  { title: 'Collect the stones', text: 'Get three Power Stones and you transform. For a few seconds you hit much harder, and everyone else is running or ganging up on you.', video: '/media/videos/characters/rouge/rouge-power-change.mp4', poster: '/media/videos/characters/rouge/rouge-power-change-poster.webp', label: 'See transformation', to: '/characters' },
  { title: 'Keep up with the stage', text: 'Airships crash, castles burn, and boulders roll. When the arena progresses, you’d better move with it.', video: '/media/videos/levels/blue-sky/crash.mp4', poster: '/media/videos/levels/blue-sky/crash-poster.webp', label: 'See levels', to: '/levels' },
] as const
