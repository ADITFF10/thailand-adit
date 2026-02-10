import { CLUBS, LEAGUES } from './clubs.js';

const stars = {
  'Manchester City': ['Erling Haaland','Kevin De Bruyne'], 'Arsenal': ['Bukayo Saka','Martin Odegaard'],
  'Liverpool': ['Mohamed Salah','Virgil van Dijk'], 'Real Madrid': ['Jude Bellingham','Vinicius Junior'],
  'Barcelona': ['Robert Lewandowski','Pedri'], 'Bayern Munich': ['Harry Kane','Jamal Musiala'],
  'PSG': ['Kylian Mbappe','Ousmane Dembele'], 'Inter Milan': ['Lautaro Martinez','Nicolo Barella'],
  'Juventus': ['Dusan Vlahovic','Federico Chiesa'], 'Napoli': ['Victor Osimhen','Khvicha Kvaratskhelia'],
  'Atletico Madrid': ['Antoine Griezmann','Jan Oblak'], 'Chelsea': ['Cole Palmer','Enzo Fernandez'],
  'Manchester United': ['Bruno Fernandes','Marcus Rashford'], 'Borussia Dortmund': ['Julian Brandt','Niclas Fullkrug']
};

const posPool = ['GK', 'RB', 'CB', 'CB', 'LB', 'CM', 'CM', 'CAM', 'RW', 'ST', 'LW'];
const firstNames = ['Alex','Marco','Liam','Noah','Theo','Lucas','Mateo','Nico','Hugo','Dario','Yuki','Karim','Ivan','Pablo','Mason','Arthur'];
const lastNames = ['Silva','Garcia','Khan','Lopez','Muller','Rossi','Dubois','Diaz','Fernandes','Kovac','Costa','Wright','Nakamura','Ali','Smith','Petrov'];

export function generatePlayers() {
  const players = [];
  let id = 1;
  for (const club of CLUBS) {
    const leagueStrength = LEAGUES.findIndex((l) => l.id === club.leagueId);
    const baseline = 67 + (4 - leagueStrength);
    const starNames = stars[club.name] || [];

    starNames.forEach((star, sidx) => {
      players.push({
        id: `P${id++}`,
        name: star,
        age: 22 + (sidx * 4),
        clubId: club.id,
        position: ['ST', 'CAM', 'CB', 'RW'][sidx % 4],
        overall: Math.min(93, baseline + 16 - sidx),
        potential: Math.min(95, baseline + 18),
        marketValue: 45000000 + (baseline * 1000000),
        wage: 120000 + baseline * 1500,
        contractYears: 2 + (sidx % 4),
        morale: 70,
        form: 6.8,
        fitness: 95,
        nationality: ['England','Spain','France','Germany','Italy'][sidx % 5]
      });
    });

    for (let i = starNames.length; i < 24; i++) {
      const rating = baseline + Math.max(-7, 8 - i + Math.floor(Math.random() * 5));
      players.push({
        id: `P${id++}`,
        name: `${firstNames[(i + baseline) % firstNames.length]} ${lastNames[(i * 3 + baseline) % lastNames.length]}`,
        age: 18 + ((i * 2) % 16),
        clubId: club.id,
        position: posPool[i % posPool.length],
        overall: Math.max(58, Math.min(90, rating)),
        potential: Math.max(rating + 1, Math.min(93, rating + 8)),
        marketValue: Math.max(1000000, rating * 350000),
        wage: Math.max(3000, rating * 500),
        contractYears: 1 + (i % 5),
        morale: 65 + (i % 20),
        form: 6.2 + ((i % 7) / 10),
        fitness: 80 + (i % 20),
        nationality: ['England','Spain','France','Germany','Italy','Portugal','Netherlands','Brazil','Argentina'][i % 9]
      });
    }
  }
  return players;
}
