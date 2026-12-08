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
  const mk = (type, o) => Object.assign(FG.newCard(type), { set, setIcon: 'mountain-climbing', author: 'Ivan and Claude' }, o);
  const none = { mode: 'none' };
  const cards = [
    /* Mountain deck: five two-sided dangers */
    mk('danger', { name: 'Snow Blind', keywords: 'Danger, Weather, Ice', glory: 3, icon: 'iceberg',
      flavour: 'The wind turns the world white. Which way was the camp?',
      tests: [{ skill: 'lore', target: 5, succ: 2 }, { skill: 'cunning', target: 6, succ: 1 }], testJoin: 'or', fight: none,
      back: { name: 'Crevasse', keywords: 'Cliffhanger, Ice, Climbing', glory: 4, icon: 'mountain-climbing',
        flavour: 'The snow gives way beneath your boots.', tests: [{ skill: 'agility', target: 5, succ: 3 }], testJoin: 'or', fight: none,
        text: 'If you fail, you may discard an Ally with you (not Professor Crowe) to start the test again instead of being KO\'d.' } }),
    mk('danger', { name: 'Yeti Tracks', keywords: 'Danger, Animal, Myth', glory: 4, icon: 'gorilla',
      flavour: 'Footprints as long as your arm, and still warm.',
      tests: [{ skill: 'combat', target: 5, succ: 2 }], testJoin: 'or', fight: { mode: 'stats', name: 'Yeti', dice: 5, wounds: 4, escape: { skill: 'agility', target: 6, succ: 2 }, extra: 'Defeat it for 5 Glory instead of this card\'s Glory.' },
      back: { name: 'Dragged into the Cave', keywords: 'Cliffhanger, Animal, Myth', glory: 4, icon: 'cave-entrance',
        flavour: 'Something huge has you by the ankle.', tests: [{ skill: 'combat', target: 4, succ: 3 }, { skill: 'agility', target: 6, succ: 2 }], testJoin: 'or', fight: none } }),
    mk('danger', { name: 'Avalanche!', keywords: 'Danger, Weather', glory: 3, icon: 'mountain-climbing',
      flavour: 'A crack like a rifle shot, then the whole slope starts to move.',
      tests: [{ skill: 'agility', target: 5, succ: 2 }, { skill: 'lore', target: 6, succ: 1, note: '(read the snow)' }], testJoin: 'or', fight: none,
      back: { name: 'Buried Alive', keywords: 'Cliffhanger, Weather', glory: 4, icon: 'iceberg',
        flavour: 'Darkness, cold, and no idea which way is up.', tests: [{ skill: 'cunning', target: 4, succ: 3 }], testJoin: 'or', fight: none } }),
    mk('danger', { name: 'Rope Bridge', keywords: 'Danger, Climbing', glory: 3, icon: 'torch',
      flavour: 'Frayed rope, rotten planks, and a drop you cannot see the bottom of.',
      tests: [{ skill: 'agility', target: 5, succ: 2 }], testJoin: 'or', fight: none,
      back: { name: 'The Ropes Snap', keywords: 'Cliffhanger, Climbing', glory: 4, icon: 'skull-crossed-bones',
        flavour: 'You dangle by one hand as the planks tumble away below.', tests: [{ skill: 'agility', target: 4, succ: 3 }], testJoin: 'or', fight: none,
        text: 'If you carry a Gear card with Rope in its name, you need 1 less success.' } }),
    mk('danger', { name: 'Searchlights', keywords: 'Danger, Nazi, Sneak', glory: 3, icon: 'binoculars',
      flavour: 'Brandt\'s camp sits right on the pass. The beams sweep the snow.',
      tests: [{ skill: 'sneak', target: 3 }, { skill: 'cunning', target: 5, succ: 2 }], testJoin: 'or', fight: none,
      text: 'Sneak test: each die showing your chosen number is one fight round against a Nazi Soldier. If you are not KO\'d, the danger is overcome.',
      back: { name: 'Caught in the Light', keywords: 'Cliffhanger, Nazi, Fight', glory: 4, icon: 'pistol-gun',
        flavour: '"Halt! Hands where I can see them!"', tests: [], testJoin: 'or',
        fight: { mode: 'stats', name: 'Alpine Patrol', dice: 5, wounds: 4, escape: { skill: 'agility', target: 5, succ: 2 }, extra: 'Defeat it for 4 Glory.' },
        text: 'Defeat or escape the patrol to overcome this cliffhanger.' } }),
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
      tests: [{ skill: 'cunning', target: 6, succ: 1 }], testJoin: 'or', fight: { mode: 'draw', deck: 'Enemies', extra: 'Defeat it to pass.' },
      text: '**Hong Kong only.** Pass: take this card and **Tenzin Dorje** joins you.',
      flavour: 'Crowe\'s guide is drinking away his advance in a back room.' }),
    /* Act II and III treasures */
    mk('artifact', { name: 'The Crowe Journal', fortune: '3', icon: 'spell-book', marks: ['relic'],
      text: 'Reveals the Shambhala Gate. While you carry it, re-roll 1 die on each Lore test.' }),
    mk('adventure', { name: 'of the Last Camp', danger: 4, icon: 'mountain-climbing', marks: ['fate'],
      flavour: 'Torn tents, a cold stove and a trail of boot prints leading up into the cloud.',
      text: '**Special Adventure Rules** – Draw dangers from the Mountain deck. Thin air: heroes roll 1 less Combat die here, in tests and fights.' }),
    mk('artifact', { name: 'The Eye of the Mountain', fortune: '3', icon: 'gems', marks: ['relic'], temple: true, templeFortune: 6,
      escape: { skill: 'agility', target: 5, succ: 2 } }),
    mk('adventure', { name: 'of the Shambhala Gate', danger: 3, icon: 'ancient-ruins', marks: ['myth', 'magik'],
      flavour: 'Carved doors in the ice, older than any monastery below. Somewhere behind them, something watches.',
      text: '**Special Adventure Rules** – Ilse Brandt is deployed here as soon as it is placed, but does not search in the next Villain phase. Draw from the Mountain deck while it lasts.' }),
    /* people */
    mk('ally', { name: 'Tenzin Dorje', keywords: 'Ally, Male, Guide', icon: 'mountain-climbing', bonuses: [{ skill: 'lore', value: 1 }, { skill: 'agility', value: 1 }],
      loyalty: 4, text: 'The hero with Tenzin ignores **Altitude** and the first Weather danger they draw each turn (discard it and draw again).',
      flavour: '"The mountain decides who comes home."' }),
    mk('ally', { name: 'Professor Harlan Crowe', keywords: 'Ally, Male, Scholar', icon: 'spell-book', bonuses: [{ skill: 'lore', value: 2 }],
      loyalty: 6, text: '**Injured:** the hero with Crowe moves 1 less space and rolls 1 less die on Agility tests. Crowe never leaves on a failed Loyalty test.',
      flavour: '"Took your time, didn\'t you?"' }),
    mk('villain', { name: 'Ilse Brandt', subtitle: 'The Ice Queen', icon: 'spy', emblem: 'eagle-emblem', keywords: 'Villain, Female, Nazi',
      search: 3, combat: 3, wounds: 6, defense: 1,
      abilities: [{ name: 'Alpine Hunter', text: 'Gains +1 Search dice in the Himalayas, including against Sneak tests.' }, { name: 'Cold-Blooded', text: 'A hero who fails a Sneak test against her also takes 1 wound (once per test).' }] }),
    /* events */
    mk('event', { name: 'Radio Message', keywords: 'Event', icon: 'compass', playImmediately: true, shuffle: true,
      text: 'Every hero who is not in a Cliffhanger may move 1 space towards the Himalayas for free (not into a Sea space that costs more than 1).', flavour: '"...Crowe here... the eye is real... send help..."' }),
    mk('villainEvent', { name: 'The Ahnenerbe Expedition', keywords: 'Villain Event, Nazi', icon: 'eagle-emblem', playImmediately: true,
      text: 'If Ilse Brandt is not on the board, deploy her to the Last Camp if it is in play. If not, deploy her as normal. Move the villain track 1.',
      flavour: '"The Reich will have its relic, Professor."' }),
    mk('location', { name: 'The Himalayas', icon: 'mountain-climbing', region: 'Asia', spaceType: 'Mountain',
      text: 'Acts II and III of the Crowe Expedition take place here. Keep this card beside the board.' })
  ];
  const adv = Object.assign(FG.newAdventure(), {
    title: 'The Crowe Expedition', tagline: 'Find the lost professor, climb to the roof of the world, and get the Eye of the Mountain home before the Nazis do.',
    author: 'Ivan and Claude', players: '1-4', modes: ['cooperative', 'solo'], length: '2 to 3 hours', difficulty: 'Hard',
    components: ['Base game', 'Cooperative rules'], coverIcon: 'mountain-climbing',
    storyAudio: 'community/the-crowe-expedition/the-crowe-expedition-story.mp3',
    story: 'Spring, 1936. Professor Harlan Crowe of the British Museum set out for the Himalayas to find a jewel the monks will only whisper about: the Eye of the Mountain, said to show its keeper every path a traveller might take. The abbot of the last monastery below the snows refused him a guide, and burned incense at the gate after he left. In April two of his porters stumbled back down. They would not say what they had seen, and neither would take his pay. Six weeks ago Crowe\'s radio went silent.\n\nLast night an operator in Bombay caught a single broken message. Crowe is alive, the Eye is real, and he needs help. Under the static, a second voice was counting slowly in Tibetan. Then the signal died. Somebody in Berlin was listening too. Ilse Brandt, the Ahnenerbe\'s most ruthless field agent, is already packing her furs. Her masters believe the Eye will show them every move their enemies will make.\n\nCrowe\'s trail starts in his study in London, runs through a radio shack in Bombay and a smoky teahouse in Hong Kong, and ends somewhere above the clouds, at a gate of carved ice older than any monastery. Find him, find the Eye, and bring them both home. The monks have a saying about that last part: the mountain decides who comes home.',
    setup: [
      'Set up a cooperative game as normal, using the **Nazis** as the vile organization. **Ilse Brandt** is one of the two Active Villains: draw the other one as normal and deploy him at setup. Put Ilse on her card, **Delayed** (figure lying down).',
      'Ignore the normal cooperative victory. Fortune still matters: the group needs it to fly.',
      'Mark **London**, **Bombay** and **Hong Kong** with a clue marker (any spare token). Put the three Clue cards (Crowe\'s Study, The Radio Shack, The Golden Lotus) next to the board, face up.',
      'Build the **Mountain deck**: shuffle the five Mountain dangers (Snow Blind, Yeti Tracks, Avalanche!, Rope Bridge, Searchlights) into a deck beside the board. Draw them the same way as normal dangers, so nobody sees a Cliffhanger side early.',
      'Set aside The Crowe Journal with "of the Last Camp", The Eye of the Mountain with "of the Shambhala Gate", **Tenzin Dorje** and **Professor Harlan Crowe**. Keep **The Himalayas** card beside the board; it is not shuffled into any deck.',
      'Shuffle **Radio Message** into the Event deck and **The Ahnenerbe Expedition** into the Villain Event deck.',
      'Place the 4 normal artifact adventures as usual. Heroes start in their starting cities.'
    ],
    rules: [
      { title: 'Act I: The trail', text: 'A hero in a city with a clue marker may **investigate** during their Adventure phase, after resolving the City card and instead of selling, buying or healing there. Take the test on that city\'s Clue card. Pass: take the card and its bonus, and remove the marker. Fail: nothing happens, try again next turn. Clue cards belong to the group: being KO\'d never affects them, and an Occupied city can still be investigated. When the group holds **2 Clue cards**, the trail is found: go to Act II at once.' },
      { title: 'Act II: The roof of the world', text: 'Place **The Crowe Journal** and **"of the Last Camp"** as an artifact adventure in **the Himalayas**. It does not count towards the 4 artifacts on the board, and Villains never deploy to it except through The Ahnenerbe Expedition. If a normal artifact is already in the Himalayas, discard it and replace it as normal. Remaining clues can still be collected for their bonus.' },
      { title: 'The Mountain deck', text: 'At the Last Camp and the Shambhala Gate, draw dangers from the Mountain deck. Discard them to their own pile and do not reshuffle it. When the Mountain deck runs out, draw from the normal danger deck.' },
      { title: 'Altitude', text: 'At the start of each Adventure phase, every hero in the Himalayas takes **1 wound** unless they pass an {agility} 4+ {x} test (no exerting) or have Tenzin Dorje with them.' },
      { title: 'Rescuing the professor', text: 'When the Last Camp is completed, the group chooses which hero takes the Crowe Journal and which takes **Professor Harlan Crowe**. Crowe counts against the Ally limit: a hero with no room discards an Ally first. If the hero with Crowe is KO\'d, Crowe stays in that space: mark it. Any hero who ends a move there may take him. If Crowe is left behind and a Nazi Villain or Soldier figure is in his space at the end of a Villain phase, **Crowe is captured** and the heroes lose. If a Villain recovers the Journal at the Last Camp, she takes Crowe with her: the heroes lose.' },
      { title: 'Act III: The Eye of the Mountain', text: 'The journal reveals where the Eye is kept. Place **The Eye of the Mountain** and **"of the Shambhala Gate"** as a temple adventure in **the Himalayas**, with the temple figure and 6 Fortune on the artifact card (4 with one hero). **Ilse Brandt** is deployed there at once, wherever she was, but does not search in the next Villain phase. The hero who takes the last Fortune takes the Eye (the temple treasure). If the hero carrying the Eye is KO\'d, do not roll for it: the Eye stays in that space (mark it with the temple figure). Any hero who ends a move there may take it. If a Nazi Villain or Soldier figure is there at the end of a Villain phase, the Nazis take it.' },
      { title: 'If the Gate collapses', text: 'The Shambhala Gate collapses like any temple: discard its remaining Fortune, and every hero there makes its Escape test. **The Eye is not lost.** If any hero escapes, the group chooses one of them to take it. If nobody escapes, the Eye stays in that space, marked with the temple figure: any hero who ends a move there may take it, and the Nazis take it if a Nazi Villain or Soldier figure is there at the end of a Villain phase. A Villain caught in the collapse takes D6 Hits and is removed as normal.' },
      { title: 'The pursuit', text: 'From the moment a hero holds the Eye, roll on the **Pursuit table** at the start of every Villain phase, before the villain event. The hero with the Eye cannot sell it.' },
      { title: 'Solo play', text: 'Use the Single Hero Solo Game rules. There is no Initiative phase, so roll on the Radio crackle table at the start of your Move phase. Only **1 Clue card** is needed to find the trail, and the temple holds 4 Fortune. Adventure special text is always used in this adventure.' }
    ],
    tables: [
      { title: 'Radio crackle (start of each Initiative phase in Acts I and II)', rows: [
        { roll: '1', title: 'Static', text: 'Nothing but hiss. Nothing happens.' },
        { roll: '2', title: 'Storm warning', text: 'Every hero in a space with the Mountains terrain icon takes 1 wound.' },
        { roll: '3', title: 'Intercepted', text: 'Berlin hears it too. Move the villain track 1.' },
        { roll: '4', title: 'A familiar voice', text: 'One hero of your choice draws an Event card.' },
        { roll: '5', title: 'Bearings', text: 'One hero who is not in a Cliffhanger may move 1 space for free.' },
        { roll: '6', title: 'Clear signal', text: 'Look at the Danger sides of the top 3 Mountain cards and put them back in any order, without turning them over.' }] },
      { title: 'Pursuit table (every Villain phase once a hero holds the Eye)', rows: [
        { roll: '1-2', title: 'Nazi Soldiers', text: 'Place a Nazi Soldier in the space of the hero with the Eye. That hero fights it now.' },
        { roll: '3', title: 'Brandt closes in', text: 'Place Ilse Brandt in the space of the hero with the Eye, wherever she is, with her Bodyguards as normal. That hero fights her for one round, then return her to her card, Ready.' },
        { roll: '4', title: 'Avalanche', text: 'Each hero in a space with the Mountains terrain icon takes 1 wound unless they pass an {agility} 5+ {x} test.' },
        { roll: '5', title: 'Blizzard', text: 'Heroes in spaces with the Mountains terrain icon move 1 less space next Move phase.' },
        { roll: '6', title: 'Lucky break', text: 'The hero with the Eye draws an Event card.' }] }
    ],
    victory: 'The heroes win in the End phase when the hero carrying **the Eye of the Mountain** and the hero with **Professor Crowe** (they may be the same hero) are both in **London**.',
    defeat: 'The villain track reaches its target, **a Villain takes the last Fortune from the Eye or the Nazis take the Eye**, or **Professor Crowe is captured**.',
    notes: 'The adventure plays in three acts: a city-hopping hunt, a climb with its own danger deck, and a temple raid followed by a race home. Expect Act I to take about a third of the game.\n\nIf it runs long with 4 heroes, try starting with 1 clue already collected (the group chooses which).\n\nVersion 1.1 tightens the rules after a check against the Revised Edition rulebook: Ilse starts Delayed and searches with 3 dice, the professor is only captured when left behind, the Eye can no longer be lost on a KO, and the Rope Bridge cliffhanger is worth 4 Glory.\n\nVersion 1.2 closes gaps found once the expansion rulebooks were checked: what happens if the Shambhala Gate collapses, Radio crackle timing in the solo game, Ilse\'s Bodyguards on the Pursuit table, and two card lines that relied on keywords no official card uses (Clothes and Rope).\n\nVersion 1.3 renames Ilse Brandt\'s Ruthless ability to Cold-Blooded, because the official Colonel Stahl card already has a different ability called Ruthless.\n\nWritten by Ivan with help from Claude for the Fortune and Glory adventure workshop.',
    version: '1.3',
    playtest: { status: 'needs', feedback: 0, focus: [
      'Act I: is finding 2 of the 3 clues the right length, or does the hunt drag?',
      'The Mountain deck: are the five dangers too hard, too easy, or about right with Altitude?',
      'Professor Crowe: does the Injured rule make the trip home tense without feeling unfair?',
      'Pursuit table: does it keep pressure on during Act III? Any results that felt too harsh?',
      'Ilse Brandt at the Shambhala Gate: did the race for the temple coins feel close?',
      'The Shambhala Gate: did it collapse, and did the collapse rule feel fair?',
      'Game length for your player count, and whether the villain track ever felt out of reach.'] },
    cardIds: cards.map(c => c.id)
  });
  return { cards, adventure: adv };
};
