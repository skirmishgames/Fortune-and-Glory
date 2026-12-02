/* Original example content written for the workshop. Loaded into a new library on first visit. */
window.FG = window.FG || {};
FG.EXPANSIONS = ['Base game', 'Sands of Cairo', 'Danger Pack 1', 'Treasure Hunters', 'Crimson Hand', 'Temples and Treasures',
  'Lair of the Spider Queen', 'Cooperative rules'];
FG.MODES = [['competitive', 'Competitive'], ['cooperative', 'Cooperative'], ['solo', 'Solo'], ['team', 'Team']];

FG.newAdventure = () => ({
  id: FG.uid(), title: 'Untitled adventure', tagline: '', author: '', players: '1-4', modes: ['competitive'],
  length: '90-120 minutes', difficulty: 'Normal', components: ['Base game'], cover: null, coverIcon: 'treasure-map',
  story: '', setup: [''], rules: [{ title: '', text: '' }], tables: [], victory: '', defeat: '', notes: '', cardIds: [],
  created: Date.now(), updated: Date.now()
});

FG.sample = () => {
  const set = 'The Crowe Expedition';
  const mk = (type, o) => Object.assign(FG.newCard(type), { set, author: 'Workshop example' }, o);
  const cards = [
    mk('danger', { name: 'Snow Blind', keywords: 'Danger, Weather, Ice', glory: 3, icon: 'iceberg',
      flavour: 'The wind turns the world white. Which way was the camp?',
      tests: [{ skill: 'lore', target: 5, succ: 2 }, { skill: 'cunning', target: 6, succ: 1 }], testJoin: 'or',
      back: { name: 'Crevasse', keywords: 'Cliffhanger, Ice, Climbing', glory: 4, icon: 'mountain-climbing',
        flavour: 'The snow gives way beneath your boots.', tests: [{ skill: 'agility', target: 5, succ: 3 }], testJoin: 'or', fight: { mode: 'none' },
        text: 'If you fail, you may discard an Ally with you to start the test again instead of being KO\'d.' } }),
    mk('danger', { name: 'Yeti Tracks', keywords: 'Danger, Animal, Myth', glory: 4, icon: 'gorilla',
      flavour: 'Footprints as long as your arm, and still fresh.',
      tests: [{ skill: 'combat', target: 5, succ: 2 }], testJoin: 'or', fight: { mode: 'stats', name: 'Yeti', dice: 5, wounds: 4, escape: { skill: 'agility', target: 6, succ: 2 } },
      back: { name: 'Dragged into the Cave', keywords: 'Cliffhanger, Animal', glory: 4, icon: 'cave-entrance',
        flavour: 'Something huge has you by the ankle.', tests: [{ skill: 'combat', target: 4, succ: 3 }], testJoin: 'or', fight: { mode: 'none' } } }),
    mk('artifact', { name: 'The Crowe Journal', fortune: '5', icon: 'spell-book', marks: ['relic'],
      text: 'While you carry this, you may re-roll 1 die on any Lore test.' }),
    mk('adventure', { name: 'of the Last Camp', danger: 4, icon: 'mountain-climbing', marks: ['fate'],
      flavour: 'Torn tents, a cold stove and a trail of boot prints leading up into the cloud.',
      text: '**Special Adventure Rules** \u2013 Before drawing each danger, take 1 Wound unless you carry a Gear card with the Clothes keyword.' }),
    mk('ally', { name: 'Tenzin Dorje', keywords: 'Ally, Male, Guide', icon: 'mountain-climbing', bonuses: [{ skill: 'lore', value: 1 }, { skill: 'agility', value: 1 }],
      loyalty: 4, text: 'Heroes with Tenzin ignore the first Weather danger they draw each turn.', flavour: '"The mountain decides who comes home."' }),
    mk('villain', { name: 'Ilse Brandt', subtitle: 'The Ice Queen', icon: 'spy', emblem: 'eagle-emblem', keywords: 'Villain, Female, Nazi',
      search: 4, combat: 3, wounds: 6, defense: 1,
      abilities: [{ name: 'Mountain Troops', text: 'Gains +1 Search dice in Mountain spaces.' }, { name: 'Ruthless', text: 'Heroes take 1 extra Wound when they fail a Sneak test here.' }] }),
    mk('event', { name: 'Radio Message', keywords: 'Event', icon: 'compass', playImmediately: true,
      text: 'Every hero may move 1 space towards Tibet for free.', flavour: '"...Crowe here... the eye is real... send help..."' }),
    mk('location', { name: 'Tibet', icon: 'mountain-climbing', region: 'Asia', spaceType: 'Mountain', text: 'The Crowe Expedition was last seen here.' })
  ];
  const adv = Object.assign(FG.newAdventure(), {
    title: 'The Crowe Expedition', tagline: 'Rescue the lost professor before the mountain, or the Nazis, claim him.',
    author: 'Workshop example', players: '1-4', modes: ['cooperative', 'solo'], length: '90 minutes', difficulty: 'Normal',
    components: ['Base game', 'Cooperative rules'], coverIcon: 'mountain-climbing',
    story: 'Professor Harlan Crowe set out for the Himalayas in search of a jewel the monks call the Eye of the Mountain. Six weeks ago his radio went quiet. Last night a single garbled message came through, and somebody in Berlin heard it too.',
    setup: ['Set up a cooperative game as normal.', 'Place The Crowe Journal and the adventure "of the Last Camp" together as an artifact adventure in Tibet. It does not count towards the 4 artifacts on the board.',
      'Shuffle the 2 new danger cards into the danger deck.', 'Put Ilse Brandt aside. She enters play the first time a Villain Event is drawn.', 'Give Tenzin Dorje to the hero who starts closest to Tibet.'],
    rules: [{ title: 'Thin air', text: 'Heroes in a Mountain space roll 1 less Adventure Dice on Combat tests.' },
      { title: 'The radio', text: 'At the start of each round, roll on the Radio table below.' }],
    tables: [{ title: 'Radio table', rows: [{ roll: '1', title: 'Static', text: 'Nothing happens.' }, { roll: '2-3', title: 'Bad weather', text: 'Every hero in a Mountain space takes 1 Wound.' },
      { roll: '4-5', title: 'A clear signal', text: 'One hero of your choice draws an Event card.' }, { roll: '6', title: 'Intercepted', text: 'Move the Villain Track forward 1 space.' }] }],
    victory: 'Recover the Crowe Journal and bring it to any Major City.',
    defeat: 'The Villain Track reaches the end, or Ilse Brandt recovers the journal.',
    notes: 'This is an example adventure that ships with the workshop. Duplicate it, change anything you like, or delete it.',
    cardIds: cards.map(c => c.id)
  });
  return { cards, adventure: adv };
};
