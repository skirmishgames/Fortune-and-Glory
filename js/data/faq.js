/* Frequently asked questions. Answers use **bold** and *italic*. Rules answers are summaries; the rulebook wins. */
window.FG = window.FG || {};
FG.FAQ = [
  { id: 'tests', title: 'Tests and dice', items: [
    { q: 'How do I pass a test?', a: 'Roll adventure dice equal to the skill named on the test. Every die at or above the target number is a success. **As long as a roll scores at least one success, roll all your dice again**, and keep going until a roll scores none. If your total successes reach the X marks, you pass.' },
    { q: 'Can extra dice be added after I roll?', a: 'Yes. Cards, abilities and anything that raises your skill can add dice after the roll, unless the card says otherwise.' },
    { q: 'When can I exert?', a: 'Only on **cliffhanger tests** and **escape tests**. Take 1 wound for each extra die, one at a time. You cannot knock yourself out by exerting, and the extra dice count for that roll only. In the cooperative game, heroes at the same adventure who are not taking the test may exert to add dice to any test.' },
    { q: 'What is a Deadly test?', a: 'You get **one roll only**: no rolling again on a success, so you need every success at once. You cannot exert normally, but you may **double-exert**: take 2 wounds for 1 extra die, as many times as you like.' },
    { q: 'What does "or" and "and" between two tests mean?', a: '**Or:** choose which test to take. **And:** you must pass both, in the order you choose. Any test on a danger or cliffhanger has all of that card\'s keywords.' },
    { q: 'How does a sneak test work?', a: 'Pick a number from 1 to 6, then roll dice equal to the Search value. If no die shows your number, you pass. **Each die showing it** means one fight round against whoever you were sneaking past. With several heroes, each picks their own number and one roll covers everyone.' },
    { q: 'How do I work out how hard a test is?', a: 'The roll-again rule makes tests easier than they look. The **Design guide** has a calculator with exact odds for any number of dice, target and successes.' }
  ] },
  { id: 'adventures', title: 'Adventures, dangers and cliffhangers', items: [
    { q: 'Can I look at the cliffhanger side of a danger?', a: 'No. Only flip the card when you fail the danger. Keep the deck facing one way, or draw from the bottom with dangers face down.' },
    { q: 'What happens when I fail a danger?', a: 'Your turn ends and the card flips to its cliffhanger. Dangers you beat this turn are discarded **without** their Glory. You cannot move away next turn (you still roll for movement and draw a free Event on a 1). In your next Adventure phase you must resolve the cliffhanger first; fail it and you are KO\'d.' },
    { q: 'Should I camp down or press on?', a: '**Camp down** ends your phase: collect the Glory for the dangers you beat this turn and fully heal. **Press on** draws the next danger right away, but Glory is only collected when you camp down, finish, or recover the artifact. Fail while pressing on and you lose that turn\'s Glory.' },
    { q: 'What if I leave an adventure halfway through?', a: 'You lose every danger marker (and exploration marker) you collected there. If you come back you start from the beginning. Being KO\'d has the same effect.' },
    { q: 'Two heroes are after the same artifact. Who goes first?', a: 'They are **racing**: they take turns drawing and facing one danger each. If you committed to pressing on and the other hero recovers the artifact first, you still have to complete the danger you drew.' },
    { q: 'A danger lets me fight instead. How does that work?', a: 'If you choose the fight, the danger counts as overcome if you **defeat or escape** the enemy. If you defeat it, take the enemy\'s Glory instead of the danger card\'s. If you escape, you gain no Glory.' },
    { q: 'How do deep jungle spaces work?', a: 'Before you can start the adventure, take an exploration marker and roll 1 die per marker you hold. Any 4, 5 or 6 finds it; otherwise your turn ends. Artifacts in deep jungle come with **2 extra Fortune**. Villains explore the same way.' },
    { q: 'How are temples different?', a: 'Each danger you overcome pays **1 Fortune** from the temple card, and whoever takes the last coin gets the temple figure (worth 3 Fortune). The danger value sets how many dice you roll for **collapse** each time someone goes to a cliffhanger. See the **Temples** quick reference sheet.' }
  ] },
  { id: 'fights', title: 'Fights, villains and getting knocked out', items: [
    { q: 'How does a fight round work?', a: 'You roll dice equal to your **Combat**, the enemy rolls its **Fight Dice**, at the same time. Each 4, 5 or 6 is a hit. Defense stops that many hits each time hits are taken, and every hit left is a wound. Keep fighting rounds until one side is defeated or someone escapes. The **Fighting** quick reference sheet shows it step by step.' },
    { q: 'When do I get the enemy\'s Glory?', a: 'As soon as it is defeated, **even if your hero is knocked out in the same round**. You get no Glory for an enemy you escape from.' },
    { q: 'Can I escape from a villain?', a: 'No. A fight with a villain is **one fight round** (more only if a failed sneak test calls for them), and you gain **1 Glory for each hit** you do to the villain, not for wounds.' },
    { q: 'I escaped from a henchman figure on the board. Now what?', a: 'The figure stays where it is and you must move to an adjacent space of your choice. Remember: moving into a henchman\'s space ends your move and starts a fight at once. There is never more than one henchman figure in a space.' },
    { q: 'What does Escorted mean?', a: 'Draw another enemy card and add it to the fight. Keep drawing while Escorted cards come up, until a normal enemy appears.' },
    { q: 'Several heroes are in the same fight. Who rolls?', a: 'They take turns fighting single rounds against the enemy, in an order they choose, until it is defeated or they are all KO\'d or have escaped. Each hero decides on their own whether to try to escape. Against a villain, each hero fights alone.' },
    { q: 'What do I lose when I am knocked out?', a: 'Lay your hero down in their **starting city**. Roll a die and discard that many in any mix of Gear, Allies, Glory and Fortune. Roll for each artifact you carry: on 1 to 3 it is lost. In the cooperative game you never lose Fortune this way. You also lose any danger and exploration markers. Your hero comes back fully healed in the End phase.' },
    { q: 'Do villains block my movement?', a: 'No. A villain can share a space with a hero without a fight starting. There is only one villain per space.' }
  ] },
  { id: 'cards', title: 'Cards, cities and equipment', items: [
    { q: 'How many Gear and Allies can I carry?', a: 'Up to **3 Gear** and **3 Allies**. If you ever have more, discard down straight away. A Common Item counts towards Gear or Allies depending on its **first keyword**.' },
    { q: 'What does Immobile mean on an ally?', a: 'The ally stays put and helps you from afar. It is not "with" your hero, but it still counts against your limit of 3.' },
    { q: 'How often can I use an Activate ability?', a: 'Once, then turn the card to show it is used. It readies again in the next Initiative phase. Other bonuses on the card still work while it is turned.' },
    { q: 'When can I play Event cards?', a: 'At any time unless the card says otherwise, and there is no hand limit. *Play immediately* cards are played as soon as you draw them. If two players want to play a card at once, turn order decides. A card cannot be cancelled once it has caused dice to be rolled or re-rolled.' },
    { q: 'What can I trade with other heroes?', a: 'Heroes in the same space during the Adventure phase can swap **Artifacts, Common Items, Gear and Allies**. You cannot trade Event cards, City cards or Glory.' },
    { q: 'What can I do in a city?', a: 'After resolving the City card: sell artifacts for their Fortune value and temple treasure for 3 (each +1 Fortune in a Major City), heal 1 wound per Glory, buy Gear and Allies for 5 Glory each, and buy Common Items at their price. Secret City cards (red !) go to your hand to play later.' },
    { q: 'How does flying work?', a: 'If you start your move in a city, or enter one, you can stop and fly to any other city: **2 Fortune** to a Major City, **3 Fortune** to a Minor City. Only the destination matters, and the flight costs no movement.' },
    { q: 'What is the circular arrow icon on some cards?', a: 'The shuffle icon. When that card is discarded, shuffle its deck\'s discard pile back into the deck.' }
  ] },
  { id: 'winning', title: 'Winning and the villains', items: [
    { q: 'How do I win the competitive game?', a: 'Be in your **starting city with at least 15 Fortune** during the End phase. If more than one hero qualifies, the most Fortune wins, with Glory breaking ties.' },
    { q: 'How do we win the cooperative game?', a: 'The heroes win the moment their **combined Fortune** reaches the target for your player count (on the setup chart). You do not need to return to a starting city. The villains win if the villain track reaches its target first.' },
    { q: 'What moves the villain track?', a: '**+2** when the villains recover an artifact, **+1** for every 3 Fortune they collect, **+1** if a henchman has to be placed where one already is (or none are left), plus anything cards tell you. The **Villain phase** quick reference sheet covers the rest.' }
  ] },
  { id: 'workshop', title: 'Using the workshop', items: [
    { q: 'Is this site official?', a: 'No. It is a free fan project and is not affiliated with or endorsed by Flying Frog Productions. Fan-made cards are not official game content.' },
    { q: 'Where is my work saved?', a: 'In your browser, on this device only. Nothing is uploaded unless you submit it. Clearing your browser data or using a private window can delete it, so use **Download backup** on the Home page now and then. The same file moves your work to another device through **Restore or import a file**.' },
    { q: 'Why does my printed card come out the wrong size?', a: 'Print at **100% or "actual size"**. "Fit to page" shrinks everything. Cards print at 63.5 by 88.9 mm, the same as the game, so they fit standard sleeves.' },
    { q: 'How do I print the backs?', a: 'Leave **Include backs** ticked. Print double-sided and flip on the **long edge**; the back pages are mirrored so each back lands behind its front. If your printer shifts the backs, print fronts only and glue them to a back sheet, or use opaque sleeves.' },
    { q: 'Can I use my own card backs?', a: 'Yes. Under **Cards**, open "Card backs used when printing" to replace the back for a whole deck. Each card also has its own optional back picture.' },
    { q: 'What paper should I use?', a: 'Card stock around 200 to 250 gsm works well on a home printer, or print on plain paper and sleeve the cards in front of an old card. A paper trimmer gives cleaner edges than scissors; the crop marks line up for one cut between two cards.' },
    { q: 'My picture looks blurry when printed.', a: 'Use a picture at least **900 pixels wide** for a card, and wider for hero sheets. Pictures are shrunk to 1600 pixels when uploaded, which is plenty for printing.' },
    { q: 'Which pictures can I use?', a: 'Your own photos and artwork, public domain pictures, or pictures you have permission to use. If you plan to submit your work, do not reuse the illustrations from official cards.' },
    { q: 'Can I change a fan-made adventure?', a: 'Yes. Open it under **Fan-made** and press **Add to my workshop**. It is copied into your workshop and you can edit it like your own. Please keep the original designer\'s credit if you share it.' },
    { q: 'How do I share my adventure or cards?', a: 'Use **Export** to make a file anyone can import, or the **Submit** page to send it in for the Fan-made section. Submissions go by email to skirmishgames.app@gmail.com and are reviewed by hand.' },
    { q: 'Does it work on my phone?', a: 'Yes. Everything, including printing, works in a phone browser. The quick reference sheets keep their printed layout, so scroll sideways or pinch to zoom.' },
    { q: 'I found a mistake or have an idea.', a: 'Email **skirmishgames.app@gmail.com**. Rules mistakes on the reference sheets are especially welcome.' }
  ] }
];
