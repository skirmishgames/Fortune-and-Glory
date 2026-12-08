/* Card types, fields and shared game vocabulary for the workshop. */
window.FG = window.FG || {};

FG.SKILLS = {
  combat: { label: 'Combat', color: '#b3261e', dark: '#6e130e' },
  agility: { label: 'Agility', color: '#d79b16', dark: '#7a5406' },
  cunning: { label: 'Cunning', color: '#3f8a35', dark: '#1d4a17' },
  lore: { label: 'Lore', color: '#2e68a8', dark: '#173a63' }
};

FG.TEST_SKILLS = [
  ['combat', 'Combat'], ['agility', 'Agility'], ['cunning', 'Cunning'], ['lore', 'Lore'],
  ['sneak', 'Sneak (Search dice)'], ['custom', 'Custom label']
];

FG.SIZES = {
  poker: { w: 63.5, h: 88.9, label: 'Standard card (63.5 x 88.9 mm)' },
  wide: { w: 88.9, h: 63.5, label: 'Landscape card (88.9 x 63.5 mm)' },
  hero: { w: 203.2, h: 135.5, label: 'Hero sheet (203 x 135 mm)' },
  org: { w: 101.6, h: 152.4, label: 'Vile Organization card (4 x 6 in)' },
  orgWide: { w: 152.4, h: 101.6, label: 'Vile Organization landscape card (6 x 4 in)' },
  token: { w: 25, h: 25, label: 'Round token (25 mm)' },
  standee: { w: 25, h: 115, label: 'Fold-over standee strip (25 x 115 mm)' }
};

/* Deck colours. Each deck gets its own frame so cards sort at a glance. */
FG.DECKS = {
  danger: { label: 'Danger', frame: '#8a6a2e', frame2: '#5b4317', back: null },
  cliffhanger: { label: 'Cliffhanger', frame: '#b5531f', frame2: '#6f2a0b' },
  event: { label: 'Event', frame: '#6f767c', frame2: '#3a3f44', back: 'Event' },
  villainEvent: { label: 'Villain Event', frame: '#8e2420', frame2: '#4d0f0c', back: 'Villain Event' },
  city: { label: 'City', frame: '#a2482c', frame2: '#5c2312', back: 'City' },
  enemy: { label: 'Enemies', frame: '#3f5d2b', frame2: '#1f3214', back: 'Enemies' },
  villain: { label: 'Villains', frame: '#2f4a33', frame2: '#14251a', back: 'Villains' },
  gear: { label: 'Gear', frame: '#4f7d3a', frame2: '#284519', back: 'Gear' },
  ally: { label: 'Allies', frame: '#8f4a2a', frame2: '#4c2210', back: 'Allies' },
  common: { label: 'Common Items', frame: '#7a6440', frame2: '#463619', back: 'Common Items' },
  mission: { label: 'Personal Missions', frame: '#5e4a78', frame2: '#2f2240', back: 'Personal Missions' },
  location: { label: 'Locations', frame: '#2f6a74', frame2: '#123a40', back: 'Locations' },
  artifact: { label: 'Artifact', frame: '#9a7a2a', frame2: '#5a4310', back: 'Artifact' },
  adventure: { label: 'Adventure', frame: '#6b6457', frame2: '#37332b', back: 'Adventure' },
  hero: { label: 'Hero', frame: '#24382b', frame2: '#101b14', back: null },
  vile: { label: 'Vile Organization', frame: '#5a2a1a', frame2: '#2a120a', back: 'Vile Organization' },
  token: { label: 'Tokens and markers', frame: '#b8892a', frame2: '#5a3d08', back: null },
  standee: { label: 'Standees', frame: '#6c6c6c', frame2: '#2c2c2c', back: null }
};

FG.EMBLEMS = ['skull-crossed-bones', 'eagle-emblem', 'evil-hand', 'dragon-head', 'fist', 'all-seeing-eye',
  'cowled', 'ninja-head', 'spy', 'pirate-flag', 'pentacle', 'crown', 'wolf-head', 'raven', 'dagger-rose', 'tentacle-strike',
  'crowned-skull', 'medusa-head', 'minotaur', 'snake-totem', 'skull-in-jar', 'sun-priest', 'tiger-head', 'vulture', 'scorpion', 'spider-web', 'lion', 'tribal-mask'];

FG.TERRAIN = ['jungle', 'desert', 'mountain-climbing', 'waves', 'iceberg', 'cave-entrance', 'castle-ruins',
  'egyptian-temple', 'mayan-pyramid', 'great-pyramid', 'island', 'modern-city', 'sinking-ship', 'moai', 'totem-mask'];

FG.ART_ICONS = Object.keys(FG.ICONS || {}).sort();

FG.CITIES = ['Athens', 'Berlin', 'Bombay', 'Buenos Aires', 'Cairo', 'Calcutta', 'Cape Town', 'Casablanca', 'Chicago',
  'Constantinople', 'Hong Kong', 'Istanbul', 'Lima', 'London', 'Los Angeles', 'Mexico City', 'Moscow', 'New York',
  'Paris', 'Peking', 'Rio de Janeiro', 'Rome', 'San Francisco', 'Shanghai', 'Singapore', 'Sydney', 'Tokyo', 'Vienna'];

FG.KEYWORDS = ['Ancient', 'Animal', 'Assassin', 'Chase', 'Climbing', 'Cultist', 'Desert', 'Driving', 'Fight',
  'Fire', 'Flying', 'Ice', 'Jungle', 'Magic', 'Mob', 'Mystery', 'Myth', 'Native', 'Nazi', 'Occult', 'Puzzle',
  'Sea', 'Social', 'Spider', 'Strange', 'Swimming', 'Trap', 'Underground', 'Undead', 'Water', 'Weather'];

/* Field kinds: text, area, num, select, check, keywords, tests, fight, abilities, bonuses, art, icon, icons, head */
const common = (deck) => [
  { k: 'name', label: 'Title', kind: 'text' },
  { k: 'art', label: 'Art', kind: 'art' },
  { k: 'icon', label: 'Placeholder icon (used when there is no art)', kind: 'icon' }
];
const badge = (p = '') => [
    { k: p + 'badge', label: 'Keyword badge (round icon at the top right of the text, e.g. Animal, Monster or Sidekick; optional)', kind: 'icon', none: true },
    { k: p + 'badgeColor', label: 'Badge colour', kind: 'select', opts: [['red', 'Red'], ['green', 'Green'], ['blue', 'Blue'], ['gold', 'Gold'], ['black', 'Black']] },
];
const tail = [
  { kind: 'head', label: 'Credits and printing' },
  { k: 'set', label: 'Set name (printed at the foot of the card; also groups your cards)', kind: 'text' },
  { k: 'setIcon', label: 'Set symbol (bottom corner)', kind: 'icon' },
  { k: 'setIconImg', label: 'Your own set symbol (optional, replaces the icon above; a square picture works best)', kind: 'back' },
  { k: 'backImg', label: 'Custom back picture for this card (optional, replaces the deck back)', kind: 'back' },
  { k: 'author', label: 'Designer', kind: 'text' },
  { k: 'copies', label: 'Copies to print', kind: 'num', min: 0, max: 20 }
];

FG.TYPES = {
  danger: {
    label: 'Danger / Cliffhanger', size: 'poker', deck: 'danger', twoSided: true,
    blurb: 'Two-sided. The danger is drawn during an adventure; if the hero fails, the card flips to its cliffhanger.',
    defaults: { name: 'Rope Bridge', keywords: 'Danger, Climbing', glory: 3, icon: 'mountain-climbing',
      flavour: 'The bridge sways over a drop you cannot see the bottom of.',
      tests: [{ skill: 'agility', target: 5, succ: 2 }], testJoin: 'or', fight: { mode: 'none' },
      back: { name: 'The Ropes Snap', keywords: 'Cliffhanger, Climbing', glory: 3, icon: 'skull-crossed-bones',
        flavour: 'You dangle by one hand as the planks tumble away below.',
        tests: [{ skill: 'agility', target: 4, succ: 3 }], testJoin: 'or', fight: { mode: 'none' } } },
    fields: [
      { kind: 'head', label: 'Danger side' },
      ...common(),
      { k: 'keywords', label: 'Keywords (first one is usually Danger)', kind: 'keywords' },
      { k: 'glory', label: 'Glory', kind: 'num', min: 0, max: 9 },
      { k: 'flavour', label: 'Flavour text', kind: 'area' },
      { k: 'tests', label: 'Tests', kind: 'tests' },
      { k: 'testJoin', label: 'Between tests', kind: 'select', opts: [['or', 'or (hero chooses)'], ['and', 'and (pass all)']] },
      { k: 'fight', label: 'Fight option', kind: 'fight' },
      { k: 'text', label: 'Extra rules text', kind: 'area' },
      ...badge(),
      { kind: 'head', label: 'Cliffhanger side' },
      { k: 'back.name', label: 'Title', kind: 'text' },
      { k: 'back.art', label: 'Art', kind: 'art' },
      { k: 'back.icon', label: 'Placeholder icon', kind: 'icon' },
      { k: 'back.keywords', label: 'Keywords (first one is usually Cliffhanger)', kind: 'keywords' },
      { k: 'back.glory', label: 'Glory', kind: 'num', min: 0, max: 9 },
      { k: 'back.flavour', label: 'Flavour text', kind: 'area' },
      { k: 'back.tests', label: 'Tests', kind: 'tests' },
      { k: 'back.testJoin', label: 'Between tests', kind: 'select', opts: [['or', 'or'], ['and', 'and']] },
      { k: 'back.fight', label: 'Fight option', kind: 'fight' },
      { k: 'back.text', label: 'Extra rules text', kind: 'area' },
      ...badge('back.'),
      ...tail
    ]
  },
  artifact: {
    label: 'Artifact', size: 'wide', deck: 'artifact',
    blurb: 'The treasure itself. Paired with an adventure card when placed on the board.',
    defaults: { name: 'The Jade Idol', fortune: '6', icon: 'gold-scarab', marks: ['relic'], temple: false,
      templeFortune: 6, escape: { skill: 'agility', target: 5, succ: 2 }, text: '' },
    fields: [
      ...common(),
      { k: 'fortune', label: 'Fortune value (number, or text like +2)', kind: 'text' },
      { k: 'marks', label: 'Artifact icons', kind: 'flags', opts: [['relic', 'Relic'], ['armor', 'Armor'], ['weapon', 'Weapon'], ['temple', 'Temple']] },
      { k: 'temple', label: 'Temple artifact (adds the Temple icon, coins and an escape test)', kind: 'check' },
      { k: 'templeFortune', label: 'Fortune coins on the temple', kind: 'num', min: 0, max: 20, show: 'temple' },
      { k: 'escape', label: 'Escape test when the temple collapses', kind: 'test', show: 'temple' },
      { k: 'text', label: 'Rules text (optional, shown on a strip over the picture)', kind: 'area' },
      ...tail
    ]
  },
  adventure: {
    label: 'Adventure', size: 'wide', deck: 'adventure',
    blurb: 'Where and how the artifact is hidden. Sets the number of dangers to overcome.',
    defaults: { name: 'of the Sunken Monastery', danger: 4, icon: 'ancient-ruins', marks: ['myth'],
      flavour: 'Monks fled this place three hundred years ago and swore never to speak of why.',
      text: '**Special Adventure Rules** \u2013 Heroes with the Climbing keyword gain +1 Adventure Dice on tests here.' },
    fields: [
      { k: 'name', label: 'Title (reads after the artifact name, e.g. "of the Lost Temple")', kind: 'text' },
      { k: 'art', label: 'Background picture (optional; official adventure cards have none)', kind: 'art' },
      { k: 'danger', label: 'Danger value', kind: 'num', min: 1, max: 9 },
      { k: 'marks', label: 'Adventure icons', kind: 'flags', opts: [['myth', 'Myth'], ['fate', 'Fate'], ['magik', 'Magik'], ['death', 'Death']] },
      { k: 'flavour', label: 'Colour text', kind: 'area' },
      { k: 'text', label: 'Special adventure rules', kind: 'area' },
      ...tail
    ]
  },
  event: {
    label: 'Event', size: 'poker', deck: 'event',
    blurb: 'Held in hand and played at any time unless the card says otherwise.',
    defaults: { name: 'Old Friend in Port', icon: 'scroll-unfurled', keywords: 'Event', playImmediately: false,
      text: 'Play when you enter a port city. Draw an Allies card. That Ally has +1 Loyalty this game.',
      flavour: '"I owe you one from Marrakesh, remember?"' },
    fields: [
      ...common(),
      { k: 'keywords', label: 'Keywords', kind: 'keywords' },
      { k: 'playImmediately', label: 'Play immediately', kind: 'check' },
      { k: 'remains', label: 'Remains in play', kind: 'check' },
      { k: 'shuffle', label: 'Shuffle icon (reshuffle discards when this card is discarded)', kind: 'check' },
      { k: 'text', label: 'Rules text', kind: 'area' },
      { k: 'text2', label: 'Second option (printed under a centred "or"; leave empty for a one-option card)', kind: 'area' },
      { k: 'flavour', label: 'Quote', kind: 'area' },
      ...badge(),
      ...tail
    ]
  },
  villainEvent: {
    label: 'Villain Event', size: 'poker', deck: 'villainEvent',
    blurb: 'Drawn during the villain phase. Moves the vile organisation forward.',
    defaults: { name: 'The Long Arm of the Order', icon: 'evil-hand', keywords: 'Villain Event',
      text: 'Draw a random Villain and place it at the Artifact closest to the Zeppelin.',
      flavour: '"They are always one step ahead of us."' },
    fields: [
      ...common(),
      { k: 'keywords', label: 'Keywords', kind: 'keywords' },
      { k: 'playImmediately', label: 'Play immediately', kind: 'check' },
      { k: 'remains', label: 'Remains in play', kind: 'check' },
      { k: 'text', label: 'Rules text', kind: 'area' },
      { k: 'text2', label: 'Second option (printed under a centred "or"; leave empty for a one-option card)', kind: 'area' },
      { k: 'flavour', label: 'Quote', kind: 'area' },
      ...badge(),
      ...tail
    ]
  },
  city: {
    label: 'City', size: 'poker', deck: 'city',
    blurb: 'Drawn when a hero visits a city. Can be an event, a secret, or a danger with its own cliffhanger.',
    defaults: { name: 'Pickpocket in the Bazaar', icon: 'modern-city', keywords: 'City, Danger', secret: false, glory: 2,
      tests: [{ skill: 'cunning', target: 5, succ: 1 }], testJoin: 'or', fight: { mode: 'none' },
      text: 'If you fail, lose 2 Fortune instead of going to a cliffhanger.',
      flavour: 'A small hand, a quick tug, and your wallet is gone.' },
    fields: [
      ...common(),
      { k: 'keywords', label: 'Keywords', kind: 'keywords' },
      { k: 'secret', label: 'Secret card (red ! icon, kept in hand)', kind: 'check' },
      { k: 'glory', label: 'Glory (leave 0 to hide)', kind: 'num', min: 0, max: 9 },
      { k: 'tests', label: 'Tests', kind: 'tests' },
      { k: 'testJoin', label: 'Between tests', kind: 'select', opts: [['or', 'or'], ['and', 'and']] },
      { k: 'fight', label: 'Fight option', kind: 'fight' },
      { k: 'text', label: 'Rules text', kind: 'area' },
      { k: 'flavour', label: 'Flavour or quote', kind: 'area' },
      ...badge(),
      ...tail
    ]
  },
  enemy: {
    label: 'Enemy', size: 'poker', deck: 'enemy',
    blurb: 'Fought until defeated or escaped. The first keyword is the enemy type.',
    defaults: { name: 'Temple Guardian', icon: 'totem-mask', keywords: 'Native, Guardian', glory: 3, dice: 4, wounds: 3,
      defense: 0, deckName: 'Enemies', emblem: '', escape: { skill: 'agility', target: 5, succ: 2 },
      text: 'Gains +1 Fight Dice in Jungle spaces.' },
    fields: [
      ...common(),
      { k: 'deckName', label: 'Deck (printed on the back)', kind: 'text' },
      { k: 'emblem', label: 'Faction coin (top left, optional)', kind: 'icon', set: 'emblems', none: true },
      { k: 'keywords', label: 'Keywords (first one is the type)', kind: 'keywords' },
      { k: 'glory', label: 'Glory', kind: 'num', min: 0, max: 9 },
      { k: 'dice', label: 'Fight dice', kind: 'num', min: 0, max: 12 },
      { k: 'wounds', label: 'Wounds', kind: 'num', min: 1, max: 12 },
      { k: 'defense', label: 'Defense', kind: 'num', min: 0, max: 5 },
      { k: 'escorted', label: 'Escorted (draw another enemy and add together)', kind: 'check' },
      { k: 'text', label: 'Special rules', kind: 'area' },
      { k: 'escape', label: 'Escape test', kind: 'test' },
      ...badge(),
      ...tail
    ]
  },
  villain: {
    label: 'Villain', size: 'poker', deck: 'villain',
    blurb: 'A named enemy who races the heroes for artifacts and fights one round at a time.',
    defaults: { name: 'Count Valdric', subtitle: 'The Collector', icon: 'cowled', emblem: 'all-seeing-eye',
      keywords: 'Villain, Male, Occult', search: 4, combat: 4, wounds: 7, defense: 1,
      abilities: [{ name: 'Private Museum', text: 'Gains +1 Search for each Artifact the Villains have.' },
        { name: 'Hired Muscle', text: 'Always accompanied by 1 henchman (+1 Combat, +1 Wounds).' }] },
    fields: [
      ...common(),
      { k: 'subtitle', label: 'Subtitle', kind: 'text' },
      { k: 'emblem', label: 'Faction emblem', kind: 'icon', set: 'emblems' },
      { k: 'keywords', label: 'Keywords', kind: 'keywords' },
      { k: 'search', label: 'Search', kind: 'num', min: 0, max: 9 },
      { k: 'combat', label: 'Combat', kind: 'num', min: 0, max: 9 },
      { k: 'wounds', label: 'Wounds', kind: 'num', min: 1, max: 15 },
      { k: 'defense', label: 'Defense', kind: 'num', min: 0, max: 5 },
      { k: 'abilities', label: 'Abilities', kind: 'abilities' },
      ...tail
    ]
  },
  gear: {
    label: 'Gear', size: 'poker', deck: 'gear',
    blurb: 'Bought in cities for 5 Glory. A hero carries up to 3.',
    defaults: { name: 'Trusty Bullwhip', icon: 'whip', keywords: 'Gear, Weapon', bonuses: [{ skill: 'agility', value: 1 }],
      activate: true, text: 'Activate: Re-roll 1 Fight Die.', flavour: 'Never leave home without it.' },
    fields: [
      ...common(),
      { k: 'keywords', label: 'Keywords', kind: 'keywords' },
      { k: 'bonuses', label: 'Skill bonuses', kind: 'bonuses' },
      { k: 'activate', label: 'Has an Activate ability', kind: 'check' },
      { k: 'immobile', label: 'Immobile', kind: 'check' },
      { k: 'text', label: 'Rules text', kind: 'area' },
      { k: 'flavour', label: 'Flavour or quote', kind: 'area' },
      ...badge(),
      ...tail
    ]
  },
  ally: {
    label: 'Ally', size: 'poker', deck: 'ally',
    blurb: 'Recruited in cities for 5 Glory. Allies can desert on a failed loyalty test.',
    defaults: { name: 'Professor Ines Vargas', icon: 'spell-book', keywords: 'Ally, Female, Scholar',
      bonuses: [{ skill: 'lore', value: 2 }], loyalty: 3, text: 'Once per adventure, ignore the effects of one Trap test.',
      flavour: '"Do not touch anything until I have read the inscription."' },
    fields: [
      ...common(),
      { k: 'keywords', label: 'Keywords', kind: 'keywords' },
      { k: 'bonuses', label: 'Skill bonuses', kind: 'bonuses' },
      { k: 'loyalty', label: 'Loyalty', kind: 'num', min: 0, max: 6 },
      { k: 'activate', label: 'Has an Activate ability', kind: 'check' },
      { k: 'immobile', label: 'Immobile', kind: 'check' },
      { k: 'text', label: 'Rules text', kind: 'area' },
      { k: 'flavour', label: 'Flavour or quote', kind: 'area' },
      ...badge(),
      ...tail
    ]
  },
  common: {
    label: 'Common Item', size: 'poker', deck: 'common',
    blurb: 'Cheap, reusable stock from the city market. Returns to the stack when discarded.',
    defaults: { name: 'Climbing Rope', icon: 'knapsack', keywords: 'Gear, Tool', cost: 2, currency: 'Glory',
      bonuses: [], text: '+1 Adventure Dice on Climbing tests.' },
    fields: [
      ...common(),
      { k: 'keywords', label: 'Keywords (first decides gear or ally limit)', kind: 'keywords' },
      { k: 'cost', label: 'Cost', kind: 'num', min: 0, max: 20 },
      { k: 'currency', label: 'Paid in', kind: 'select', opts: [['Glory', 'Glory'], ['Fortune', 'Fortune']] },
      { k: 'bonuses', label: 'Skill bonuses', kind: 'bonuses' },
      { k: 'text', label: 'Rules text', kind: 'area' },
      { k: 'flavour', label: 'Flavour or quote', kind: 'area' },
      ...badge(),
      ...tail
    ]
  },
  mission: {
    label: 'Personal Mission', size: 'poker', deck: 'mission',
    blurb: 'A private side objective with a permanent reward.',
    defaults: { name: 'Settle an Old Score', icon: 'revolver', objective: 'Defeat a Villain in a fight.',
      reward: 'Gain +1 Combat for the rest of the game.', flavour: '"This time, there is nowhere to run."' },
    fields: [
      ...common(),
      { k: 'objective', label: 'Objective', kind: 'area' },
      { k: 'reward', label: 'Reward', kind: 'area' },
      { k: 'flavour', label: 'Quote', kind: 'area' },
      ...tail
    ]
  },
  location: {
    label: 'Location', size: 'poker', deck: 'location',
    blurb: 'Points at a space on the board. Use it for new map spaces or scenario locations.',
    defaults: { name: 'Tibet', icon: 'mountain-climbing', region: 'Asia', spaceType: 'Mountain', text: '' },
    fields: [
      ...common(),
      { k: 'region', label: 'Region', kind: 'text' },
      { k: 'spaceType', label: 'Space type', kind: 'text' },
      { k: 'text', label: 'Notes', kind: 'area' },
      ...tail
    ]
  },
  vileOrg: {
    label: 'Vile Organization', size: 'org', deck: 'vile',
    blurb: 'The organization card for the cooperative game: its henchmen, special rules, outposts and figures.',
    defaults: { name: 'Cult of the Spider Queen', emblem: 'hanging-spider', icon: 'hooded-figure', henchmen: 'Silk Acolytes',
      sections: [
        { title: 'Webs of Influence', flavour: 'Every port has a merchant who owes the Cult a favour.', text: 'At the start of the game, place 1 **Web** marker in each Major City. A Hero who ends their move in a city with a Web marker loses 1 Glory.' },
        { title: 'Silk Acolytes', flavour: 'They move without a sound.', text: 'The Cult has a pool of 8 Acolyte figures. Each Acolyte is an Enemy with Fight Dice 3, Wounds 2 and Escape Agility 5+ (X).' },
        { title: 'Nests (Outposts)', text: 'The Cult begins with one Nest in a random Location. See the Nest outpost card.' },
        { title: 'The Queen Awakens', text: 'When the Villain track reaches its halfway point, every Acolyte on the board gains +1 Fight Dice for the rest of the game.' }] },
    fields: [
      { k: 'name', label: 'Organization name', kind: 'text' },
      { k: 'emblem', label: 'Emblem (coins on the title bar and the card back)', kind: 'icon', set: 'emblems' },
      { k: 'henchmen', label: 'Henchmen', kind: 'text' },
      { k: 'art', label: 'Henchman figure picture (right of the rules)', kind: 'art' },
      { k: 'icon', label: 'Placeholder icon', kind: 'icon' },
      { k: 'sections', label: 'Special rules (title, colour text, rules)', kind: 'sections', max: 6 },
      ...tail
    ]
  },
  vileTactics: {
    label: 'Vile Organization Tactics', size: 'org', deck: 'vile',
    blurb: 'The tactics chart the organization rolls on each Villain phase.',
    defaults: { name: 'Spider Cult Tactics', emblem: 'hanging-spider',
      sections: [{ title: 'Spinning the Web', flavour: 'Patience is the Queen’s first virtue.', text: 'Each time you roll on this chart, if a Hero is in a city with a Web marker, roll again and use both results.' }],
      rows: [
        { roll: '1-2', title: 'New Nest', text: 'Place a new **Nest** in a random Location (limit 1 per space).' },
        { roll: '3-4', title: 'Silken Snare', flavour: 'The threads tighten.', text: 'Every Hero at an Artifact Adventure must pass an {agility} 5+ {x} test or end their Adventure phase.' },
        { roll: '5-6', title: 'Brood Swarm', text: 'Place an Acolyte figure on every Artifact Adventure without a Villain. Move the Villain track up 1.' }] },
    fields: [
      { k: 'name', label: 'Title (e.g. Spider Cult Tactics)', kind: 'text' },
      { k: 'emblem', label: 'Emblem coin (optional, next to the opening rules)', kind: 'icon', set: 'emblems', none: true },
      { k: 'sections', label: 'Opening rules (optional)', kind: 'sections', max: 2 },
      { k: 'rows', label: 'D6 results', kind: 'rows', max: 6 },
      ...tail
    ]
  },
  vileOutpost: {
    label: 'Vile Organization Outpost', size: 'org', deck: 'vile',
    blurb: 'How the organization’s outposts appear, what they do, and how heroes attack them.',
    defaults: { name: 'Outpost: Spider Nests', emblem: 'hanging-spider', intro: 'Nests are hidden deep in jungle and caves, where the Cult breeds its swarms.', search: 5,
      sections: [
        { title: 'Spider Nest', text: 'The Cult starts with one Nest in a random Location.\n**Villain Bonus:** During the Outpost step of the Villain phase, roll a D6 for each Nest. On a 5 or 6, place an Acolyte figure on the nearest Artifact Adventure.' },
        { title: 'Attacking a Nest', text: 'Any Hero in a space with a Nest may attack it instead of their normal Adventure phase. They must first make a Sneak test against Search 5.\nIf they get past, fight 2 Acolytes, one after the other. Win and the Nest is destroyed: gain 1 Fortune and 5 Glory.' }] },
    fields: [
      { k: 'name', label: 'Title (e.g. Outpost: Spider Nests)', kind: 'text' },
      { k: 'intro', label: 'Opening text', kind: 'area' },
      { k: 'emblem', label: 'Emblem (shown on the card back)', kind: 'icon', set: 'emblems' },
      { k: 'sections', label: 'Sections (each gets its own title bar)', kind: 'sections', max: 4 },
      { k: 'search', label: 'Search value (coin on the last title bar; leave empty for none)', kind: 'num', min: 0, max: 9 },
      ...tail
    ]
  },
  vileZeppelin: {
    label: 'Zeppelin / Vehicle sheet', size: 'orgWide', deck: 'vile', twoSided: true,
    blurb: 'A landscape rules card for a vehicle or lair, two-sided like the Zeppelin (competitive and cooperative sides).',
    defaults: { name: 'Zeppelin', label: 'War', emblem: 'eagle-emblem', icon: 'zeppelin', search: 5,
      flavour: 'The great airship drifts above the clouds, its searchlights sweeping the ground for anyone foolish enough to be seen.',
      sections: [
        { title: 'Shadow of the Zeppelin', text: 'Enemies and Villains in the Zeppelin’s space or an adjacent space gain +1 Fight Dice.' },
        { title: 'Movement', text: 'During the Villain phase, the Zeppelin moves up to 3 spaces towards the Artifact with the highest Fortune.' },
        { title: 'Infiltration', text: 'A Hero in the Zeppelin’s space may sneak aboard. Make a Sneak test against its Search value. Pass: gain 5 Glory and the Villain track moves down 1.' }],
      back: { name: 'Zeppelin', label: 'Cargo', icon: 'zeppelin', flavour: 'Crates of stolen relics fill the hold.',
        sections: [{ title: 'Cargo Hold', text: 'Each Artifact the Villains recover is placed on this card. A Hero who infiltrates the Zeppelin may steal one.' }] } },
    fields: [
      { kind: 'head', label: 'Front' },
      { k: 'label', label: 'Small title line (e.g. War)', kind: 'text' },
      { k: 'name', label: 'Title', kind: 'text' },
      { k: 'emblem', label: 'Emblem coin', kind: 'icon', set: 'emblems' },
      { k: 'art', label: 'Picture (left)', kind: 'art' },
      { k: 'icon', label: 'Placeholder icon', kind: 'icon' },
      { k: 'flavour', label: 'Colour text (under the picture)', kind: 'area' },
      { k: 'sections', label: 'Special rules', kind: 'sections', max: 5 },
      { k: 'search', label: 'Search value (empty for none)', kind: 'num', min: 0, max: 9 },
      { kind: 'head', label: 'Back' },
      { k: 'back.label', label: 'Small title line', kind: 'text' },
      { k: 'back.name', label: 'Title', kind: 'text' },
      { k: 'back.art', label: 'Picture (left)', kind: 'art' },
      { k: 'back.icon', label: 'Placeholder icon', kind: 'icon' },
      { k: 'back.flavour', label: 'Colour text', kind: 'area' },
      { k: 'back.sections', label: 'Special rules', kind: 'sections', max: 5 },
      { k: 'back.search', label: 'Search value (empty for none)', kind: 'num', min: 0, max: 9 },
      ...tail
    ]
  },

  hero: {
    label: 'Hero sheet', size: 'hero', deck: 'hero',
    blurb: 'A full hero character sheet with skills, wounds and abilities.',
    defaults: { name: 'Evelyn Marsh', subtitle: 'Aviatrix', icon: 'biplane', startCity: 'London',
      keywords: 'Female, British, Pilot', skills: { combat: 3, agility: 4, cunning: 3, lore: 2 }, wounds: 6, defense: 0,
      abilities: [{ name: 'Barnstormer', text: 'Gains +2 Adventure Dice on Flying tests.' },
        { name: 'Airfield Contacts', text: 'Flying to a Minor City costs 2 Fortune instead of 3.' },
        { name: 'Daredevil', text: 'Once per turn, re-roll 1 die on a Cliffhanger test.' }],
      quote: '"If it has wings, I can land it. Mostly."' },
    fields: [
      ...common(),
      { k: 'subtitle', label: 'Subtitle', kind: 'text' },
      { k: 'startCity', label: 'Starting city', kind: 'text', list: 'cities' },
      { k: 'keywords', label: 'Keywords', kind: 'keywords' },
      { k: 'skills.combat', label: 'Combat', kind: 'num', min: 0, max: 9 },
      { k: 'skills.agility', label: 'Agility', kind: 'num', min: 0, max: 9 },
      { k: 'skills.cunning', label: 'Cunning', kind: 'num', min: 0, max: 9 },
      { k: 'skills.lore', label: 'Lore', kind: 'num', min: 0, max: 9 },
      { k: 'wounds', label: 'Wounds (health)', kind: 'num', min: 1, max: 15 },
      { k: 'defense', label: 'Defense', kind: 'num', min: 0, max: 5 },
      { k: 'abilities', label: 'Abilities', kind: 'abilities' },
      { k: 'quote', label: 'Quote', kind: 'area' },
      ...tail
    ]
  }
};

/* Two-sided types built from existing ones. */
{
  const strip = (fs) => fs.filter(f => !tail.includes(f));
  const pre = (fs, p) => fs.map(f => f.k ? Object.assign({}, f, { k: p + f.k }) : f);
  const en = strip(FG.TYPES.enemy.fields);
  FG.TYPES.enemyRef = {
    label: 'Enemy reference card', size: 'poker', deck: 'enemy', twoSided: true,
    blurb: 'A two-sided enemy card kept beside the board, such as a Vile Organization\'s henchmen on one side and another enemy on the other.',
    defaults: Object.assign(JSON.parse(JSON.stringify(FG.TYPES.enemy.defaults)), { name: 'Cult Acolyte', icon: 'hooded-figure', keywords: 'Cultist, Infantry', glory: 4, dice: 3, wounds: 4,
      text: 'Gains +1 Fight Dice in a space with a Nest.', back: { name: 'Giant Spider', icon: 'hanging-spider', keywords: 'Animal, Spider', glory: 3, dice: 4, wounds: 3,
      deckName: 'Enemies', escape: { skill: 'agility', target: 6, succ: 1 }, text: 'Fight Dice rolls of 6 cause two Hits each.' } }),
    fields: [{ kind: 'head', label: 'Front' }, ...en, { kind: 'head', label: 'Back' }, ...pre(en.filter(f => f.k !== 'deckName'), 'back.'), ...tail]
  };
  const ch = FG.TYPES.vileTactics;
  FG.TYPES.vileCharts = {
    label: 'Capture and Deadly Plot chart', size: 'org', deck: 'vile', twoSided: true,
    blurb: 'A large two-sided D6 chart for a Vile Organization: what happens to a captured hero on one side, its Deadly Plots on the other.',
    defaults: { name: 'Captured by the Cult!', emblem: 'hanging-spider',
      rows: [
        { roll: '1-3', title: 'Wrapped in Silk', text: 'Move the Villain Track 1 step forward.\n**Escape:** {agility} 5+ {x}{x} **Glory: 1**\nIf the Hero does not Escape they must test again next turn.' },
        { roll: '4-6', title: 'The Larder', text: '**Escape:** {combat} 6+ {x} (No Gear) **Glory: 2**\nIf the Hero does not Escape, they take 1 Wound and must repeat the test immediately.' }],
      back: { name: 'Cult Deadly Plots', rows: [
        { roll: '1-3', title: 'The Queen Hatches', flavour: 'Something stirs beneath the temple.', text: 'Place a Nest in a Random Location. Until it is destroyed, every Acolyte gains +1 Fight Dice.' },
        { roll: '4-6', title: 'Web over the World', flavour: 'Every port is caught in the threads.', text: 'Move the Villain Track 2 steps forward. A Hero who destroys a Nest this game moves it back 1.' }] } },
    fields: [
      { kind: 'head', label: 'Front (Captured chart)' },
      { k: 'name', label: 'Title (e.g. Captured by the Cult!)', kind: 'text' },
      { k: 'emblem', label: 'Emblem coin (optional)', kind: 'icon', set: 'emblems', none: true },
      { k: 'sections', label: 'Opening rules (optional)', kind: 'sections', max: 2 },
      { k: 'rows', label: 'D6 results (use {agility} 5+ {x} for a test)', kind: 'rows', max: 6 },
      { kind: 'head', label: 'Back (Deadly Plots chart)' },
      { k: 'back.name', label: 'Title (e.g. Cult Deadly Plots)', kind: 'text' },
      { k: 'back.sections', label: 'Opening rules (optional)', kind: 'sections', max: 2 },
      { k: 'back.rows', label: 'D6 results', kind: 'rows', max: 6 },
      ...tail
    ]
  };
  FG.TOKEN_COLOURS = [['gold', 'Gold'], ['red', 'Red'], ['green', 'Green'], ['blue', 'Blue'], ['black', 'Black'], ['white', 'White'], ['purple', 'Purple']];
  FG.TYPES.token = {
    label: 'Token or marker', size: 'token', deck: 'token', twoSided: true,
    blurb: 'A round 25 mm counter: outposts, villain markers, capture tokens or anything else that sits on the board.',
    defaults: { name: 'Spider Nest', icon: 'spider-web', fill: 'gold', ring: 'black', label: '', copies: 4,
      back: { fill: 'black', icon: '', label: '' } },
    fields: [
      { kind: 'head', label: 'Front' },
      { k: 'name', label: 'Name (for your library)', kind: 'text' },
      { k: 'art', label: 'Picture (fills the circle; leave empty to use the icon)', kind: 'art' },
      { k: 'icon', label: 'Icon', kind: 'icon' },
      { k: 'fill', label: 'Background colour', kind: 'select', opts: FG.TOKEN_COLOURS },
      { k: 'ring', label: 'Rim colour', kind: 'select', opts: FG.TOKEN_COLOURS },
      { k: 'label', label: 'Label across the bottom (optional, e.g. Doctor Syn)', kind: 'text' },
      { k: 'emblem', label: 'Faction coin (bottom left, optional)', kind: 'icon', set: 'emblems', none: true },
      { kind: 'head', label: 'Back' },
      { k: 'back.art', label: 'Picture (optional)', kind: 'art' },
      { k: 'back.icon', label: 'Icon (optional)', kind: 'icon', none: true },
      { k: 'back.fill', label: 'Background colour', kind: 'select', opts: FG.TOKEN_COLOURS },
      { k: 'back.label', label: 'Label (optional)', kind: 'text' },
      ...tail.filter(f => !['setIcon', 'setIconImg', 'backImg'].includes(f.k))
    ]
  };
  FG.TYPES.standee = {
    label: 'Standee', size: 'standee', deck: 'standee',
    blurb: 'A fold-over paper figure: the picture prints twice, back to back, with tabs that slot into a base.',
    defaults: { name: 'Cult Acolyte', icon: 'hooded-figure', bg: 'white', copies: 4 },
    fields: [
      { k: 'name', label: 'Name (printed small under the figure if "Show name" is ticked)', kind: 'text' },
      { k: 'showName', label: 'Show name', kind: 'check' },
      { k: 'art', label: 'Figure picture (a cut-out on a plain or see-through background works best)', kind: 'art' },
      { k: 'icon', label: 'Placeholder icon', kind: 'icon' },
      { k: 'bg', label: 'Background', kind: 'select', opts: [['white', 'White'], ['parchment', 'Parchment'], ['dark', 'Dark']] },
      ...tail.filter(f => !['setIcon', 'setIconImg', 'backImg'].includes(f.k))
    ]
  };
}

FG.TYPE_ORDER = ['danger', 'artifact', 'adventure', 'event', 'villainEvent', 'city', 'enemy', 'enemyRef', 'villain', 'gear', 'ally',
  'common', 'mission', 'location', 'hero', 'vileOrg', 'vileTactics', 'vileOutpost', 'vileCharts', 'vileZeppelin', 'token', 'standee'];

FG.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
FG.clone = (o) => JSON.parse(JSON.stringify(o));

FG.newCard = (type) => {
  const t = FG.TYPES[type];
  const c = Object.assign({ id: FG.uid(), type, set: '', setIcon: 'compass', author: '', copies: 1, art: null, keywords: '', text: '',
    flavour: '' }, FG.clone(t.defaults));
  if (t.twoSided && !c.back) c.back = {};
  c.created = c.updated = Date.now();
  return c;
};

FG.get = (o, path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
FG.set = (o, path, v) => {
  const ks = path.split('.'); let a = o;
  ks.slice(0, -1).forEach(k => { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; a = a[k]; });
  a[ks[ks.length - 1]] = v;
};

FG.testText = (t) => {
  if (!t) return '';
  if (t.skill === 'sneak') return `Sneak test (Search ${t.target || 3})`;
  const label = t.skill === 'custom' ? (t.label || 'Test') : (FG.SKILLS[t.skill] || {}).label;
  return `${label} ${t.target || 5}+ (${'X'.repeat(t.succ || 1)}${t.deadly ? ', deadly' : ''})${t.note ? ' ' + t.note : ''}`;
};
