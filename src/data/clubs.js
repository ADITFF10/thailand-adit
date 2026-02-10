export const LEAGUES = [
  { id: 'EPL', name: 'Premier League', country: 'England' },
  { id: 'LL', name: 'La Liga', country: 'Spain' },
  { id: 'SA', name: 'Serie A', country: 'Italy' },
  { id: 'BL', name: 'Bundesliga', country: 'Germany' },
  { id: 'L1', name: 'Ligue 1', country: 'France' }
];

const personalities = ['elite', 'strict', 'development', 'selling'];

const clubMap = {
  EPL: ['Arsenal','Aston Villa','Bournemouth','Brentford','Brighton','Chelsea','Crystal Palace','Everton','Fulham','Liverpool','Luton Town','Manchester City','Manchester United','Newcastle United','Nottingham Forest','Sheffield United','Tottenham Hotspur','West Ham United','Wolverhampton Wanderers','Leicester City'],
  LL: ['Real Madrid','Barcelona','Atletico Madrid','Sevilla','Real Betis','Villarreal','Real Sociedad','Athletic Club','Valencia','Girona','Osasuna','Getafe','Celta Vigo','Las Palmas','Rayo Vallecano','Mallorca','Alaves','Espanyol','Leganes','Real Valladolid'],
  SA: ['Inter Milan','AC Milan','Juventus','Napoli','Roma','Lazio','Atalanta','Fiorentina','Bologna','Torino','Udinese','Sassuolo','Monza','Genoa','Cagliari','Empoli','Lecce','Parma','Como','Venezia'],
  BL: ['Bayern Munich','Borussia Dortmund','RB Leipzig','Bayer Leverkusen','Stuttgart','Eintracht Frankfurt','Wolfsburg','Hoffenheim','Freiburg','Union Berlin','Werder Bremen','Augsburg','Mainz','Borussia Monchengladbach','Bochum','Heidenheim','Hamburg','FC Koln','St. Pauli','Holstein Kiel'],
  L1: ['PSG','Marseille','Lyon','Monaco','Lille','Nice','Lens','Rennes','Strasbourg','Nantes','Montpellier','Reims','Brest','Toulouse','Metz','Le Havre','Angers','Auxerre','Saint-Etienne','Lorient']
};

export const CLUBS = Object.entries(clubMap).flatMap(([leagueId, teams]) =>
  teams.map((name, idx) => ({
    id: `${leagueId}_${idx + 1}`,
    name,
    leagueId,
    personality: personalities[idx % personalities.length],
    budget: 15000000 + (teams.length - idx) * 2500000,
    wageBudget: 350000 + (teams.length - idx) * 5000,
    boardExpectation: idx < 4 ? 'title challenge' : idx < 8 ? 'europe push' : 'mid table stability'
  }))
);

export const UCL_GROUPS_2025 = {
  A: ['Manchester City', 'Sevilla', 'RB Leipzig', 'Celtic'],
  B: ['Arsenal', 'PSG', 'Atalanta', 'PSV'],
  C: ['Real Madrid', 'Napoli', 'Braga', 'Union Berlin'],
  D: ['Barcelona', 'Inter Milan', 'Shakhtar Donetsk', 'Salzburg'],
  E: ['Bayern Munich', 'Manchester United', 'Copenhagen', 'Galatasaray'],
  F: ['Liverpool', 'Milan', 'Benfica', 'Marseille'],
  G: ['Atletico Madrid', 'Borussia Dortmund', 'Lazio', 'Newcastle United'],
  H: ['Juventus', 'Monaco', 'Real Sociedad', 'Porto']
};
