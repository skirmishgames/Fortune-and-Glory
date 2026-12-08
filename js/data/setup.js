/* Setup guide data: one entry per way to play. Sources: Revised Edition rulebook (pp. 2, 10 to 12, 26 to 29), the official Vile Organization cards, and the Rise of the Crimson Hand and Treasure Hunters rulebooks. */
(function () {
  const FG = window.FG = window.FG || {};

  /* shared steps, in the order the rulebook lists them */
  const BOARD = { t: 'Unfold the board', d: 'Put it in the middle of a large table where everyone can reach it.' };
  const DECKS = { t: 'Shuffle and place the card decks', d: 'Separate the card decks and shuffle each one. The **Common Items** are a face-up stack, so do not shuffle them. Place the decks around the board as in the rulebook diagram.' };
  const COUNTERS = { t: 'Prepare counters, dice and figures', d: 'Put the Fortune coins, Glory coins, Wound markers, counters and Enemy figures where everyone can reach them. Hand out the dice.' };
  const HEROES = { t: 'Choose heroes', d: 'Shuffle the Hero sheets. Each player draws **2** at random and keeps **1**. Return the spare, and later return all unused heroes to the box. Take the matching figure and put it in your **Starting City** (printed top right of the sheet). Some heroes start with free cards or bonuses.' };
  const DANGERS = { t: 'Prepare the Dangers deck', d: 'Shuffle it and put it within reach. It is double-sided, so always draw from the **bottom or middle** and make sure the **Danger** side is face up as it comes into play.' };
  const ARTIFACTS = { t: 'Place 4 starting artifacts', d: 'Draw an **Artifact** card and an **Adventure** card and nest them along the top of the board (for example "The Spear" "of Hades"). Draw a **Location** card for where it is. Pick a pair of coloured skull markers: one on the artifact, the matching one on the board in that Location. Repeat until **4** artifacts are out. Never put two artifacts in one Space: if the Location already has one, re-draw it.' };
  const TRACK = { t: 'Set up the Villain Track', d: 'Put the **Villain Track** on the table with its marker at **0**.' };
  const ORG = { t: 'Choose the Vile Organization', d: 'Pick one or decide at random. Put its **Record Sheet** and its **Outpost/Tactics chart** near the Villain Track where everyone can see them. The **Villain Event deck** is used only in this mode.' };
  const VCARDS = { t: 'Draw the Active Villains', d: 'Shuffle that organization\'s Villain cards and draw them one at a time into a row, left to right, near its Record Sheet. These are the **Active Villains**. Draw **2 or 3**, as the victory chart shows for your number of heroes.' };
  const VFIG = { t: 'Place the Villain figures', d: '**First** Active Villain (far left): deploy its figure to the Space of the artifact adventure with the **highest Fortune value**. Tie: the one with the lowest danger value. Still tied: the heroes choose.\n**Second** Villain: stand its figure on its card (**Ready**).\n**Third** Villain, if used: lay its figure on its side on its card (**Delayed**).' };
  const OUTPOST = { t: 'Place the starting outpost', d: 'Each organization starts with one outpost on the board. What it is and where it goes is in the table below.' };
  const ZEP = { t: 'Place the Zeppelin', d: 'Put the **Zeppelin** figure in a **Random Location** (draw a Location card). Use the **Zeppelin** side of its record sheet. The **War Zeppelin** side is only for co-op against the Nazis.' };

  FG.SETUP = {
    modes: [
      { id: 'competitive', title: 'Competitive', who: '2 to 5 players',
        goal: 'Be the first hero with **15 Fortune** who is back in their **Starting City** during an End phase. If two heroes qualify together, the most Fortune wins, then the most Glory.',
        facts: [['Players', '2 to 5 (use Team from 6)'], ['Win', '15 Fortune + in your Starting City at the End phase'], ['Villains', 'Only the Zeppelin, no vile organization'], ['Fortune lost when KO\'d', 'Yes']],
        steps: [BOARD, DECKS, COUNTERS, HEROES, DANGERS, ARTIFACTS, ZEP],
        notes: ['The Villain Track, Villain Event deck and Vile Organization are not used.', 'Villains only appear when a card calls for a Random Villain, so the main race is against the other heroes.', 'To make the game faster, friendlier or tougher, see the **Tips** page.'] },
      { id: 'team', title: 'Team competitive', who: '6 or more players',
        goal: 'Each **team** races for a combined Fortune total of **10 per hero on the team** (a team of 3 needs 30). Then **all** the team\'s heroes must be in **any** of their Starting Cities during an End phase.',
        facts: [['Players', '6 or more (teams of 2, 3 or 4)'], ['Win', '10 Fortune per hero, all team heroes in a Starting City'], ['Fortune', 'One shared pile per team'], ['Fortune lost when KO\'d', 'No']],
        steps: [{ t: 'Form the teams', d: 'Make evenly matched teams of **2, 3 or 4**. Choose or pick at random. Teammates should sit side by side. With an uneven number of players, one player runs **2 heroes** so the heroes split evenly (4, 6 or 8 heroes).' }, BOARD, DECKS, COUNTERS, HEROES, DANGERS, ARTIFACTS, ZEP,
          { t: 'Make a shared Fortune pile per team', d: 'Any teammate may spend or lose Fortune from the team pile. **Glory** stays individual.' }],
        notes: ['Initiative: every player on a team rolls one die and the team adds them up. The highest team is the **First Team**, and play goes clockwise by team. A single 1 still gives that player a free Event card.', 'A team\'s heroes move at the same time in the Move phase and choose their own order for the Adventure phase.', 'Teammates at the same artifact adventure each get the **full Glory** for a danger overcome or an enemy defeated. Heroes do not lose Fortune when KO\'d.'] },
      { id: 'coop', title: 'Cooperative', who: '2 to 8 players',
        goal: 'The heroes win the moment their **combined Fortune** reaches the target for their player count. They do **not** need to go home. They lose if the **Villain Track** reaches its target first.',
        facts: [['Players', '2 to 8 (over 4 or 5 runs long)'], ['Win', 'Combined Fortune reaches the target (see chart)'], ['Lose', 'Villain Track reaches its target'], ['Fortune lost when KO\'d', 'No, and Fortune is one shared pile']],
        steps: [BOARD, DECKS, COUNTERS, HEROES, TRACK, ORG, VCARDS, DANGERS, ARTIFACTS, VFIG, OUTPOST],
        chart: true, orgs: true,
        notes: ['Glory is kept individually. Heroes working together each get the **full Glory** for what they overcome.', 'The Villain Event deck is used: the first step of each Villain phase is to draw one and read it aloud.', 'Plan together at the start of every round: who goes after which artifact, who teams up, who covers ground against the villains.'] },
      { id: 'solo-multi', title: 'Solo, several heroes', who: '1 player, 2 or more heroes',
        goal: 'It plays exactly like the **cooperative** game for that number of heroes. One difference: all the heroes **share a single hand** of Event cards (and any Secret City cards).',
        facts: [['Players', '1 player, 2 or more heroes'], ['Win', 'Combined Fortune target for the number of heroes (see chart)'], ['Hand', 'One shared hand of Event and Secret City cards'], ['Fortune lost when KO\'d', 'No']],
        steps: [BOARD, DECKS, COUNTERS, HEROES, TRACK, ORG, VCARDS, DANGERS, ARTIFACTS, VFIG, OUTPOST],
        chart: true, orgs: true,
        notes: ['Use the chart row for the **number of heroes**, not players.'] },
      { id: 'solo-one', title: 'Solo, one hero', who: '1 player, 1 hero',
        goal: 'Use the cooperative game with a few changes. Collect **15 Fortune** before the Villain Track reaches **20**. You do **not** need to return to your Starting City.',
        facts: [['Players', '1 player, 1 hero'], ['Win', '15 Fortune anywhere'], ['Villains', '2 villains, Villain Track to 20'], ['Fortune lost when KO\'d', 'No']],
        steps: [BOARD, DECKS, COUNTERS, { t: 'Choose your hero', d: 'Draw **2** Hero sheets, keep **1** and return the rest. Take the figure and put it in its **Starting City**.' }, TRACK, ORG, { t: 'Draw 2 Active Villains', d: 'Draw **2** of that organization\'s Villains (never 3). Place the figures as in co-op: the first deployed, the second **Ready**.' }, DANGERS, ARTIFACTS, VFIG, OUTPOST],
        orgs: true,
        notes: ['**No Initiative phase.** Everything that would happen then (like readying Activated cards) happens at the start of your Move phase.', '**Movement:** roll **2 dice** and choose which to use. A free **Event** card if **any doubles** are rolled or you choose a **1** (double 1s give two). Choosing a 1 or any doubles also triggers everything else that a roll of 1 triggers, once.', '**Harder:** the villains win at **15** on the track, or you need **20 Fortune**, or both.'] }
    ],
    chartRows: [[1, 15, 2, 20], [2, 20, 2, 15], [3, 30, 2, 15], [4, 40, 2, 15], [5, 45, 3, 20], [6, 50, 3, 20], [7, 55, 3, 20], [8, 60, 3, 20]],
    orgsTable: [
      { org: 'The Mob', start: '**Mob HQ** in **Chicago**, and one **Hideout** in a Random City.', pool: '8 Mobster Thugs' },
      { org: 'Order of the Crimson Hand', start: 'One **Dark Sanctuary** in a Random Location.', pool: '8 Acolytes' },
      { org: 'The Nazis', start: 'One **Secret Base**, a **Nazi Soldier** figure and the **War Zeppelin**, all together in one Random Location.', pool: '16 Nazi Soldiers' }
    ],
    expansions: [
      ['Personal Missions (Treasure Hunters)', 'After choosing heroes, each player draws **2** Personal Mission cards, keeps **1** and discards the other.'],
      ['The Docks (Treasure Hunters)', 'Put all the **Docks markers** in an opaque cup, mix them, and place **1** face down, unseen, in each **Port City**.'],
      ['Extra Minor City markers (Treasure Hunters)', 'If everyone agrees, place extra Minor Cities on the board before the game starts. One side is a Minor City, the other a Minor **Port** City. They have no special rules.'],
      ['Major City Epic Events (Rise of the Crimson Hand)', 'Nothing to place. Keep the epic events sheets from the **Quick reference** at hand.'],
      ['Deadly tests (Danger Pack #1 and Rise of the Crimson Hand)', 'Agree before you start. If you leave them out, treat every Deadly test as a normal test.']
    ],
    options: [
      ['Vile Organization in the competitive game (advanced)', 'For an exciting but complex game, add an organization and its villains to the competitive game. Use the **total number of heroes** to read the villains and track from the chart. Only if everyone knows the game well.'],
      ['Advanced Nazi figures', 'Whenever a hero fights a Nazi Soldier figure, draw a **Nazi Enemies** card to see what is fought, instead of always fighting Nazi Soldiers.'],
      ['Scaling the target', 'Change the Fortune a hero or team needs, for example **20 or 25** instead of 15. It lessens lucky breaks but lengthens the game. In co-op you can also move the Villain Track target. The track runs to **30**.']
    ]
  };
})();
