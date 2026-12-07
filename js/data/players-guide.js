/* Community Players Guide (author unknown). The PDF is hosted unchanged in docs/. Page numbers are the guide's own. */
(function () {
  const FG = window.FG = window.FG || {};

  FG.PLAYERS_GUIDE = {
    file: 'docs/Fortune_and_Glory_Players_Guide_No_Background.pdf',
    cover: 'docs/players-guide-cover.jpg',
    pages: 30,
    size: '3.7 MB',
    contents: [
      { title: 'The game and its components', items: [
        ['Game overview, the board, land and city spaces', 4],
        ['Major and minor cities, ports and the Docks chart', 5],
        ['Sea spaces and terrain, including Deep Jungle exploration', 6]] },
      { title: 'Heroes', items: [
        ['All 12 heroes with notes on how to play them', 8]] },
      { title: 'Vile organizations and villains', items: [
        ['The Nazis, the War Zeppelin and Secret Bases', 13],
        ['The Mob', 15],
        ['The Order of the Crimson Hand', 17]] },
      { title: 'Playing the game', items: [
        ['Artifacts', 18],
        ['Competitive, cooperative and team play', 19],
        ['The game round, phase by phase', 20]] },
      { title: 'Illustrated example of play (cooperative, three heroes against the Crimson Hand)', items: [
        ['Setup: artifacts, the Vile Organization and villains', 21],
        ['Choosing heroes and Personal Missions', 24],
        ['Turn 1: initiative and movement', 25],
        ['Turn 1: adventures, with dice rolls and odds', 27],
        ['Turn 1: the Villain Phase', 28]] },
      { title: 'Appendices', items: [
        ['A: the author\'s house rules', 29],
        ['B: tables of every hero and villain', 30]] }
    ],
    checks: [
      'These agree with the Revised Edition rulebook and the official cards: the turn order, the Major City bonus, flight costs, Gear and Allies at 5 Glory, Deep Jungle exploration, how villains search and take wounds, Secret Bases and the Zeppelin, and the three-hero cooperative row (30 Fortune before the Villain Track reaches 15, two villains).',
      'Hero and villain stats for Li Mei Chen, Nigel Harrington, Mickey, Angelica and Tresa match the official cards. The other rows in the tables on pages 24 and 30 could not be checked against a card here, but the averages at the foot of each table add up.'
    ],
    cautions: [
      'It is written for a cooperative game with the Advanced Elements and four extras: Rise of the Crimson Hand, Treasure Hunters, Danger Pack 1 and Sands of Cairo. The Docks (page 5) come from Treasure Hunters, so not everything applies to a base box game.',
      'The turn table on page 20 is the cooperative turn. In the competitive game the Villain Phase has two steps (the Zeppelin moves, then Villains adventure) and no Villain Event is drawn.',
      'Dealing each player two heroes and letting them keep one (page 24) is presented as the author\'s own idea. The Revised Edition rulebook now uses it as standard.',
      'Appendix A holds the author\'s own house rules: heal 1 wound on a Sea Adventure roll of 2 or 3, and no selling in Berlin (Nazis) or Chicago (Mob), with +2 Fight Dice and +2 Wounds for their villains and enemies there. None of these are in the rulebook.',
      'Personal Missions, and spending 2 Glory in a city to swap one (pages 24 and 25), are in the community Complete Rulebook but not in the Revised Edition rulebook.',
      'Some names are spelled in more than one way (Li Mei, Le Mei and Li Lei Chen; Shelly and Shelley), and the hero and villain write-ups give the author\'s opinions, such as calling cooperative play the most enjoyable style.'
    ]
  };
})();
