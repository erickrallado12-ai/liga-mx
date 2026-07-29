export interface Player {
  id: number;
  name: string;
  team: string;
  teamLogo: string;
  photo: string;
  position: string;
  nationality: string;
  age: number;
  goals: number;
  assists: number;
  rating: number;
  appearances: number;
  minutesPlayed: number;
  xG: number;
  xA: number;
  shots: number;
  shotsOnTarget: number;
  passAccuracy: number;
  tackles: number;
  interceptions: number;
  keyPasses: number;
}

export interface TeamStats {
  id: number;
  name: string;
  logo: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: string[];
  xG: number;
  xGA: number;
}

export interface Match {
  id: number;
  homeTeam: string;
  homeLogo: string;
  homeScore: number;
  awayTeam: string;
  awayLogo: string;
  awayScore: number;
  competition: string;
  date: string;
  time: string;
  status: "live" | "upcoming" | "finished";
  homeWinProb: number;
  drawProb: number;
  awayWinProb: number;
  highlightUrl?: string;
  duration?: string;
  thumbnail?: string;
}

export interface PlayerStatsRow {
  rank: number;
  playerName: string;
  team: string;
  teamLogo: string;
  matchesPlayed: number;
  goals: number;
  assists: number;
  xG: number;
  xA: number;
  shots: number;
  shotsOnTarget: number;
  passAccuracy: number;
  tackles: number;
  interceptions: number;
  rating: number;
}
