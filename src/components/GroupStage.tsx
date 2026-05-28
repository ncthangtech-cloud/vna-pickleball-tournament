import React from 'react';
import { Team, Match, GroupStandings } from '../app/types';

interface GroupStageProps {
  teams: Team[];
  matches: Match[];
  standings: Record<'A' | 'B' | 'C', GroupStandings[]>;
  recordScore: (matchId: string, score1: string, score2: string) => void;
  isComplete: boolean;
  generateKnockoutBracket: () => void;
  simulateGroupStage: () => void;
}

export const GroupStage: React.FC<GroupStageProps> = ({
  teams,
  matches,
  standings,
  recordScore,
  isComplete,
  generateKnockoutBracket,
  simulateGroupStage
}) => {
  const groups: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];

  // Helper to get team name by ID
  const getTeamName = (id: string | null) => {
    if (!id) return 'TBD';
    return teams.find(t => t.id === id)?.name || id;
  };

  const renderStatusBadge = (status: GroupStandings['qualificationStatus']) => {
    switch (status) {
      case 'qualified_top2':
        return <span className="status-badge status-qualified">✓ Top 2</span>;
      case 'qualified_best3rd':
        return <span className="status-badge status-qualified" style={{ backgroundColor: 'rgba(197, 160, 89, 0.2)', color: '#8a651a', borderColor: 'var(--vn-gold)' }}>✓ Best 3rd</span>;
      case 'eliminated':
        return <span className="status-badge status-eliminated">Eliminated</span>;
      case 'pending':
      default:
        return <span className="status-badge status-pending">In Progress</span>;
    }
  };

  const renderRankBadge = (rank: number, status: GroupStandings['qualificationStatus']) => {
    let badgeClass = 'rank-badge rank-other';
    if (status === 'qualified_top2') {
      badgeClass = 'rank-badge rank-top-2';
    } else if (status === 'qualified_best3rd') {
      badgeClass = 'rank-badge rank-best-3rd';
    }
    return <span className={badgeClass}>{rank}</span>;
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--vn-teal-dark)', margin: 0 }}>
            Round 1: Group Stage (Table A, B, C)
          </h2>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Each table plays a round-robin. 2 best teams of each table and the 2 best 3rd place teams qualify.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-teal-outline" onClick={simulateGroupStage}>
            ⚡ Auto-Simulate Group Stage
          </button>
          {isComplete && (
            <button className="btn-gold" onClick={generateKnockoutBracket}>
              🏆 Advance to Quarter Finals
            </button>
          )}
        </div>
      </div>

      {!isComplete && (
        <div className="alert-banner" style={{ borderLeftColor: 'var(--vn-gold)' }}>
          <span>ℹ️</span>
          <div>
            <strong>Tournament Progress</strong>
            <p style={{ margin: 0, fontSize: '0.85rem' }}>
              Please enter scores for all 18 matches across Group A, B, and C. The standings will automatically update. Once all matches are completed, the <strong>"Advance to Quarter Finals"</strong> button will light up!
            </p>
          </div>
        </div>
      )}

      {groups.map(g => {
        const groupMatches = matches.filter(m => m.stage === 'group' && m.group === g);
        const groupStandings = standings[g];

        return (
          <div key={g} className="premium-card" style={{ marginBottom: '2.5rem' }}>
            <h3 style={{ fontSize: '1.35rem', color: 'var(--vn-teal-dark)', borderBottom: '1px solid rgba(197, 160, 89, 0.15)', paddingBottom: '0.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: 'var(--vn-gold)' }}>✈️</span> Table {g} Standings & Fixtures
            </h3>

            <div className="grid-2">
              {/* Standings Column */}
              <div>
                <h4 style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--vn-gold-dark)', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                  Live Standings
                </h4>
                <div className="standings-table-container">
                  <table className="standings-table">
                    <thead>
                      <tr>
                        <th style={{ width: '50px', textAlign: 'center' }}>Pos</th>
                        <th>Team Name</th>
                        <th style={{ width: '45px', textAlign: 'center' }}>P</th>
                        <th style={{ width: '45px', textAlign: 'center' }}>W</th>
                        <th style={{ width: '45px', textAlign: 'center' }}>L</th>
                        <th style={{ width: '60px', textAlign: 'center' }}>PF</th>
                        <th style={{ width: '60px', textAlign: 'center' }}>PA</th>
                        <th style={{ width: '60px', textAlign: 'center' }}>Diff</th>
                        <th style={{ width: '100px', textAlign: 'center' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {groupStandings.map((s, idx) => (
                        <tr key={s.teamId}>
                          <td style={{ textAlign: 'center' }}>
                            {renderRankBadge(idx + 1, s.qualificationStatus)}
                          </td>
                          <td style={{ fontWeight: '600' }}>
                            {s.teamName}
                          </td>
                          <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{s.played}</td>
                          <td style={{ textAlign: 'center', color: 'var(--win-blue)', fontWeight: 'bold' }}>{s.won}</td>
                          <td style={{ textAlign: 'center', color: 'var(--loss-red)' }}>{s.lost}</td>
                          <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{s.pointsFor}</td>
                          <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{s.pointsAgainst}</td>
                          <td style={{ 
                            textAlign: 'center', 
                            fontWeight: 'bold',
                            color: s.pointDiff > 0 ? 'var(--vn-teal)' : s.pointDiff < 0 ? 'var(--loss-red)' : 'var(--text-muted)'
                          }}>
                            {s.pointDiff > 0 ? `+${s.pointDiff}` : s.pointDiff}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {renderStatusBadge(s.qualificationStatus)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Match Fixtures Column */}
              <div>
                <h4 style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--vn-gold-dark)', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                  Match Scores
                </h4>
                <div className="match-list">
                  {groupMatches.map(m => {
                    const isT1Winner = m.isCompleted && m.score1 !== null && m.score2 !== null && m.score1 > m.score2;
                    const isT2Winner = m.isCompleted && m.score1 !== null && m.score2 !== null && m.score2 > m.score1;

                    return (
                      <div key={m.id} className="match-card">
                        <div className="match-header">
                          <span>{m.label}</span>
                          {m.isCompleted ? (
                            <span style={{ color: 'var(--vn-teal)', fontWeight: 'bold' }}>✓ Done</span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>Scheduled</span>
                          )}
                        </div>

                        {/* Team 1 Row */}
                        <div className={`match-team-row ${isT1Winner ? 'team-winner' : m.isCompleted ? 'team-loser' : ''}`}>
                          <span className="match-team-name">{getTeamName(m.team1Id)}</span>
                          <div className="score-input-container">
                            <input
                              type="number"
                              className="score-input"
                              min="0"
                              value={m.score1 === null ? '' : m.score1}
                              onChange={(e) => recordScore(m.id, e.target.value, m.score2 === null ? '' : m.score2.toString())}
                              placeholder="0"
                            />
                          </div>
                        </div>

                        {/* Team 2 Row */}
                        <div className={`match-team-row ${isT2Winner ? 'team-winner' : m.isCompleted ? 'team-loser' : ''}`}>
                          <span className="match-team-name">{getTeamName(m.team2Id)}</span>
                          <div className="score-input-container">
                            <input
                              type="number"
                              className="score-input"
                              min="0"
                              value={m.score2 === null ? '' : m.score2}
                              onChange={(e) => recordScore(m.id, m.score1 === null ? '' : m.score1.toString(), e.target.value)}
                              placeholder="0"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {isComplete && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem', marginBottom: '3rem' }}>
          <button className="btn-gold" onClick={generateKnockoutBracket} style={{ padding: '1rem 3.5rem', fontSize: '1.1rem', letterSpacing: '0.05em' }}>
            🏆 Lock Group Stage & Advance to Quarter Finals
          </button>
        </div>
      )}
    </div>
  );
};
export default GroupStage;
