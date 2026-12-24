// The order of every project on the site, in one place.
//
// Move a line to move a project. Move it between the two lists to feature it or stop featuring it.
// Keep the quotes and the comma. The Work page, every filter and the "Next project" link at the
// bottom of each case study all follow this file; nothing else needs to change.
const PROJECTS = {
  // Selected Work: the first two are the large leads, the others sit two by two under them
  featured: [
    'fan-fest',           // Coinbase × Mundo Dodgeball at Worlds 2026
    'pace-esports',       // Pace Esports
    'marrow',             // Marrow
    'thravos',            // Thravos growth consulting
    'lux-esports',        // Lux Esports
    'uniqlearn',          // UniqLearn
  ],
  // smaller tiles under "More Projects"
  more: [
    'nextgen',            // NextGEN, Season 1
    'mlb-campaign',       // MLB × AUSL: Path to Play
    'resident-assistant', // Resident Assistant
    'worlds-study',       // What makes Worlds feel like Worlds?
    'speaker-spotlight',  // Speaker Spotlight
    'game-jam',           // G:AME game jam
    'dove-world-cup',     // Dove Men+Care
    'content-twitch',     // xmauimoon
    'marcos',             // Marco’s Pizza
    'spectrum-oils',      // Spectrum Oils
    'second-servings',    // Second Servings
    'brooklyn-habit',     // Brooklyn Habit
    'hm-research',        // H&M
    'valorant-camp',      // VALORANT All Stars Training Camp
  ],
};

// Puts the page in that order. It runs before site.js, which reads the tiles as it finds them.
(() => {
  const target = a => a.getAttribute('href').slice(1);
  const lists = { featured: document.querySelector('.ws'), more: document.querySelector('.wm') };
  const sizes = {
    featured: 'auto, (max-width:760px) 100vw, 50vw',
    more: 'auto, (max-width:760px) 50vw, (max-width:1100px) 33vw, 25vw',
  };
  const tiles = new Map([...document.querySelectorAll('.ws li, .wm li')].map(li => [target(li.querySelector('a')), li]));

  // a mistyped or repeated id is ignored, and a project left out of both lists goes last, so none can disappear
  const placed = new Set();
  const pick = ids => ids.filter(id => tiles.has(id) && !placed.has(id) && placed.add(id));
  const order = { featured: pick(PROJECTS.featured), more: pick(PROJECTS.more) };
  order.more.push(...pick([...tiles.keys()]));
  const all = [...order.featured, ...order.more];

  for (const group of ['featured', 'more']) {
    lists[group].append(...order[group].map(id => {
      const li = tiles.get(id);
      li.style.setProperty('--i', all.indexOf(id)); // the stagger when the page arrives
      const img = li.querySelector('img');
      if (img.srcset) img.sizes = sizes[group];
      return li;
    }));
  }

  // each case study leads to the one after it, and the last leads back to the first
  const cards = new Map([...document.querySelectorAll('.onward .next')].map(a => [target(a), a]));
  all.forEach((id, i) => {
    const end = document.querySelector(`#${id} .onward`), card = cards.get(all[(i + 1) % all.length]);
    if (end && card) end.prepend(card);
  });
})();
