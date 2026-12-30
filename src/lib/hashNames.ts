/** Kept free of imports so the light /plain page can use it without the room's store. */
type ObjectId = 'map' | 'ball' | 'globe' | 'boots' | 'pennant' | 'diary' | 'laptop'

/** Shareable URLs: /#map, /#football, /#econ, /#dofe, /#tufts, /#blog, /#blog/<slug>, /#contact */
export const HASH: Record<ObjectId, string> = {
  map: 'map',
  ball: 'football',
  globe: 'econ',
  boots: 'dofe',
  pennant: 'tufts',
  diary: 'blog',
  laptop: 'contact',
}
