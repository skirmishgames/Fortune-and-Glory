/* Table tips and house rules. Checked against the Revised Edition rulebook; "Official" marks the rulebook's own optional rules. */
window.FG = window.FG || {};

FG.TIPS = [
  { id: 'story', title: 'Play it like a movie', blurb: 'No rule changes. These make every turn feel like a scene from a cliffhanger serial.', items: [
    { id: 'narrator', title: 'The narrator reads your danger', modes: ['any'], goals: ['story'], source: 'Workshop',
      why: 'Drawing a card and reading it to yourself turns a pulp adventure into bookkeeping, and everyone else stops paying attention.',
      rule: 'When a hero draws a Danger, City card or Enemy, the player on their **right** draws it instead and reads it aloud like a narrator: the title, then the flavour text, then a sentence of their own about what the hero sees. Only then do they reveal the test.\n\nThe narrator keeps the card turned so nobody sees the Cliffhanger side. If the hero fails, the narrator flips it and reads the Cliffhanger as the end of the episode, finishing with **"To be continued..."**',
      watch: 'Keep it short. One or two sentences per card keeps the game moving. Shy players can just read the card text.' },
    { id: 'describe', title: 'Tell us how you did it', modes: ['any'], goals: ['story'], source: 'Workshop',
      why: 'A pass is just dice unless someone says what happened.',
      rule: 'After passing a test or winning a fight, the hero\'s player describes in one sentence how they pulled it off, using the dice as a guide: a roll with lots of rerolls is a close shave, a single big roll is pure style.',
      watch: 'Optional reward: once per round, the table votes for the best line and that hero gains **1 Glory**. Skip the reward if it slows things down.' },
    { id: 'previously', title: '"Previously, on Fortune and Glory..."', modes: ['any'], goals: ['story'], source: 'Workshop',
      why: 'Long games lose the thread, and players forget who is chasing what.',
      rule: 'In each Initiative phase, the First Player gives a one-line recap of the last round, in the voice of a newsreel announcer.',
      watch: 'Especially good when a game runs over two evenings: do a longer recap when you set up again.' },
    { id: 'titles', title: 'Name every episode', modes: ['any'], goals: ['story'], source: 'Workshop',
      why: 'Artifact and Adventure cards are built to be read together, and they make great serial titles.',
      rule: 'When an artifact adventure is placed, read its full name aloud with the location: "**The Golden Monkey of the Forbidden Temple**, in the Amazon Jungle!" The hero who recovers it gets to name the next round\'s episode.',
      watch: 'Nothing to watch. It is free.' },
    { id: 'voices', title: 'Somebody plays the villain', modes: ['coop'], goals: ['story'], source: 'Workshop',
      why: 'In the cooperative game the villains have no voice, so they feel like a timer, not a threat.',
      rule: 'The hero furthest from a Villain voices them: their taunts when they deploy, their threats in a fight, and their fury when they are KO\'d. Read Villain Events in that voice too.',
      watch: 'Rotate it each round so nobody gets stuck being the bad guy all night.' },
    { id: 'soundtrack', title: 'Set the scene', modes: ['any'], goals: ['story'], source: 'Workshop',
      why: 'Atmosphere costs nothing and does half the work.',
      rule: 'Play an adventure film score quietly in the background, and turn it up for the final race home. Dim the lights for temple raids if you are feeling theatrical.',
      watch: 'Keep the volume low enough to hear the narrator.' }
  ] },
  { id: 'faster', title: 'Faster games', blurb: 'For when a four-player game is heading past three hours.', items: [
    { id: 'fixed-move', title: 'Fixed movement of 4', modes: ['any'], goals: ['faster'], source: 'Official',
      why: 'Rolling 1s and 2s strands heroes in expensive Sea spaces for turns at a time.',
      rule: 'Before rolling for movement, each hero chooses: move a **flat 4 spaces** (Sea spaces still cost their printed amount), or roll a die as normal. If they roll a 1 or 2, they draw a free Event card. A hero in a Cliffhanger cannot move at all and so cannot roll for the Event.',
      watch: 'This is the rulebook\'s own optional rule, so it is the cleanest fix. Agree on it before the game starts.' },
    { id: 'move-floor', title: 'Minimum movement of 3', modes: ['any'], goals: ['faster'], source: 'Community',
      why: 'The same problem as above, for groups who like rolling.',
      rule: 'Roll for movement as normal, but treat a 1 or 2 as a **3**. A natural 1 still draws a free Event card.',
      watch: 'Use this or fixed movement, not both. Fixed movement is better tested.' },
    { id: 'lower-target', title: 'A lower Fortune target', modes: ['competitive'], goals: ['faster'], source: 'Community',
      why: 'Reaching 15 Fortune and getting home can take the last hour on its own.',
      rule: 'Win with **12 Fortune** with 2 or 3 heroes, or **10 Fortune** with 4 or more. You still have to be in your Starting City during the End phase.',
      watch: 'Some groups also drop the trip home and let a hero win the moment they reach the target. That is quicker, but it removes the race home and the chance for others to stop the leader, which is half the drama. Try the lower target first.' },
    { id: 'whole-turns', title: 'Whole turns, one hero at a time', modes: ['competitive'], goals: ['faster'], source: 'Community',
      why: 'With 5 or more players, waiting for everyone to move and then everyone to adventure creates long gaps.',
      rule: 'Each hero takes their Move phase and Adventure phase together before the next player goes. Initiative, Villain and End phases stay as normal.',
      watch: 'This removes racing: the rules have every hero move first so two heroes can reach the same artifact and race for it. Only use it with 5 or more players, and never in the cooperative game, where heroes need to arrive together.' },
    { id: 'hand-limit', title: 'Event hand limit', modes: ['competitive'], goals: ['faster'], source: 'Community',
      why: 'There is no hand limit, so players hoard Events and dump five of them on whoever heads home first. The endgame can stall for an hour.',
      rule: 'Each player may hold at most **4 Event cards** (3 for a sharper game). At the end of your turn, play or discard down to the limit.',
      watch: 'Secret City cards count towards the limit.' }
  ] },
  { id: 'start', title: 'A smoother start', blurb: 'Heroes are fragile in the first few rounds. These help without breaking anything.', items: [
    { id: 'head-start', title: 'Heroic head start', modes: ['any'], goals: ['easier'], source: 'Community',
      why: 'The first three rounds can feel like waiting for enough Glory to survive a basic Danger.',
      rule: 'At setup, every hero gains **5 Glory** and chooses **1 Common Item** costing 3 Glory or less.',
      watch: 'Do not combine with drafting at setup. One bonus is enough.' },
    { id: 'draft', title: 'Draw 3, keep 1', modes: ['any'], goals: ['easier'], source: 'Community',
      why: 'Spending 5 Glory on a blind draw that does nothing for your hero is the most common complaint about the economy.',
      rule: 'When a hero buys Gear or an Ally, draw **3 cards**, keep 1 and discard the other 2.',
      watch: 'Optional market row: keep 3 Gear and 3 Allies face up. A hero may buy one of those or blind-draw from the deck. Refill empty slots straight away.' },
    { id: 'home-bonus', title: 'Selling at home', modes: ['competitive'], goals: ['easier', 'story'], source: 'Community',
      why: 'Heroes rarely have a reason to visit their Starting City before the endgame.',
      rule: 'When a hero sells an Artifact in their own **Starting City**, they also gain **D6 Glory**.',
      watch: 'Stacks with the normal +1 Fortune for a Major City.' },
    { id: 'trade-glory', title: 'Pooling Glory', modes: ['coop'], goals: ['easier'], source: 'Community',
      why: 'Heroes in the same space can already trade Artifacts, Common Items, Gear and Allies in the Adventure phase, but not Glory, so a broke hero can be stuck next to a rich one.',
      rule: 'In the cooperative game, heroes in the same space may also give each other **Glory** when they trade.',
      watch: 'Glory still cannot be traded in the competitive game.' },
    { id: 'major-minor', title: 'Big cities matter more', modes: ['competitive'], goals: ['story'], source: 'Community',
      why: 'Major and Minor Cities already differ (Major Cities pay +1 Fortune for Artifacts and cost less to fly to), but some groups want a sharper difference.',
      rule: 'Artifacts may only be sold in **Major Cities** and Starting Cities. If you also use Draw 3, keep 1, the draft is only available there too.',
      watch: 'This adds travel and makes the game longer. Do not use it with the faster-game rules.' }
  ] },
  { id: 'harder', title: 'Tougher cooperative and solo games', blurb: 'For groups who beat the vile organization too easily.', items: [
    { id: 'bounty', title: 'Villain bounties', modes: ['coop'], goals: ['harder', 'story'], source: 'Community',
      why: 'Heroes tend to ignore deployed Villains and rush the artifacts instead.',
      rule: 'In each End phase, place **1 Glory** (2 for a stronger pull) on the card of every Villain deployed on the board. The hero who KOs that Villain takes it all.',
      watch: 'This makes the game easier on Glory but pulls heroes into risky fights, so it balances out.' },
    { id: 'veterans', title: 'Veteran henchmen', modes: ['coop'], goals: ['harder'], source: 'Community',
      why: 'Henchmen figures become a speed bump once heroes have two or three pieces of Gear.',
      rule: 'The rulebook has this as an optional rule for Nazi Soldier figures. Extend it to any henchman figure (Nazi Soldier, Mobster or Acolyte): when a hero fights one, draw from the matching Enemies cards for that organization and use that card\'s stats and abilities instead.',
      watch: 'Glory for the fight comes from the drawn card.' },
    { id: 'ambush', title: 'Villain ambush', modes: ['coop'], goals: ['harder', 'story'], source: 'Community',
      why: 'Villains only matter when you reach their artifact.',
      rule: 'When a hero rolls a 1 in a Land or Sea space without an artifact and would draw an Enemies card, if a Villain figure is within **3 spaces**, that Villain moves into the hero\'s space instead and they fight one round, as with any fight against a Villain. Then return the Villain to their artifact.',
      watch: 'Hard on solo heroes. Try it with 2 or more heroes first.' },
    { id: 'zeppelin', title: 'Zeppelin tie-breaks', modes: ['coop'], goals: ['harder'], source: 'Community',
      why: 'When several equally short routes exist, players naturally pick the kind one.',
      rule: 'When the Zeppelin\'s record sheet leaves a choice, it takes the **shortest legal path**. If two destinations are equally close, it heads for the one with the **highest Fortune**.',
      watch: 'Only for choices the record sheet leaves open. Never override what the sheet says.' }
  ] },
  { id: 'friendly', title: 'Friendlier competition', blurb: 'For groups who like the race but not the backstabbing.', items: [
    { id: 'protected', title: 'Protected artifacts', modes: ['competitive'], goals: ['easier'], source: 'Community',
      why: 'Losing a hard-won artifact to one card just before selling it can reset a player\'s game and add an hour.',
      rule: 'Cards and effects cannot take an Artifact a hero is carrying. They may target Glory, Gear, Allies or Common Items instead. Artifacts are still lost to the KO roll as normal.',
      watch: 'Pair it with the Event hand limit for a game with a lot less take-that.' }
  ] }
];

FG.TIPS_PRESETS = [
  { title: 'Fast and cinematic', who: 'Competitive, 4 or more players, about 2 hours', ids: ['narrator', 'titles', 'fixed-move', 'lower-target', 'draft', 'head-start', 'hand-limit'] },
  { title: 'Director\'s cut', who: 'Competitive, 3 or 4 players, the full experience with less frustration', ids: ['narrator', 'describe', 'fixed-move', 'draft', 'home-bonus', 'hand-limit', 'protected'] },
  { title: 'Against the odds', who: 'Cooperative or solo, for groups who want a fight', ids: ['voices', 'previously', 'head-start', 'draft', 'trade-glory', 'bounty', 'veterans', 'ambush'] }
];

/* Common house rules that fix things the rules already handle. */
FG.TIPS_MYTHS = [
  { q: 'Give each hero a secret goal of their own', a: 'The **Treasure Hunters** expansion has this: a 20-card **Personal Missions** deck. Each hero draws 2 at the start and keeps 1. Finishing one pays a reward, and a hero can pay 2 Glory in a city to swap their mission for a new one.' },
  { q: 'Make port cities more dangerous and more interesting', a: 'Also in **Treasure Hunters**: a face-down **Docks** marker on every Port City. A hero can investigate it after the City card. Results run from being shanghaied to free travel, Event cards and a stolen Temple Treasure.' },
  { q: 'Give the big cities their own flavour', a: '**Rise of the Crimson Hand** adds **Major City Epic Events**. Draw *Just Another Day in the City* in a Major City and you roll a D6 on that city\'s own chart.' },
  { q: 'Cap cliffhanger chains so a hero is not KO\'d in one turn', a: 'Not needed. When you fail a Danger your turn ends at once on the Cliffhanger, and you only resolve it at the start of your next Adventure phase. You never draw another Danger after failing one.' },
  { q: 'Let players pick the Common Item they want', a: 'Already the rule. Common Items are a face-up stack: you choose the card you want and pay its cost.' },
  { q: 'Allow trading between heroes in the same space', a: 'Already the rule. Heroes in the same space in the Adventure phase may trade Artifacts, Common Items, Gear and Allies. Only Glory, Events and City cards cannot be traded (see Pooling Glory above for co-op).' },
  { q: 'Flat movement instead of rolling', a: 'Already an optional rule in the rulebook: see Fixed movement of 4.' }
];
