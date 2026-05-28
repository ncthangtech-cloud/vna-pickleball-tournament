'use client';

import { useState, useEffect } from 'react';
import { Team, Match, GroupStandings, KnockoutSeed, TournamentStage, TournamentState } from '../types';

const STORAGE_KEY = 'vna_pickleball_tournament_state';

const DEFAULT_TEAMS: Team[] = [
  // Group A
  { id: 'team-1', name: 'Thang/Tu', group: 'A' },
  { id: 'team-2', name: 'Phuoc/Anh', group: 'A' },
  { id: 'team-3', name: 'Vuong/Son', group: 'A' },
  { id: 'team-4', name: 'Hoang/Thanh', group: 'A' },
  // Group B
  { id: 'team-5', name: 'Hai/Hoang', group: 'B' },
  { id: 'team-6', name: 'Phuong/Quan', group: 'B' },
  { id: 'team-7', name: 'Quang/Thang', group: 'B' },
  { id: 'team-8', name: 'Hong/Tuyen', group: 'B' },
  // Group C
  { id: 'team-9', name: 'Dung/Quan', group: 'C' },
  { id: 'team-10', name: 'The/Chien', group: 'C' },
  { id: 'team-11', name: 'Thinh/Thu', group: 'C' },
  { id: 'team-12', name: 'Viet/Tuan', group: 'C' }
];

// Helper to generate group matches
const generateGroupMatches = (teams: Team[]): Match[] => {
  const matches: Match[] = [];
  const groups: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];

  groups.forEach(g => {
    const groupTeams = teams.filter(t => t.group === g);
    if (groupTeams.length < 4) return;

    const [t1, t2, t3, t4] = groupTeams;

    // Round robin pairings (6 matches per group)
    const pairings = [
      { t1: t1.id, t2: t2.id, label: 'Round 1 - Match 1' },
      { t1: t3.id, t2: t4.id, label: 'Round 1 - Match 2' },
      { t1: t1.id, t2: t3.id, label: 'Round 2 - Match 1' },
      { t1: t2.id, t2: t4.id, label: 'Round 2 - Match 2' },
      { t1: t1.id, t2: t4.id, label: 'Round 3 - Match 1' },
      { t1: t2.id, t2: t3.id, label: 'Round 3 - Match 2' }
    ];

    pairings.forEach((p, idx) => {
      matches.push({
        id: `match-group-${g.toLowerCase()}-${idx + 1}`,
        stage: 'group',
        group: g,
        team1Id: p.t1,
        team2Id: p.t2,
        score1: null,
        score2: null,
        winnerId: null,
        isCompleted: false,
        label: p.label
      });
    });
  });

  return matches;
};

// Helper to generate empty knockout matches
const generateEmptyKnockoutMatches = (): Match[] => {
  const matches: Match[] = [];

  // 4 Quarter Final Matches
  for (let i = 1; i <= 4; i++) {
    matches.push({
      id: `match-qf-${i}`,
      stage: 'qf',
      team1Id: null,
      team2Id: null,
      score1: null,
      score2: null,
      winnerId: null,
      isCompleted: false,
      label: `Quarter Final ${i}`
    });
  }

  // 2 Semi Final Matches
  for (let i = 1; i <= 2; i++) {
    matches.push({
      id: `match-sf-${i}`,
      stage: 'sf',
      team1Id: null,
      team2Id: null,
      score1: null,
      score2: null,
      winnerId: null,
      isCompleted: false,
      label: `Semi Final ${i}`
    });
  }

  // 1 Final Match
  matches.push({
    id: 'match-final-1',
    stage: 'final',
    team1Id: null,
    team2Id: null,
    score1: null,
    score2: null,
    winnerId: null,
    isCompleted: false,
    label: 'Grand Final'
  });

  return matches;
};

const getInitialState = (): TournamentState => {
  return {
    teams: DEFAULT_TEAMS,
    matches: [...generateGroupMatches(DEFAULT_TEAMS), ...generateEmptyKnockoutMatches()],
    stage: 'setup',
    championId: null
  };
};

export const useTournament = () => {
  const [state, setState] = useState<TournamentState>(getInitialState);
  const [isClient, setIsClient] = useState(false);

  // Handle client-side hydration for localStorage
  useEffect(() => {
    setIsClient(true);
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Basic schema verification
        if (parsed.teams && parsed.matches && parsed.stage) {
          setState(parsed);
        }
      } catch (e) {
        console.error('Failed to parse stored state:', e);
      }
    }
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    if (isClient) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, isClient]);

  // Update Team Names
  const updateTeamName = (id: string, name: string) => {
    setState(prev => {
      const updatedTeams = prev.teams.map(t => (t.id === id ? { ...t, name } : t));
      const updatedMatches = prev.matches.map(m => {
        // Just return the match, names are dynamic from the team object
        return m;
      });
      return {
        ...prev,
        teams: updatedTeams
      };
    });
  };

  // Calculate standings for a specific group A, B, or C
  const calculateGroupStandings = (groupName: 'A' | 'B' | 'C'): GroupStandings[] => {
    const groupTeams = state.teams.filter(t => t.group === groupName);
    const groupMatches = state.matches.filter(m => m.stage === 'group' && m.group === groupName);

    const standingsMap: Record<string, Omit<GroupStandings, 'rankInGroup' | 'qualificationStatus'>> = {};

    groupTeams.forEach(t => {
      standingsMap[t.id] = {
        teamId: t.id,
        teamName: t.name,
        played: 0,
        won: 0,
        lost: 0,
        pointsFor: 0,
        pointsAgainst: 0,
        pointDiff: 0
      };
    });

    groupMatches.forEach(m => {
      if (!m.isCompleted || m.score1 === null || m.score2 === null || !m.team1Id || !m.team2Id) return;

      const t1 = standingsMap[m.team1Id];
      const t2 = standingsMap[m.team2Id];

      if (t1 && t2) {
        t1.played += 1;
        t2.played += 1;

        t1.pointsFor += m.score1;
        t1.pointsAgainst += m.score2;
        t1.pointDiff = t1.pointsFor - t1.pointsAgainst;

        t2.pointsFor += m.score2;
        t2.pointsAgainst += m.score1;
        t2.pointDiff = t2.pointsFor - t2.pointsAgainst;

        if (m.score1 > m.score2) {
          t1.won += 1;
          t2.lost += 1;
        } else if (m.score2 > m.score1) {
          t2.won += 1;
          t1.lost += 1;
        }
      }
    });

    // Sort standings: Wins (desc) -> Point Diff (desc) -> Points For (desc) -> Name (asc)
    const sorted = Object.values(standingsMap).sort((a, b) => {
      if (b.won !== a.won) return b.won - a.won;
      if (b.pointDiff !== a.pointDiff) return b.pointDiff - a.pointDiff;
      if (b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor;
      return a.teamName.localeCompare(b.teamName);
    });

    // Map standing with rank and qualification status (tentative)
    // 3 groups, so we only calculate status. Official status is finalized when group stage ends.
    return sorted.map((s, idx) => {
      const rank = idx + 1;
      return {
        ...s,
        rankInGroup: rank,
        qualificationStatus: 'pending' // Placeholder, will be computed in pooled standings
      };
    });
  };

  // Compute standings for all groups
  const getAllStandings = (): Record<'A' | 'B' | 'C', GroupStandings[]> => {
    const standingsA = calculateGroupStandings('A');
    const standingsB = calculateGroupStandings('B');
    const standingsC = calculateGroupStandings('C');

    // We can compute the full qualification statuses now based on all groups
    const all3rdPlace: GroupStandings[] = [
      standingsA[2],
      standingsB[2],
      standingsC[2]
    ].filter(Boolean);

    // Sort 3rd place teams: Wins -> Point Diff -> Points For -> Name
    const sorted3rdPlace = [...all3rdPlace].sort((a, b) => {
      if (b.won !== a.won) return b.won - a.won;
      if (b.pointDiff !== a.pointDiff) return b.pointDiff - a.pointDiff;
      if (b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor;
      return a.teamName.localeCompare(b.teamName);
    });

    const best3rdIds = sorted3rdPlace.slice(0, 2).map(s => s.teamId);

    const applyStatus = (s: GroupStandings): GroupStandings => {
      const isCompleted = state.matches.filter(m => m.stage === 'group').every(m => m.isCompleted);
      if (!isCompleted) {
        return { ...s, qualificationStatus: 'pending' };
      }

      if (s.rankInGroup <= 2) {
        return { ...s, qualificationStatus: 'qualified_top2' };
      }
      if (s.rankInGroup === 3 && best3rdIds.includes(s.teamId)) {
        return { ...s, qualificationStatus: 'qualified_best3rd' };
      }
      return { ...s, qualificationStatus: 'eliminated' };
    };

    return {
      A: standingsA.map(applyStatus),
      B: standingsB.map(applyStatus),
      C: standingsC.map(applyStatus)
    };
  };

  // Determine the 8 advancing teams and rank them 1 to 8
  const getKnockoutSeeds = (): KnockoutSeed[] => {
    const standings = getAllStandings();
    const qualifiers: { teamId: string; teamName: string; wins: number; pointDiff: number; pointsFor: number; group: 'A' | 'B' | 'C'; rank: number }[] = [];

    // Collect top 2 from each group
    (['A', 'B', 'C'] as const).forEach(g => {
      standings[g].forEach(s => {
        if (s.rankInGroup <= 2) {
          qualifiers.push({
            teamId: s.teamId,
            teamName: s.teamName,
            wins: s.won,
            pointDiff: s.pointDiff,
            pointsFor: s.pointsFor,
            group: g,
            rank: s.rankInGroup
          });
        }
      });
    });

    // Collect 3rd place qualifiers
    const all3rdPlace = [standings.A[2], standings.B[2], standings.C[2]];
    const sorted3rdPlace = [...all3rdPlace].sort((a, b) => {
      if (b.won !== a.won) return b.won - a.won;
      if (b.pointDiff !== a.pointDiff) return b.pointDiff - a.pointDiff;
      if (b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor;
      return a.teamName.localeCompare(b.teamName);
    });

    sorted3rdPlace.slice(0, 2).forEach(s => {
      qualifiers.push({
        teamId: s.teamId,
        teamName: s.teamName,
        wins: s.won,
        pointDiff: s.pointDiff,
        pointsFor: s.pointsFor,
        group: s.teamId === standings.A[2].teamId ? 'A' : s.teamId === standings.B[2].teamId ? 'B' : 'C',
        rank: 3
      });
    });

    // Rank the 8 qualifiers: Wins -> Point Diff -> Points For -> Name
    const sortedQualifiers = [...qualifiers].sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (b.pointDiff !== a.pointDiff) return b.pointDiff - a.pointDiff;
      if (b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor;
      return a.teamName.localeCompare(b.teamName);
    });

    return sortedQualifiers.map((q, idx) => ({
      teamId: q.teamId,
      teamName: q.teamName,
      wins: q.wins,
      pointDiff: q.pointDiff,
      pointsFor: q.pointsFor,
      originalGroup: q.group,
      originalRank: q.rank,
      seed: idx + 1
    }));
  };

  // Start the tournament (transition from setup to group)
  const startTournament = () => {
    setState(prev => ({
      ...prev,
      stage: 'group'
    }));
  };

  // Check if group stage is fully completed
  const isGroupStageComplete = () => {
    return state.matches
      .filter(m => m.stage === 'group')
      .every(m => m.isCompleted);
  };

  // Lock group stage and advance to knockout
  const generateKnockoutBracket = () => {
    if (!isGroupStageComplete()) return;

    const seeds = getKnockoutSeeds();
    if (seeds.length < 8) return;

    setState(prev => {
      const updatedMatches = prev.matches.map(m => {
        if (m.stage === 'qf') {
          let t1: string | null = null;
          let t2: string | null = null;

          if (m.id === 'match-qf-1') {
            t1 = seeds.find(s => s.seed === 1)?.teamId || null;
            t2 = seeds.find(s => s.seed === 8)?.teamId || null;
          } else if (m.id === 'match-qf-2') {
            t1 = seeds.find(s => s.seed === 2)?.teamId || null;
            t2 = seeds.find(s => s.seed === 7)?.teamId || null;
          } else if (m.id === 'match-qf-3') {
            t1 = seeds.find(s => s.seed === 3)?.teamId || null;
            t2 = seeds.find(s => s.seed === 6)?.teamId || null;
          } else if (m.id === 'match-qf-4') {
            t1 = seeds.find(s => s.seed === 4)?.teamId || null;
            t2 = seeds.find(s => s.seed === 5)?.teamId || null;
          }

          return {
            ...m,
            team1Id: t1,
            team2Id: t2,
            score1: null,
            score2: null,
            winnerId: null,
            isCompleted: false
          };
        }
        // Reset SF and Final matches in case of a regeneration
        if (m.stage === 'sf' || m.stage === 'final') {
          return {
            ...m,
            team1Id: null,
            team2Id: null,
            score1: null,
            score2: null,
            winnerId: null,
            isCompleted: false
          };
        }
        return m;
      });

      return {
        ...prev,
        matches: updatedMatches,
        stage: 'knockout',
        championId: null
      };
    });
  };

  // Record a match score (works for group stage & knockout)
  const recordScore = (matchId: string, score1Str: string, score2Str: string) => {
    const s1 = score1Str === '' ? null : parseInt(score1Str, 10);
    const s2 = score2Str === '' ? null : parseInt(score2Str, 10);

    setState(prev => {
      // Find and update the specific match
      const updatedMatches = prev.matches.map(m => {
        if (m.id !== matchId) return m;

        const isCompleted = s1 !== null && s2 !== null && !isNaN(s1) && !isNaN(s2);
        let winnerId: string | null = null;

        if (isCompleted && s1 !== null && s2 !== null) {
          if (s1 > s2) {
            winnerId = m.team1Id;
          } else if (s2 > s1) {
            winnerId = m.team2Id;
          }
        }

        return {
          ...m,
          score1: s1,
          score2: s2,
          winnerId,
          isCompleted
        };
      });

      // Now, if it's a knockout match, propagate the winner automatically!
      // We will perform a downstream update on the updatedMatches array.
      const match = updatedMatches.find(m => m.id === matchId);
      if (match && match.stage !== 'group') {
        propagateKnockoutWinners(updatedMatches);
      }

      // Check if the final match is completed to crown the champion!
      const finalMatch = updatedMatches.find(m => m.id === 'match-final-1');
      const championId = (finalMatch && finalMatch.isCompleted) ? finalMatch.winnerId : null;
      const stage = championId ? 'finished' : prev.stage;

      return {
        ...prev,
        matches: updatedMatches,
        championId,
        stage
      };
    });
  };

  // Helper to propagate winners in knockout stages (QF -> SF -> Final)
  const propagateKnockoutWinners = (matches: Match[]) => {
    const qf1 = matches.find(m => m.id === 'match-qf-1');
    const qf2 = matches.find(m => m.id === 'match-qf-2');
    const qf3 = matches.find(m => m.id === 'match-qf-3');
    const qf4 = matches.find(m => m.id === 'match-qf-4');
    
    const sf1 = matches.find(m => m.id === 'match-sf-1');
    const sf2 = matches.find(m => m.id === 'match-sf-2');
    
    const finalMatch = matches.find(m => m.id === 'match-final-1');

    // Rule for SF 1: Winner of QF 1 vs Winner of QF 4
    if (sf1) {
      const prevT1 = sf1.team1Id;
      const prevT2 = sf1.team2Id;
      sf1.team1Id = qf1?.isCompleted ? qf1.winnerId : null;
      sf1.team2Id = qf4?.isCompleted ? qf4.winnerId : null;

      // If team in SF changed, reset SF scores
      if (sf1.team1Id !== prevT1 || sf1.team2Id !== prevT2) {
        sf1.score1 = null;
        sf1.score2 = null;
        sf1.winnerId = null;
        sf1.isCompleted = false;
      }
    }

    // Rule for SF 2: Winner of QF 2 vs Winner of QF 3
    if (sf2) {
      const prevT1 = sf2.team1Id;
      const prevT2 = sf2.team2Id;
      sf2.team1Id = qf2?.isCompleted ? qf2.winnerId : null;
      sf2.team2Id = qf3?.isCompleted ? qf3.winnerId : null;

      // If team in SF changed, reset SF scores
      if (sf2.team1Id !== prevT1 || sf2.team2Id !== prevT2) {
        sf2.score1 = null;
        sf2.score2 = null;
        sf2.winnerId = null;
        sf2.isCompleted = false;
      }
    }

    // Rule for Final: Winner of SF 1 vs Winner of SF 2
    if (finalMatch && sf1 && sf2) {
      const prevT1 = finalMatch.team1Id;
      const prevT2 = finalMatch.team2Id;
      finalMatch.team1Id = sf1.isCompleted ? sf1.winnerId : null;
      finalMatch.team2Id = sf2.isCompleted ? sf2.winnerId : null;

      // If team in Final changed, reset Final scores
      if (finalMatch.team1Id !== prevT1 || finalMatch.team2Id !== prevT2) {
        finalMatch.score1 = null;
        finalMatch.score2 = null;
        finalMatch.winnerId = null;
        finalMatch.isCompleted = false;
      }
    }
  };

  // Helper to generate a realistic pickleball score (e.g. 11-7, 15-13, 11-9)
  const generateRandomScore = (): [number, number] => {
    // Standard pickleball is played to 11 (win by 2) or 15
    const target = Math.random() > 0.5 ? 11 : 15;
    const loserScore = Math.floor(Math.random() * (target - 2));
    
    // Sometimes play extra points (e.g. 13-11, 16-14)
    if (Math.random() > 0.8) {
      const extra = Math.floor(Math.random() * 4) + 1;
      return [target + extra, target + extra - 2];
    }

    return Math.random() > 0.5 ? [target, loserScore] : [loserScore, target];
  };

  // Autofill Group Stage matches for immediate testing
  const simulateGroupStage = () => {
    setState(prev => {
      const updatedMatches = prev.matches.map(m => {
        if (m.stage !== 'group') return m;

        const [s1, s2] = generateRandomScore();
        return {
          ...m,
          score1: s1,
          score2: s2,
          winnerId: s1 > s2 ? m.team1Id : m.team2Id,
          isCompleted: true
        };
      });

      return {
        ...prev,
        matches: updatedMatches
      };
    });
  };

  // Autofill Knockout Stage matches for immediate testing
  const simulateKnockout = () => {
    setState(prev => {
      // First, ensure matches has been generated for knockout
      // Check if QFs have teams, if not generate them first!
      let updatedMatches = [...prev.matches];
      
      const hasQfTeams = updatedMatches.some(m => m.stage === 'qf' && m.team1Id !== null);
      
      if (!hasQfTeams) {
        // We need to fetch seeds and populate QF matches
        // Standings computed based on current matches
        // We'll calculate mock standings from the updated group matches
        // Let's do this safely by first seeding QF
        return prev; // Return and ask user to press "Advance to Knockout" first, or we can handle it in the UI!
      }

      // Simulate QFs
      for (let i = 1; i <= 4; i++) {
        const qf = updatedMatches.find(m => m.id === `match-qf-${i}`);
        if (qf && !qf.isCompleted && qf.team1Id && qf.team2Id) {
          const [s1, s2] = generateRandomScore();
          qf.score1 = s1;
          qf.score2 = s2;
          qf.winnerId = s1 > s2 ? qf.team1Id : qf.team2Id;
          qf.isCompleted = true;
        }
      }

      // Propagate QFs to SFs
      propagateKnockoutWinners(updatedMatches);

      // Simulate SFs
      for (let i = 1; i <= 2; i++) {
        const sf = updatedMatches.find(m => m.id === `match-sf-${i}`);
        if (sf && !sf.isCompleted && sf.team1Id && sf.team2Id) {
          const [s1, s2] = generateRandomScore();
          sf.score1 = s1;
          sf.score2 = s2;
          sf.winnerId = s1 > s2 ? sf.team1Id : sf.team2Id;
          sf.isCompleted = true;
        }
      }

      // Propagate SFs to Final
      propagateKnockoutWinners(updatedMatches);

      // Simulate Final
      const finalMatch = updatedMatches.find(m => m.id === 'match-final-1');
      let championId = prev.championId;
      let stage = prev.stage;

      if (finalMatch && !finalMatch.isCompleted && finalMatch.team1Id && finalMatch.team2Id) {
        const [s1, s2] = generateRandomScore();
        finalMatch.score1 = s1;
        finalMatch.score2 = s2;
        finalMatch.winnerId = s1 > s2 ? finalMatch.team1Id : finalMatch.team2Id;
        finalMatch.isCompleted = true;
        championId = finalMatch.winnerId;
        stage = 'finished';
      }

      return {
        ...prev,
        matches: updatedMatches,
        championId,
        stage
      };
    });
  };

  // Reset the entire tournament state
  const resetTournament = () => {
    setState(getInitialState());
  };

  return {
    state,
    isClient,
    updateTeamName,
    getAllStandings,
    getKnockoutSeeds,
    startTournament,
    isGroupStageComplete,
    generateKnockoutBracket,
    recordScore,
    simulateGroupStage,
    simulateKnockout,
    resetTournament
  };
};
