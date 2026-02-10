import { pick } from '../utils/random.js';

function clubStrength(clubId, players, tactic = { style: 'balanced', pressing: 50 }) {
  const squad = players.filter((p) => p.clubId === clubId).sort((a, b) => b.overall - a.overall).slice(0, 14);
  const base = squad.reduce((acc, p) => acc + p.overall + (p.form * 2) + (p.morale / 10), 0) / (squad.length || 1);
  const tactical = tactic.style === 'attacking' ? 3 : tactic.style === 'defensive' ? 1 : 2;
  return base + tactical + tactic.pressing / 20;
}

function poissonGoals(rand, lambda) {
  let L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k += 1;
    p *= rand();
  } while (p > L && k < 9);
  return k - 1;
}

export function simulateMatch({ fixture, clubs, players, tactics, rand }) {
  const home = clubs.find((c) => c.id === fixture.homeClubId);
  const away = clubs.find((c) => c.id === fixture.awayClubId);
  const hPower = clubStrength(home.id, players, tactics[home.id]);
  const aPower = clubStrength(away.id, players, tactics[away.id]);
  const homeAdv = 4.5;
  const delta = (hPower + homeAdv - aPower) / 25;
  const homeGoals = Math.max(0, poissonGoals(rand, 1.2 + delta));
  const awayGoals = Math.max(0, poissonGoals(rand, 1.1 - delta));

  const hPool = players.filter((p) => p.clubId === home.id && ['ST', 'RW', 'LW', 'CAM', 'CM'].includes(p.position));
  const aPool = players.filter((p) => p.clubId === away.id && ['ST', 'RW', 'LW', 'CAM', 'CM'].includes(p.position));

  const goalScorers = [];
  const assists = [];
  for (let i = 0; i < homeGoals; i++) {
    goalScorers.push({ clubId: home.id, player: pick(rand, hPool).name });
    assists.push({ clubId: home.id, player: pick(rand, hPool).name });
  }
  for (let i = 0; i < awayGoals; i++) {
    goalScorers.push({ clubId: away.id, player: pick(rand, aPool).name });
    assists.push({ clubId: away.id, player: pick(rand, aPool).name });
  }

  const cards = [];
  const cardCount = Math.floor(rand() * 6);
  const cardPool = [...hPool, ...aPool];
  for (let i = 0; i < cardCount; i++) {
    cards.push({ player: pick(rand, cardPool).name, type: rand() > 0.88 ? 'red' : 'yellow' });
  }

  const possession = Math.max(30, Math.min(70, Math.round(50 + (hPower - aPower) / 2 + (rand() * 8 - 4))));
  const hShots = Math.max(homeGoals + 2, Math.round(8 + homeGoals * 2 + rand() * 6));
  const aShots = Math.max(awayGoals + 2, Math.round(7 + awayGoals * 2 + rand() * 6));

  return {
    homeGoals,
    awayGoals,
    goalScorers,
    assists,
    cards,
    substitutions: [
      `${home.name}: 3 changes`,
      `${away.name}: 3 changes`
    ],
    stats: {
      possessionHome: possession,
      shotsHome: hShots,
      shotsAway: aShots,
      shotsOnTargetHome: Math.min(hShots, Math.max(homeGoals, Math.round(hShots * 0.4))),
      shotsOnTargetAway: Math.min(aShots, Math.max(awayGoals, Math.round(aShots * 0.4))),
      xgHome: Number((homeGoals + rand() * 1.4 + 0.4).toFixed(2)),
      xgAway: Number((awayGoals + rand() * 1.3 + 0.3).toFixed(2))
    }
  };
}
