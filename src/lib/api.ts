const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";
const SEASON = "Apertura 2026";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json();
}

export interface FastAPITeam {
  id: number;
  name: string;
  short_name?: string;
  logo_url?: string;
  city?: string;
  colors?: string;
  founded?: number;
  stadium?: { id?: number; name: string; capacity?: number; city?: string; maps_url?: string };
}

export interface FastAPIMatch {
  id: number;
  home_team_id: number;
  away_team_id: number;
  home_score?: number;
  away_score?: number;
  status: string;
  match_date?: string;
  week_number?: number;
  home_team?: FastAPITeam;
  away_team?: FastAPITeam;
}

export interface FastAPIStanding {
  position: number;
  team: FastAPITeam;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
}

export interface FastAPITopScorer {
  id: number; player: string; team?: string; goals: number; assists?: number; matches?: number;
}

export interface FastAPILeaderboardEntry {
  rank: number; player: string; team?: string; appearances?: number; value: number;
}

interface LeaderboardResponse { season: string; metric: string; players: FastAPILeaderboardEntry[]; }

export interface FastAPIPlayer {
  id: number; name: string; team_id: number; position?: string; nationality?: string;
  photo_url?: string; flag_url?: string; number?: number;
}

export interface CalendarJornada {
  jornada: number;
  matches: {
    id: number; date: string; status: string; venue?: string;
    home_team: { id: number; name: string; logo_url?: string };
    away_team: { id: number; name: string; logo_url?: string };
    score?: { home: number; away: number };
  }[];
}

export interface NewsItem {
  id: number; title: string; description?: string; link?: string; url?: string; image_url?: string; source?: string; published_at?: string;
}

export interface PowerRankingEntry {
  position: number; team: string; logo_url?: string; ppg: number; goal_diff: number; power_score: number;
}

export interface H2HSummary {
  team1: { id: number; name: string; wins: number; goals: number };
  team2: { id: number; name: string; wins: number; goals: number };
  played: number; draws: number; seasons_covered: number;
}

export interface LiguillaEntry {
  position: number; team: string; logo_url?: string; classification: string;
}

export interface MatchFull {
  id: number; status: string; match_date?: string; week_number?: number; referee?: string;
  venue?: { id: number; name: string; city?: string; capacity?: number };
  home_team: { id: number; name: string; logo_url?: string };
  away_team: { id: number; name: string; logo_url?: string };
  score: { home: number; away: number };
  timeline?: any[]; lineups?: any; stats?: any; events?: any[];
}

export const api = {
  teams: {
    list() { return fetchJson<FastAPITeam[]>(`${API_URL}/teams?limit=50`); },
    get(id: number) { return fetchJson<FastAPITeam>(`${API_URL}/teams/${id}`); },
    search(q: string) { return fetchJson<FastAPITeam[]>(`${API_URL}/teams/search?q=${encodeURIComponent(q)}`); },
    players(id: number) { return fetchJson<FastAPIPlayer[]>(`${API_URL}/teams/${id}/players`); },
    form(id: number) { return fetchJson<any>(`${API_URL}/teams/${id}/form`); },
    profile(id: number, season = SEASON) { return fetchJson<any>(`${API_URL}/teams/${id}/profile?season=${encodeURIComponent(season)}`); },
    lastMatches(id: number) { return fetchJson<FastAPIMatch[]>(`${API_URL}/teams/${id}/last-matches`); },
    stats(id: number, season = SEASON) { return fetchJson<any>(`${API_URL}/teams/${id}/stats?season=${encodeURIComponent(season)}`); },
    seasonStats(id: number, season = SEASON) { return fetchJson<any>(`${API_URL}/teams/${id}/season-stats?season=${encodeURIComponent(season)}`); },
    discipline(id: number, season = SEASON) { return fetchJson<any>(`${API_URL}/teams/${id}/discipline?season=${encodeURIComponent(season)}`); },
    streak(id: number) { return fetchJson<any>(`${API_URL}/teams/${id}/streak`); },
    xgPerformance(season = SEASON, order = "over") { return fetchJson<any[]>(`${API_URL}/teams/xg-performance?season=${encodeURIComponent(season)}&order=${order}`); },
  },

  matches: {
    all(params?: { limit?: number; status?: string; team_id?: number; week?: number; offset?: number }) {
      const q = new URLSearchParams();
      if (params?.limit) q.set("limit", String(params.limit));
      if (params?.status) q.set("status", params.status);
      if (params?.team_id) q.set("team_id", String(params.team_id));
      if (params?.week) q.set("week", String(params.week));
      if (params?.offset) q.set("offset", String(params.offset));
      return fetchJson<FastAPIMatch[]>(`${API_URL}/matches${q.toString() ? "?" + q.toString() : ""}`);
    },
    get(id: number) { return fetchJson<FastAPIMatch>(`${API_URL}/matches/${id}`); },
    full(id: number) { return fetchJson<MatchFull>(`${API_URL}/matches/${id}/full`); },
    byTeam(teamId: number) { return fetchJson<FastAPIMatch[]>(`${API_URL}/matches/team/${teamId}`); },
    byWeek(week: number) { return fetchJson<FastAPIMatch[]>(`${API_URL}/matches/week/${week}`); },
    upcoming() { return fetchJson<FastAPIMatch[]>(`${API_URL}/matches/upcoming`); },
    live() { return fetchJson<FastAPIMatch[]>(`${API_URL}/matches/live`); },
    today(date?: string) { return fetchJson<FastAPIMatch[]>(`${API_URL}/matches/today${date ? "?date=" + date : ""}`); },
    timeline(id: number) { return fetchJson<any[]>(`${API_URL}/matches/${id}/timeline`); },
    lineups(id: number) { return fetchJson<any>(`${API_URL}/matches/${id}/lineups`); },
    events(id: number) { return fetchJson<any[]>(`${API_URL}/matches/${id}/events`); },
    cards(id: number) { return fetchJson<any[]>(`${API_URL}/matches/${id}/cards`); },
    playerStats(id: number) { return fetchJson<any[]>(`${API_URL}/matches/${id}/player-stats`); },
    playersToWatch(id: number, limit = 5) { return fetchJson<any[]>(`${API_URL}/matches/${id}/players-to-watch?limit=${limit}`); },
    highlights() { return fetchJson<FastAPIMatch[]>(`${API_URL}/matches?status=finished&limit=6`); },
  },

  standings: {
    get(season = SEASON) { return fetchJson<FastAPIStanding[]>(`${API_URL}/standings?season=${encodeURIComponent(season)}`); },
    projection(season = SEASON) { return fetchJson<any>(`${API_URL}/standings/projection?season=${encodeURIComponent(season)}`); },
  },

  liguilla: {
    get(season = SEASON) { return fetchJson<any>(`${API_URL}/liguilla?season=${encodeURIComponent(season)}`); },
    bracket(season = SEASON) { return fetchJson<any>(`${API_URL}/liguilla/bracket?season=${encodeURIComponent(season)}`); },
    results(season = SEASON) { return fetchJson<any[]>(`${API_URL}/liguilla/results?season=${encodeURIComponent(season)}`); },
  },

  players: {
    all(params?: { limit?: number; page?: number; search?: string; sort?: string; order?: string; team?: string; position?: string }) {
      const q = new URLSearchParams();
      if (params?.limit) q.set("limit", String(params.limit));
      if (params?.page) q.set("page", String(params.page));
      if (params?.search) q.set("search", params.search);
      if (params?.sort) q.set("sort", params.sort);
      if (params?.order) q.set("order", params.order);
      if (params?.team) q.set("team", params.team);
      if (params?.position) q.set("position", params.position);
      return fetchJson<{ data: any[]; total: number; page: number; limit: number }>(`${API_URL}/players${q.toString() ? "?" + q : ""}`);
    },
    search(q: string) { return fetchJson<FastAPIPlayer[]>(`${API_URL}/players/search?q=${encodeURIComponent(q)}`); },
    get(id: number) { return fetchJson<any>(`${API_URL}/players/${id}`); },
    profile(id: number, season = SEASON) { return fetchJson<any>(`${API_URL}/players/${id}/profile?season=${encodeURIComponent(season)}`); },
    stats(id: number, season = SEASON) { return fetchJson<any>(`${API_URL}/players/${id}/stats?season=${encodeURIComponent(season)}`); },
    seasonStats(id: number, season = SEASON) { return fetchJson<any>(`${API_URL}/players/${id}/season-stats?season=${encodeURIComponent(season)}`); },
    matchStats(id: number, season = SEASON) { return fetchJson<any>(`${API_URL}/players/${id}/match-stats?season=${encodeURIComponent(season)}`); },
    discipline(id: number, season = SEASON) { return fetchJson<any>(`${API_URL}/players/${id}/discipline?season=${encodeURIComponent(season)}`); },
    form(id: number, last = 5, season = SEASON) { return fetchJson<any>(`${API_URL}/players/${id}/form?last=${last}&season=${encodeURIComponent(season)}`); },
    top(season = SEASON) { return fetchJson<any[]>(`${API_URL}/players/top?season=${encodeURIComponent(season)}`); },
    topScorers(season = SEASON) { return fetchJson<FastAPITopScorer[]>(`${API_URL}/top-scorers?season=${encodeURIComponent(season)}`); },
    async leaderboard(metric: string, limit = 10, season = SEASON) {
      const res = await fetchJson<LeaderboardResponse>(`${API_URL}/players/leaderboard?metric=${metric}&limit=${limit}&season=${encodeURIComponent(season)}`);
      return res.players;
    },
    seasonLeaders(stat: string, season = SEASON, minAppearances = 5) {
      return fetchJson<any[]>(`${API_URL}/players/season-leaders?stat=${stat}&season=${encodeURIComponent(season)}&min_appearances=${minAppearances}`);
    },
    xgPerformance(season = SEASON, order = "over") {
      return fetchJson<any[]>(`${API_URL}/players/xg-performance?season=${encodeURIComponent(season)}&order=${order}`);
    },
    disciplineTable(season = SEASON) {
      return fetchJson<any[]>(`${API_URL}/players/discipline?season=${encodeURIComponent(season)}`);
    },
  },

  calendar: {
    get(season = SEASON) { return fetchJson<{ season: string; total_matches: number; jornadas: CalendarJornada[] }>(`${API_URL}/calendar?season=${encodeURIComponent(season)}`); },
  },

  weeks: {
    list() { return fetchJson<number[]>(`${API_URL}/weeks`); },
    current() { return fetchJson<{ week: number }>(`${API_URL}/weeks/current`); },
  },

  seasons: {
    list() { return fetchJson<any[]>(`${API_URL}/seasons`); },
    compare(a: string, b: string) { return fetchJson<any>(`${API_URL}/seasons/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`); },
  },

  h2h: {
    get(team1: number, team2: number) { return fetchJson<any[]>(`${API_URL}/h2h/${team1}/${team2}`); },
    summary(team1: number, team2: number) { return fetchJson<H2HSummary>(`${API_URL}/h2h/${team1}/${team2}/summary`); },
  },

  powerRanking: {
    get(season = SEASON) { return fetchJson<any>(`${API_URL}/power-ranking?season=${encodeURIComponent(season)}`); },
  },

  compare: {
    players(a: number, b: number, season = SEASON) { return fetchJson<any>(`${API_URL}/compare/players?a=${a}&b=${b}&season=${encodeURIComponent(season)}`); },
    teams(a: number, b: number, season = SEASON) { return fetchJson<any>(`${API_URL}/compare/teams?a=${a}&b=${b}&season=${encodeURIComponent(season)}`); },
  },

  predict: {
    get(home: number, away: number, season = SEASON) { return fetchJson<any>(`${API_URL}/predict?home=${home}&away=${away}&season=${encodeURIComponent(season)}`); },
  },

  search: {
    all(q: string, limit = 20) { return fetchJson<any>(`${API_URL}/search?q=${encodeURIComponent(q)}&limit=${limit}`); },
  },

  news: {
    list(limit = 10, offset = 0) { return fetchJson<NewsItem[]>(`${API_URL}/news?limit=${limit}&offset=${offset}`); },
  },

  extras: {
    highlights() { return fetchJson<any[]>(`${API_URL}/extras/highlights`); },
    calendar() { return fetchJson<any[]>(`${API_URL}/extras/calendar`); },
    teamAssets() { return fetchJson<any[]>(`${API_URL}/extras/teams/assets`); },
    teamAssetsById(espnId: number) { return fetchJson<any>(`${API_URL}/extras/teams/${espnId}/assets`); },
  },

  sync: {
    status() { return fetchJson<any>(`${API_URL}/sync/status`); },
  },
};
