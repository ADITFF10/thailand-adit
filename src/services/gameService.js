import { CLUBS, LEAGUES, UCL_GROUPS_2025 } from '../data/clubs.js';
import { generatePlayers } from '../data/players.js';
import { generateSeasonFixtures } from '../core/fixtures.js';
import { simulateMatch } from '../core/simulation.js';
import { generateTransferOffer, respondToOffer } from '../core/transfers.js';
import { loadDB, saveDB } from './storage.js';
import { seededRandom } from '../utils/random.js';

function initTables() {
  const tables = {};
  LEAGUES.forEach((league) => {
    tables[league.id] = CLUBS.filter((c) => c.leagueId === league.id).map((club) => ({
      clubId: club.id, played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, points: 0
    }));
  });
  return tables;
}

function applyResult(table, homeId, awayId, hg, ag) {
  const h = table.find((t) => t.clubId === homeId);
  const a = table.find((t) => t.clubId === awayId);
  h.played++; a.played++; h.gf += hg; h.ga += ag; a.gf += ag; a.ga += hg;
  if (hg > ag) { h.wins++; h.points += 3; a.losses++; }
  else if (hg < ag) { a.wins++; a.points += 3; h.losses++; }
  else { h.draws++; a.draws++; h.points++; a.points++; }
}

export function bootstrapData() {
  return { leagues: LEAGUES, clubs: CLUBS, uclGroups: UCL_GROUPS_2025 };
}

export function listProfiles() {
  return loadDB().profiles;
}

export function createProfile(managerName, clubId) {
  const db = loadDB();
  const profile = {
    id: `PR_${Date.now()}`,
    managerName,
    clubId,
    reputation: 50,
    boardConfidence: 70,
    objectives: ['Finish in board target zone', 'Reach domestic cup quarter-final', 'Maintain wage discipline'],
    currentDate: '2025-08-01',
    inbox: [`Welcome ${managerName}. Board expects solid performances.`],
    transferBudget: CLUBS.find((c) => c.id === clubId)?.budget ?? 25000000,
    wageBudget: CLUBS.find((c) => c.id === clubId)?.wageBudget ?? 500000,
    tactics: { style: 'balanced', pressing: 50, formation: '4-3-3' },
    standingsFocus: CLUBS.find((c) => c.id === clubId)?.leagueId
  };

  db.profiles.push(profile);
  db.games[profile.id] = {
    players: generatePlayers(),
    fixtures: generateSeasonFixtures(),
    results: [],
    tables: initTables(),
    offers: []
  };
  saveDB(db);
  return profile;
}

export function getGameState(profileId) {
  const db = loadDB();
  const profile = db.profiles.find((p) => p.id === profileId);
  const game = db.games[profileId];
  if (!profile || !game) return null;

  return {
    profile,
    clubs: CLUBS,
    leagues: LEAGUES,
    todayFixtures: game.fixtures.filter((f) => f.date === profile.currentDate && !f.played),
    nextFixtures: game.fixtures.filter((f) => !f.played).slice(0, 15),
    latestResults: game.results.slice(-12).reverse(),
    tables: game.tables,
    players: game.players.filter((p) => p.clubId === profile.clubId),
    offers: game.offers.filter((o) => o.status === 'pending')
  };
}

export function updateTactics(profileId, tactics) {
  const db = loadDB();
  const profile = db.profiles.find((p) => p.id === profileId);
  if (!profile) return null;
  profile.tactics = { ...profile.tactics, ...tactics };
  saveDB(db);
  return profile.tactics;
}

export function progressDay(profileId) {
  const db = loadDB();
  const profile = db.profiles.find((p) => p.id === profileId);
  const game = db.games[profileId];
  if (!profile || !game) return null;

  const rand = seededRandom(Number(profile.currentDate.replaceAll('-', '')));
  const dailyFixtures = game.fixtures.filter((f) => f.date === profile.currentDate && !f.played);

  dailyFixtures.forEach((fixture) => {
    const tactics = { [profile.clubId]: profile.tactics };
    const result = simulateMatch({ fixture, clubs: CLUBS, players: game.players, tactics, rand });
    fixture.played = true;
    game.results.push({ fixtureId: fixture.id, ...fixture, ...result });

    const home = CLUBS.find((c) => c.id === fixture.homeClubId);
    if (home && LEAGUES.some((l) => l.name === fixture.competition)) {
      const leagueId = home.leagueId;
      applyResult(game.tables[leagueId], fixture.homeClubId, fixture.awayClubId, result.homeGoals, result.awayGoals);
    }

    const involvesUser = fixture.homeClubId === profile.clubId || fixture.awayClubId === profile.clubId;
    if (involvesUser) {
      profile.inbox.push(`${fixture.competition}: ${CLUBS.find((c) => c.id === fixture.homeClubId).name} ${result.homeGoals}-${result.awayGoals} ${CLUBS.find((c) => c.id === fixture.awayClubId).name}`);
      if (result.homeGoals === result.awayGoals) profile.boardConfidence -= 1;
      else {
        const won = (fixture.homeClubId === profile.clubId && result.homeGoals > result.awayGoals) || (fixture.awayClubId === profile.clubId && result.awayGoals > result.homeGoals);
        profile.boardConfidence += won ? 2 : -3;
        profile.reputation += won ? 1 : -1;
      }
    }
  });

  const offer = generateTransferOffer({ profile, clubs: CLUBS, players: game.players, rand });
  if (offer) {
    game.offers.push(offer);
    const from = CLUBS.find((c) => c.id === offer.fromClubId).name;
    const player = game.players.find((p) => p.id === offer.playerId).name;
    profile.inbox.push(`Transfer offer: ${from} bid €${offer.offer.toLocaleString()} for ${player}`);
  }

  const next = new Date(`${profile.currentDate}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  profile.currentDate = next.toISOString().slice(0, 10);

  if (profile.boardConfidence < 25) profile.inbox.push('Board warning: improve performances or risk dismissal.');

  saveDB(db);
  return getGameState(profileId);
}

export function handleOffer(profileId, offerId, action, counter) {
  const db = loadDB();
  const profile = db.profiles.find((p) => p.id === profileId);
  const game = db.games[profileId];
  const offer = game.offers.find((o) => o.id === offerId);
  if (!profile || !game || !offer) return null;

  const decision = respondToOffer({ offer, action, counter, profile, clubs: CLUBS });
  Object.assign(offer, decision);

  if (decision.status === 'accepted' || decision.status === 'counter_accepted') {
    const fee = decision.counter || decision.offer;
    profile.transferBudget += fee;
    const player = game.players.find((p) => p.id === offer.playerId);
    player.clubId = offer.fromClubId;
    profile.inbox.push(`${player.name} sold for €${fee.toLocaleString()}.`);
  } else {
    profile.inbox.push(`Offer update: ${decision.status.replaceAll('_', ' ')}`);
  }

  saveDB(db);
  return decision;
}
