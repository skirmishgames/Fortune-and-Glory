/* Box and mode lists, and the blank adventure. The first-visit sample is community/the-crowe-expedition. */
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
