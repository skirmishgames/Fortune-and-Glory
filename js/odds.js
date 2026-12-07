/* Exact odds for Fortune and Glory style tests: roll N dice, count dice at or above the target,
   keep rolling while each roll scores at least one success, pass once the total reaches the goal.
   Deadly tests allow a single roll only. */
(function () {
  const O = FG.odds = {};
  const binom = (n, p) => {
    const out = []; let c = 1;
    for (let k = 0; k <= n; k++) { out.push(c * Math.pow(p, k) * Math.pow(1 - p, n - k)); c = c * (n - k) / (k + 1); }
    return out;
  };
  O.pass = (dice, target, need) => {
    if (need <= 0) return 1; if (dice <= 0) return 0;
    const p = Math.max(0, Math.min(1, (7 - target) / 6)); const b = binom(dice, p);
    const f = new Array(need + dice + 1).fill(1);
    for (let s = need - 1; s >= 0; s--) { let v = 0; for (let j = 1; j <= dice; j++) v += b[j] * (s + j >= need ? 1 : f[s + j]); f[s] = v; }
    return f[0];
  };
  /* Deadly test (red marks): one roll only, so every success must come on the same roll. */
  O.passDeadly = (dice, target, need) => {
    if (need <= 0) return 1; if (dice <= 0) return 0;
    const p = Math.max(0, Math.min(1, (7 - target) / 6)); const b = binom(dice, p);
    let v = 0; for (let j = need; j <= dice; j++) v += b[j]; return v;
  };
  /* Sneak test: fail if any of N dice shows the chosen number. */
  O.sneak = (search) => Math.pow(5 / 6, search);
  /* Rough Glory suggestion from the pass chance of an average hero (3 dice). */
  O.glory = (p) => p >= 0.85 ? 1 : p >= 0.7 ? 2 : p >= 0.5 ? 3 : p >= 0.3 ? 4 : 5;
  O.pct = (p) => (p >= 0.995 ? '>99' : p < 0.005 ? '<1' : Math.round(p * 100)) + '%';
})();
