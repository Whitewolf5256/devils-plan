/* The two shows presented on the home page. */
const GENIUS_SEASONS = [
  { n: 1, title: 'Rules of the Game', year: '2013', sub: 'Season 1' },
  { n: 2, title: 'Rule Breaker', year: '2014', sub: 'Season 2' },
  { n: 3, title: 'Black Garnet', year: '2014', sub: 'Season 3' },
  { n: 4, title: 'Grand Final', year: '2015', sub: 'Season 4' },
];
const SHOWS = {
  'devils-plan': {
    name: "The Devil's Plan", titleHTML: 'DEVIL\'S <span class="accent">PLAN</span>', years: '2023–2026', seasons: SEASONS, featured: 'wall-go', heroArt: 'wall',
    blurb: 'Lawyers, scientists, gamers and stars move into a sealed mansion for a week of brutal mind games. Every main match, prison match and final — now yours to play.',
    top10: ['wall-go', 'card-janggi', 'equation-traffic-light', 'sniper-holdem', 'bagh-chal', 'gradation', 'hexagon', 'heavy-13', 'big-or-small', 'color-link'],
  },
  genius: {
    name: 'The Genius', titleHTML: '<span class="accent">GENIUS</span>', years: '2013–2015', seasons: GENIUS_SEASONS, featured: 'indian-poker', heroArt: 'gem',
    blurb: 'Thirteen players. Alliances, betrayal and garnets. The original Korean game show of wits — main matches, death matches and finals from all four seasons.',
    top10: ['indian-poker', 'minus-auction', 'black-and-white', 'fruit-stand', 'catch-the-burglar', 'gyul-hap', 'horror-race', 'twelve-janggi', 'garnet-thief', 'laser-chess'],
  },
};
Object.assign(SEASON_HUE, { g1: ['#2fb3a0', '#062320'], g2: ['#e5484d', '#2a0508'], g3: ['#b3123a', '#20030a'], g4: ['#d4af37', '#231a05'] });
