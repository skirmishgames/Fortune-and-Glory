/* Original content written for the workshop. The Crowe Expedition is loaded into a new library on first visit. */
window.FG = window.FG || {};
FG.EXPANSIONS = ['Base game', 'Sands of Cairo', 'Danger Pack 1', 'Treasure Hunters', 'Crimson Hand', 'Temples and Treasures',
  'Lair of the Spider Queen', 'Cooperative rules'];
FG.MODES = [['competitive', 'Competitive'], ['cooperative', 'Cooperative'], ['solo', 'Solo'], ['team', 'Team']];

FG.newAdventure = () => ({
  id: FG.uid(), title: 'Untitled adventure', tagline: '', author: '', players: '1-4', modes: ['competitive'],
  length: '90-120 minutes', difficulty: 'Normal', components: ['Base game'], cover: null, coverIcon: 'treasure-map',
  story: '', setup: [''], rules: [{ title: '', text: '' }], tables: [], victory: '', defeat: '', notes: '', cardIds: [],
  version: '1.0', playtest: { status: 'needs', feedback: 0, focus: [] },
  created: Date.now(), updated: Date.now()
});

FG.sample = () => {
  const set = 'The Crowe Expedition';
  const mk = (type, o) => Object.assign(FG.newCard(type), { set, setIcon: 'mountain-climbing', author: 'Ivan' }, o);
  const none = { mode: 'none' };
  const cards = [
    /* Mountain deck: five two-sided dangers */
    mk('danger', { name: 'Snow Blind', keywords: 'Danger, Weather, Ice', glory: 3, icon: 'iceberg',
      flavour: 'The wind turns the world white. Which way was the camp?',
      tests: [{ skill: 'lore', target: 5, succ: 2 }, { skill: 'cunning', target: 6, succ: 1 }], testJoin: 'or', fight: none,
      back: { name: 'Crevasse', keywords: 'Cliffhanger, Ice, Climbing', glory: 4, icon: 'mountain-climbing',
        flavour: 'The snow gives way beneath your boots.', tests: [{ skill: 'agility', target: 5, succ: 3 }], testJoin: 'or', fight: none,
        text: 'If you fail, you may discard an Ally with you to start the test again instead of being KO\'d.' } }),
    mk('danger', { name: 'Yeti Tracks', keywords: 'Danger, Animal, Myth', glory: 4, icon: 'gorilla',
      flavour: 'Footprints as long as your arm, and still warm.',
      tests: [{ skill: 'combat', target: 5, succ: 2 }], testJoin: 'or', fight: { mode: 'stats', name: 'Yeti', dice: 5, wounds: 4, escape: { skill: 'agility', target: 6, succ: 2 } },
      back: { name: 'Dragged into the Cave', keywords: 'Cliffhanger, Animal, Myth', glory: 4, icon: 'cave-entrance',
        flavour: 'Something huge has you by the ankle.', tests: [{ skill: 'combat', target: 4, succ: 3 }, { skill: 'agility', target: 6, succ: 2 }], testJoin: 'or', fight: none } }),
    mk('danger', { name: 'Avalanche!', keywords: 'Danger, Weather, Chase', glory: 3, icon: 'mountain-climbing',
      flavour: 'A crack like a rifle shot, then the whole slope starts to move.',
      tests: [{ skill: 'agility', target: 5, succ: 2 }, { skill: 'lore', target: 6, succ: 1, note: '(read the snow)' }], testJoin: 'or', fight: none,
      back: { name: 'Buried Alive', keywords: 'Cliffhanger, Weather', glory: 4, icon: 'iceberg',
        flavour: 'Darkness, cold, and no idea which way is up.', tests: [{ skill: 'cunning', target: 4, succ: 3 }], testJoin: 'or', fight: none,
        text: 'Any other hero in your space may exert to add dice to this test.' } }),
    mk('danger', { name: 'Rope Bridge', keywords: 'Danger, Climbing', glory: 3, icon: 'torch',
      flavour: 'Frayed rope, rotten planks, and a drop you cannot see the bottom of.',
      tests: [{ skill: 'agility', target: 5, succ: 2 }], testJoin: 'or', fight: none,
      back: { name: 'The Ropes Snap', keywords: 'Cliffhanger, Climbing', glory: 3, icon: 'skull-crossed-bones',
        flavour: 'You dangle by one hand as the planks tumble away below.', tests: [{ skill: 'agility', target: 4, succ: 3 }], testJoin: 'or', fight: none,
        text: 'If you carry a Gear or Common Item with the Rope keyword, you need 1 less success.' } }),
    mk('danger', { name: 'Searchlights', keywords: 'Danger, Nazi, Sneak', glory: 3, icon: 'binoculars',
      flavour: 'Brandt\'s camp sits right on the pass. The beams sweep the snow.',
      tests: [{ skill: 'sneak', target: 3 }, { skill: 'cunning', target: 5, succ: 2 }], testJoin: 'or', fight: none,
      text: 'Each matching die on the sneak test: one fight round against a Nazi Soldier.',
      back: { name: 'Caught in the Light', keywords: 'Cliffhanger, Nazi, Fight', glory: 4, icon: 'pistol-gun',
        flavour: '"Halt! Hands where I can see them!"', tests: [], testJoin: 'or',
        fight: { mode: 'stats', name: 'Mountain Troops', dice: 5, wounds: 4, escape: { skill: 'agility', target: 5, succ: 2 } },
        text: 'Defeat or escape the troops to overcome this cliffhanger.' } }),
    /* Act I: clues */
    mk('city', { name: 'Crowe\'s Study', keywords: 'City, Clue', glory: 0, icon: 'spell-book',
      tests: [{ skill: 'lore', target: 5, succ: 2 }], testJoin: 'or', fight: none,
      text: '**London only.** Pass: take this card. **Crowe\'s Map:** heroes at the Last Camp gain +1 Adventure Dice on Climbing tests. Fail: try again next turn.',
      flavour: 'Maps, rope, and a page torn out of the diary.' }),
    mk('city', { name: 'The Radio Shack', keywords: 'City, Clue', glory: 0, icon: 'old-lantern',
      tests: [{ skill: 'cunning', target: 5, succ: 2 }], testJoin: 'or', fight: none,
      text: '**Bombay only.** Pass: take this card. **Radio Log:** once per round, a hero in the Himalayas may discard a Weather danger and draw again.',
      flavour: '"...Crowe here... the eye is real... send help..."' }),
    mk('city', { name: 'The Golden Lotus', keywords: 'City, Clue, Social', glory: 0, icon: 'fedora',
      tests: [{ skill: 'cunning', target: 6, succ: 1 }], testJoin: 'or', fight: { mode: 'draw', deck: 'Enemies' },
      text: '**Hong Kong only.** Pass: take this card and **Tenzin Dorje** joins you.',
      flavour: 'Crowe\'s guide is drinking away his advance in a back room.' }),
    /* Act II and III treasures */
    mk('artifact', { name: 'The Crowe Journal', fortune: '3', icon: 'spell-book', marks: ['relic'],
      text: 'Reveals the Shambhala Gate. While you carry it, re-roll 1 die on each Lore test.' }),
    mk('adventure', { name: 'of the Last Camp', danger: 4, icon: 'mountain-climbing', marks: ['fate'],
      flavour: 'Torn tents, a cold stove and a trail of boot prints leading up into the cloud.',
      text: '**Special Adventure Rules** – Draw dangers from the Mountain deck. Thin air: roll 1 less die on Combat tests here.' }),
    mk('artifact', { name: 'The Eye of the Mountain', fortune: '3', icon: 'gems', marks: ['relic'], temple: true, templeFortune: 6,
      escape: { skill: 'agility', target: 5, succ: 2 } }),
    mk('adventure', { name: 'of the Shambhala Gate', danger: 3, icon: 'ancient-ruins', marks: ['myth', 'magik'],
      flavour: 'Carved doors in the ice, older than any monastery below. Somewhere behind them, something watches.',
      text: '**Special Adventure Rules** – Ilse Brandt is deployed here as soon as it is placed. Draw from the Mountain deck while it lasts.' }),
    /* people */
    mk('ally', { name: 'Tenzin Dorje', keywords: 'Ally, Male, Guide', icon: 'mountain-climbing', bonuses: [{ skill: 'lore', value: 1 }, { skill: 'agility', value: 1 }],
      loyalty: 4, text: 'The hero with Tenzin ignores **Altitude** and the first Weather danger they draw each turn (discard it and draw again).',
      flavour: '"The mountain decides who comes home."' }),
    mk('ally', { name: 'Professor Harlan Crowe', keywords: 'Ally, Male, Scholar', icon: 'spell-book', bonuses: [{ skill: 'lore', value: 2 }],
      loyalty: 6, text: '**Injured:** the hero with Crowe moves 1 less space and rolls 1 less die on Agility tests. Crowe never leaves on a failed Loyalty test.',
      flavour: '"Took your time, didn\'t you?"' }),
    mk('villain', { name: 'Ilse Brandt', subtitle: 'The Ice Queen', icon: 'spy', emblem: 'eagle-emblem', keywords: 'Villain, Female, Nazi',
      search: 4, combat: 3, wounds: 6, defense: 1,
      abilities: [{ name: 'Mountain Troops', text: 'Gains +1 Search dice in the Himalayas.' }, { name: 'Ruthless', text: 'A hero who fails a sneak test against her also takes 1 wound.' }] }),
    /* events */
    mk('event', { name: 'Radio Message', keywords: 'Event', icon: 'compass', playImmediately: true, shuffle: true,
      text: 'Every hero may move 1 space towards the Himalayas for free.', flavour: '"...Crowe here... the eye is real... send help..."' }),
    mk('villainEvent', { name: 'The Ahnenerbe Expedition', keywords: 'Villain Event, Nazi', icon: 'eagle-emblem', playImmediately: true,
      text: 'If Ilse Brandt is not on the board, place her in the Himalayas. If the Last Camp has been placed, she is deployed there. Move the villain track 1.',
      flavour: '"The Reich will have its relic, Professor."' }),
    mk('location', { name: 'The Himalayas', icon: 'mountain-climbing', region: 'Asia', spaceType: 'Mountain',
      text: 'Acts II and III of the Crowe Expedition take place here.' })
  ];
  const adv = Object.assign(FG.newAdventure(), {
    title: 'The Crowe Expedition', tagline: 'Find the lost professor, climb to the roof of the world, and get the Eye of the Mountain home before the Nazis do.',
    author: 'Ivan', players: '1-4', modes: ['cooperative', 'solo'], length: '2 to 3 hours', difficulty: 'Hard',
    components: ['Base game', 'Cooperative rules'], coverIcon: 'mountain-climbing',
    story: 'Spring, 1936. Professor Harlan Crowe of the British Museum set out for the Himalayas to find a jewel the monks will only whisper about: the Eye of the Mountain, said to see every path a traveller might take. Six weeks ago his radio went silent.\n\nLast night an operator in Bombay caught a single broken message. Crowe is alive, the Eye is real, and he needs help. Somebody in Berlin was listening too. Ilse Brandt, the Ahnenerbe\'s most ruthless field agent, is already packing her furs.\n\nCrowe\'s trail starts in his study in London, runs through a radio shack in Bombay and a smoky teahouse in Hong Kong, and ends somewhere above the clouds. Find him, find the Eye, and bring them both home.',
    setup: [
      'Set up a cooperative game as normal, using the **Nazis** as the vile organisation. **Ilse Brandt** is the first active villain: put her card on the left of the row and her figure on her card (ready). Draw the other villains as normal.',
      'Ignore the normal cooperative victory. Fortune still matters: the group needs it to fly.',
      'Mark **London**, **Bombay** and **Hong Kong** with a clue marker (any spare token). Put the three Clue cards (Crowe\'s Study, The Radio Shack, The Golden Lotus) next to the board, face up.',
      'Build the **Mountain deck**: shuffle the five Mountain dangers (Snow Blind, Yeti Tracks, Avalanche!, Rope Bridge, Searchlights) danger side up and put them face down next to the board.',
      'Set aside The Crowe Journal with "of the Last Camp", The Eye of the Mountain with "of the Shambhala Gate", **Tenzin Dorje** and **Professor Harlan Crowe**.',
      'Shuffle **Radio Message** into the Event deck and **The Ahnenerbe Expedition** into the Villain Event deck.',
      'Place the 4 normal artifact adventures as usual. Heroes start in their starting cities.'
    ],
    rules: [
      { title: 'Act I: The trail', text: 'A hero in a city with a clue marker may **investigate** during their Adventure phase, after resolving the City card and instead of visiting the city. Take the test on that city\'s Clue card. Pass: take the card and its bonus, and remove the marker. Fail: nothing happens, try again next turn. When the group holds **2 Clue cards**, the trail is found: go to Act II at once.' },
      { title: 'Act II: The roof of the world', text: 'Place **The Crowe Journal** and **"of the Last Camp"** as an artifact adventure in **the Himalayas**. It does not count towards the 4 artifacts on the board. Remaining clues can still be collected for their bonus.' },
      { title: 'The Mountain deck', text: 'At the Last Camp and the Shambhala Gate, draw dangers from the Mountain deck. Discard them to their own pile. When the Mountain deck runs out, draw from the normal danger deck.' },
      { title: 'Altitude', text: 'At the start of each Adventure phase, every hero in the Himalayas takes **1 wound** unless they pass an {agility} 4+ {x} test, carry a Gear or Common Item with the Clothes or Cold keyword, or have Tenzin Dorje with them.' },
      { title: 'Rescuing the professor', text: 'When the Last Camp is completed, the hero who completed it takes the Crowe Journal **and Professor Harlan Crowe**. Crowe counts against the Ally limit. If the hero with Crowe is KO\'d, Crowe stays in that space: mark it. Any hero who ends a move there may take him. If a Nazi villain or henchman is ever in Crowe\'s space during the Villain phase, **Crowe is captured** and the heroes lose.' },
      { title: 'Act III: The Eye of the Mountain', text: 'The journal reveals where the Eye is kept. Place **The Eye of the Mountain** and **"of the Shambhala Gate"** as a temple adventure in **the Himalayas**, with the temple figure and 6 Fortune on the artifact card (4 with one hero). **Ilse Brandt** is deployed there at once, wherever she was. The hero who takes the last Fortune takes the Eye (the temple treasure).' },
      { title: 'The pursuit', text: 'From the moment a hero holds the Eye, roll on the **Pursuit table** at the start of every Villain phase, before the villain event. The hero with the Eye cannot sell it.' },
      { title: 'Solo play', text: 'Your hero plays alone with the normal cooperative rules for one hero. Only **1 Clue card** is needed to find the trail, and the temple holds 4 Fortune.' }
    ],
    tables: [
      { title: 'Radio crackle (start of every round in Acts I and II)', rows: [
        { roll: '1', title: 'Static', text: 'Nothing but hiss. Nothing happens.' },
        { roll: '2', title: 'Storm warning', text: 'Every hero in a mountain space takes 1 wound.' },
        { roll: '3', title: 'Intercepted', text: 'Berlin hears it too. Move the villain track 1.' },
        { roll: '4', title: 'A familiar voice', text: 'One hero of your choice draws an Event card.' },
        { roll: '5', title: 'Bearings', text: 'One hero may move 1 space for free.' },
        { roll: '6', title: 'Clear signal', text: 'Look at the top 3 cards of the Mountain deck and put them back in any order.' }] },
      { title: 'Pursuit table (Act III, every Villain phase)', rows: [
        { roll: '1-2', title: 'Mountain troops', text: 'Place a Nazi Soldier in the space of the hero with the Eye. That hero fights it now.' },
        { roll: '3', title: 'Brandt closes in', text: 'If Ilse Brandt is on the board, move her to the space of the hero with the Eye. That hero fights her for one round.' },
        { roll: '4', title: 'Avalanche', text: 'Each hero in a mountain space takes 1 wound unless they pass an {agility} 5+ {x} test.' },
        { roll: '5', title: 'Blizzard', text: 'Heroes in mountain spaces move 1 less space next Move phase.' },
        { roll: '6', title: 'Lucky break', text: 'The hero with the Eye draws an Event card.' }] }
    ],
    victory: 'The heroes win in the End phase when the hero carrying **the Eye of the Mountain** and the hero with **Professor Crowe** (they may be the same hero) are both in **London**.',
    defeat: 'The villain track reaches its target, **Ilse Brandt recovers the Eye**, or **Professor Crowe is captured**.',
    notes: 'The adventure plays in three acts: a city-hopping hunt, a climb with its own danger deck, and a temple raid followed by a race home. Expect Act I to take about a third of the game.\n\nIf it runs long with 4 heroes, try starting with 1 clue already collected (the group chooses which).\n\nWritten by Ivan with help from Claude for the Fortune and Glory adventure workshop.',
    version: '1.0',
    playtest: { status: 'needs', feedback: 0, focus: [
      'Act I: is finding 2 of the 3 clues the right length, or does the hunt drag?',
      'The Mountain deck: are the five dangers too hard, too easy, or about right with Altitude?',
      'Professor Crowe: does the Injured rule make the trip home tense without feeling unfair?',
      'Pursuit table: does it keep pressure on during Act III? Any results that felt too harsh?',
      'Ilse Brandt at the Shambhala Gate: did the race for the temple coins feel close?',
      'Game length for your player count, and whether the villain track ever felt out of reach.'] },
    cardIds: cards.map(c => c.id)
  });
  return { cards, adventure: adv };
};
