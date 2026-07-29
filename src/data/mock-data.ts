import { faker } from "@faker-js/faker";
import type { Player, TeamStats, Match, PlayerStatsRow } from "@/types";

const TEAMS = [
  { name: "Club América", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=america" },
  { name: "Chivas Guadalajara", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=chivas" },
  { name: "Cruz Azul", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=cruzazul" },
  { name: "Pumas UNAM", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=pumas" },
  { name: "Monterrey", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=monterrey" },
  { name: "Tigres UANL", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=tigres" },
  { name: "Toluca", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=toluca" },
  { name: "León", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=leon" },
  { name: "Pachuca", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=pachuca" },
  { name: "Santos Laguna", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=santos" },
  { name: "Atlas", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=atlas" },
  { name: "Necaxa", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=necaxa" },
  { name: "Mazatlán", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=mazatlan" },
  { name: "Juárez", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=juarez" },
  { name: "Querétaro", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=queretaro" },
  { name: "Puebla", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=puebla" },
  { name: "Tijuana", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=tijuana" },
  { name: "San Luis", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=sanluis" },
];

const POSITIONS = ["GK", "DEF", "MID", "FWD"];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const rand = seededRandom(42);

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function between(min: number, max: number): number {
  return min + rand() * (max - min);
}

function roundTo(n: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(n * f) / f;
}

export function generatePlayers(count: number = 5000): PlayerStatsRow[] {
  const rows: PlayerStatsRow[] = [];
  for (let i = 0; i < count; i++) {
    const team = pick(TEAMS);
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const matches = Math.floor(between(5, 38));
    const goals = Math.floor(between(0, 25));
    const assists = Math.floor(between(0, 15));
    const xG = roundTo(between(0, 20), 2);
    const xA = roundTo(between(0, 12), 2);
    const shots = Math.floor(between(0, 80));
    const shotsOnTarget = Math.floor(shots * between(0.3, 0.6));
    const passAccuracy = roundTo(between(60, 95), 1);
    const tackles = Math.floor(between(0, 60));
    const interceptions = Math.floor(between(0, 50));
    const rating = roundTo(between(5.5, 9.5), 1);

    rows.push({
      rank: i + 1,
      playerName: `${firstName} ${lastName}`,
      team: team.name,
      teamLogo: team.logo,
      matchesPlayed: matches,
      goals,
      assists,
      xG,
      xA,
      shots,
      shotsOnTarget,
      passAccuracy,
      tackles,
      interceptions,
      rating,
    });
  }
  return rows;
}

export function generateTopPlayers(): Player[] {
  return Array.from({ length: 10 }, (_, i) => {
    const team = pick(TEAMS);
    return {
      id: i + 1,
      name: faker.person.fullName(),
      teamLogo: team.logo,
      team: team.name,
      photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=player${i}`,
      position: pick(POSITIONS),
      nationality: faker.location.country(),
      age: Math.floor(between(18, 38)),
      goals: Math.floor(between(0, 20)),
      assists: Math.floor(between(0, 15)),
      rating: roundTo(between(6.0, 9.5), 1),
      appearances: Math.floor(between(5, 38)),
      minutesPlayed: Math.floor(between(450, 3420)),
      xG: roundTo(between(0, 18), 2),
      xA: roundTo(between(0, 10), 2),
      shots: Math.floor(between(0, 60)),
      shotsOnTarget: Math.floor(between(0, 35)),
      passAccuracy: roundTo(between(65, 94), 1),
      tackles: Math.floor(between(0, 50)),
      interceptions: Math.floor(between(0, 40)),
      keyPasses: Math.floor(between(0, 30)),
    };
  });
}

export function generateTeamStats(): TeamStats[] {
  return TEAMS.map((team, i) => {
    const played = Math.floor(between(10, 34));
    const wins = Math.floor(between(2, played - 2));
    const draws = Math.floor(between(1, played - wins - 1));
    const losses = played - wins - draws;
    const gf = Math.floor(between(10, 60));
    const ga = Math.floor(between(8, 50));
    return {
      id: i + 1,
      name: team.name,
      logo: team.logo,
      played,
      wins,
      draws,
      losses,
      goalsFor: gf,
      goalsAgainst: ga,
      goalDifference: gf - ga,
      points: wins * 3 + draws,
      form: Array.from({ length: 5 }, () => pick(["W", "D", "L"])),
      xG: roundTo(between(10, 55), 1),
      xGA: roundTo(between(8, 48), 1),
    };
  }).sort((a, b) => b.points - a.points);
}

export function generateMatches(): Match[] {
  const now = new Date();
  const matches: Match[] = [];

  for (let i = 0; i < 20; i++) {
    const home = pick(TEAMS);
    let away = pick(TEAMS);
    while (away.name === home.name) away = pick(TEAMS);

    const futureDate = new Date(now);
    futureDate.setDate(futureDate.getDate() + i * 3);

    matches.push({
      id: i + 1,
      homeTeam: home.name,
      homeLogo: home.logo,
      homeScore: Math.floor(between(0, 4)),
      awayTeam: away.name,
      awayLogo: away.logo,
      awayScore: Math.floor(between(0, 4)),
      competition: pick(["Liga MX", "Concacaf Champions Cup", "Copa MX", "Leagues Cup"]),
      date: futureDate.toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" }),
      time: `${String(Math.floor(between(17, 21))).padStart(2, "0")}:00`,
      status: i < 5 ? "finished" : i < 8 ? "live" : "upcoming",
      homeWinProb: roundTo(between(30, 60), 0),
      drawProb: roundTo(between(15, 35), 0),
      awayWinProb: roundTo(between(20, 50), 0),
      highlightUrl: i < 5 ? "#" : undefined,
      duration: i < 5 ? `${Math.floor(between(2, 5))}:${Math.floor(between(0, 59)).toString().padStart(2, "0")}` : undefined,
      thumbnail: `https://picsum.photos/seed/match${i}/320/180`,
    });
  }
  return matches;
}
