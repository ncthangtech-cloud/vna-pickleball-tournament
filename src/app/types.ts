export interface Team {
  id: string;
  name: string;
  group: 'A' | 'B' | 'C';
}

export interface Match {
  id: string;
  stage: 'group' | 'qf' | 'sf' | 'final';
  group?: 'A' | 'B' | 'C';
  team1Id: string | null;
  team2Id: string | null;
  score1: number | null;
  score2: number | null;
  winnerId: string | null;
  isCompleted: boolean;
  label?: string;
}

export interface GroupStandings {
  teamId: string;
  teamName: string;
  played: number;
  won: number;
  lost: number;
  pointsFor: number;
  pointsAgainst: number;
  pointDiff: number;
  rankInGroup: number;
  qualificationStatus: 'qualified_top2' | 'qualified_best3rd' | 'eliminated' | 'pending';
}

export interface KnockoutSeed {
  teamId: string;
  teamName: string;
  wins: number;
  pointDiff: number;
  pointsFor: number;
  originalGroup: 'A' | 'B' | 'C';
  originalRank: number;
  seed: number; // 1 to 8
}

export type TournamentStage = 'setup' | 'group' | 'knockout' | 'finished';

export interface TournamentState {
  teams: Team[];
  matches: Match[];
  stage: TournamentStage;
  championId: string | null;
}
