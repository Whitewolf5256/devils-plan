const list = [
  require('./nineMensMorris'),
  require('./hexagon'),
  require('./blindGomoku'),
  require('./secretNumber'),
  require('./wallGo'),
  require('./baghChal'),
  require('./bigOrSmall'),
  require('./questionAndTruth'),
  require('./sniperHoldem'),
  require('./removeOne'),
  require('./tripleDice'),
  require('./equationPyramid'),
  require('./wallGo2'),
  require('./pointOmok'),
  require('./cardJanggi'),
  require('./colorLink'),
  require('./memoryPoker'),
];
const GAMES = {};
list.forEach((g, i) => { g.order = i + 1; GAMES[g.id] = g; });
module.exports = GAMES;
