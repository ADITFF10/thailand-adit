import { CLUBS, LEAGUES, UCL_GROUPS_2025 } from '../data/clubs.js';

function roundRobin(teamIds) {
  const teams = [...teamIds];
  if (teams.length % 2) teams.push(null);
  const rounds = [];
  for (let r = 0; r < teams.length - 1; r++) {
    const matches = [];
    for (let i = 0; i < teams.length / 2; i++) {
      const home = teams[i];
      const away = teams[teams.length - 1 - i];
      if (home && away) matches.push([home, away]);
    }
    rounds.push(matches);
    teams.splice(1, 0, teams.pop());
  }
  return rounds;
}

export function generateSeasonFixtures() {
  const fixtures = [];
  let id = 1;
  const seasonStart = new Date('2025-08-01T00:00:00Z');

  for (const league of LEAGUES) {
    const teams = CLUBS.filter((c) => c.leagueId === league.id).map((c) => c.id);
    const rounds = roundRobin(teams);
    rounds.concat(rounds).forEach((round, rIdx) => {
      round.forEach(([a, b], mIdx) => {
        const reverse = rIdx >= rounds.length;
        const date = new Date(seasonStart);
        date.setUTCDate(date.getUTCDate() + (rIdx * 7) + (mIdx % 3));
        fixtures.push({
          id: `M${id++}`,
          competition: league.name,
          date: date.toISOString().slice(0, 10),
          homeClubId: reverse ? b : a,
          awayClubId: reverse ? a : b,
          played: false
        });
      });
    });
  }

  Object.entries(UCL_GROUPS_2025).forEach(([group, clubNames], gIdx) => {
    const ids = clubNames.map((name) => CLUBS.find((c) => c.name === name)?.id).filter(Boolean);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        [0, 1].forEach((leg) => {
          const date = new Date('2025-09-10T00:00:00Z');
          date.setUTCDate(date.getUTCDate() + (gIdx * 3) + ((i + j + leg) * 14));
          fixtures.push({
            id: `M${id++}`,
            competition: `UCL Group ${group}`,
            date: date.toISOString().slice(0, 10),
            homeClubId: leg === 0 ? ids[i] : ids[j],
            awayClubId: leg === 0 ? ids[j] : ids[i],
            played: false
          });
        });
      }
    }
  });
  return fixtures;
}
