import React from 'react';
import { Team, Match, KnockoutSeed } from '../app/types';

interface BracketProps {
  teams: Team[];
  matches: Match[];
  recordScore: (matchId: string, score1: string, score2: string) => void;
  simulateKnockout: () => void;
  seeds: KnockoutSeed[];
}

export const Bracket: React.FC<BracketProps> = ({
  teams,
  matches,
  recordScore,
  simulateKnockout,
  seeds
}) => {
  // Extract matches by round
  const qfMatches = matches.filter(m => m.stage === 'qf');
  const sfMatches = matches.filter(m => m.stage === 'sf');
  const finalMatch = matches.find(m => m.stage === 'final');

  // Helper to get team name & seed by ID
  const getTeamDetails = (teamId: string | null) => {
    if (!teamId) return { name: 'TBD', seedText: '' };
    
    const team = teams.find(t => t.id === teamId);
    const seedInfo = seeds.find(s => s.teamId === teamId);
    
    return {
      name: team ? team.name : teamId,
      seedText: seedInfo ? `Seed ${seedInfo.seed}` : ''
    };
  };

  const renderKnockoutMatch = (match: Match) => {
    const t1 = getTeamDetails(match.team1Id);
    const t2 = getTeamDetails(match.team2Id);

    const isT1Winner = match.isCompleted && match.score1 !== null && match.score2 !== null && match.score1 > match.score2;
    const isT2Winner = match.isCompleted && match.score1 !== null && match.score2 !== null && match.score2 > match.score1;

    return (
      <div key={match.id} className="bracket-match-card">
        <div className="match-header" style={{ marginBottom: '0.5rem' }}>
          <span>{match.label}</span>
          {match.isCompleted ? (
            <span style={{ color: 'var(--vn-teal)', fontWeight: 'bold' }}>✓ Final</span>
          ) : (
            <span style={{ color: 'var(--text-muted)' }}>Live</span>
          )}
        </div>

        {/* Team 1 Row */}
        <div className={`match-team-row ${isT1Winner ? 'team-winner' : match.isCompleted ? 'team-loser' : ''}`} style={{ padding: '0.35rem 0.5rem', borderRadius: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
            {t1.seedText && <span className="seed-badge">{t1.seedText}</span>}
            <span className="match-team-name" style={{ fontSize: '0.875rem' }}>{t1.name}</span>
          </div>
          <input
            type="number"
            className="score-input"
            min="0"
            disabled={!match.team1Id || !match.team2Id}
            value={match.score1 === null ? '' : match.score1}
            onChange={(e) => recordScore(match.id, e.target.value, match.score2 === null ? '' : match.score2.toString())}
            placeholder="-"
            style={{ width: '40px', height: '28px', fontSize: '0.9rem' }}
          />
        </div>

        {/* Team 2 Row */}
        <div className={`match-team-row ${isT2Winner ? 'team-winner' : match.isCompleted ? 'team-loser' : ''}`} style={{ padding: '0.35rem 0.5rem', borderRadius: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
            {t2.seedText && <span className="seed-badge">{t2.seedText}</span>}
            <span className="match-team-name" style={{ fontSize: '0.875rem' }}>{t2.name}</span>
          </div>
          <input
            type="number"
            className="score-input"
            min="0"
            disabled={!match.team1Id || !match.team2Id}
            value={match.score2 === null ? '' : match.score2}
            onChange={(e) => recordScore(match.id, match.score1 === null ? '' : match.score1.toString(), e.target.value)}
            placeholder="-"
            style={{ width: '40px', height: '28px', fontSize: '0.9rem' }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--vn-teal-dark)', margin: 0 }}>
            🏆 Tournament Championship Bracket
          </h2>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Single elimination bracket. Enter scores to advance winners automatically to the next round.
          </p>
        </div>
        <div>
          <button className="btn-teal-outline" onClick={simulateKnockout}>
            ⚡ Auto-Simulate Knockout Stage
          </button>
        </div>
      </div>

      {/* Bracket Tree Columns */}
      <div className="premium-card" style={{ padding: '2rem 1.5rem', overflowX: 'auto' }}>
        <div className="bracket-wrapper">
          
          {/* Quarter Finals */}
          <div className="bracket-column">
            <div className="bracket-column-title">Quarter Finals</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', height: '100%', justifyContent: 'space-around' }}>
              {qfMatches.map((m, idx) => (
                <div key={m.id} className="bracket-match-container">
                  {renderKnockoutMatch(m)}
                  {/* Right connector line to SF */}
                  <div className="connector-right" style={{ 
                    height: idx % 2 === 0 ? '55px' : '55px',
                    borderRight: '2px solid var(--border-color)',
                    borderTop: idx % 2 === 0 ? '2px solid var(--border-color)' : 'none',
                    borderBottom: idx % 2 !== 0 ? '2px solid var(--border-color)' : 'none',
                    top: idx % 2 === 0 ? '50%' : 'auto',
                    bottom: idx % 2 !== 0 ? '50%' : 'auto',
                    borderRadius: idx % 2 === 0 ? '0 8px 0 0' : '0 0 8px 0',
                    width: '1.6rem',
                    right: '-1.6rem'
                  }}></div>
                </div>
              ))}
            </div>
          </div>

          {/* Semi Finals */}
          <div className="bracket-column" style={{ justifyContent: 'space-around' }}>
            <div className="bracket-column-title">Semi Finals</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9rem', height: '100%', justifyContent: 'space-around' }}>
              {sfMatches.map((m, idx) => (
                <div key={m.id} className="bracket-match-container">
                  {/* Left connector from QFs */}
                  <div className="connector-left" style={{ 
                    left: '-1.6rem', 
                    width: '1.6rem',
                    height: '2px',
                    backgroundColor: 'var(--border-color)'
                  }}></div>
                  
                  {renderKnockoutMatch(m)}

                  {/* Right connector to Final */}
                  <div className="connector-right" style={{ 
                    height: idx === 0 ? '110px' : '110px',
                    borderRight: '2px solid var(--border-color)',
                    borderTop: idx === 0 ? '2px solid var(--border-color)' : 'none',
                    borderBottom: idx !== 0 ? '2px solid var(--border-color)' : 'none',
                    top: idx === 0 ? '50%' : 'auto',
                    bottom: idx !== 0 ? '50%' : 'auto',
                    borderRadius: idx === 0 ? '0 8px 0 0' : '0 0 8px 0',
                    width: '1.6rem',
                    right: '-1.6rem'
                  }}></div>
                </div>
              ))}
            </div>
          </div>

          {/* Grand Final */}
          <div className="bracket-column" style={{ justifyContent: 'center' }}>
            <div className="bracket-column-title">Grand Final</div>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
              {finalMatch && (
                <div className="bracket-match-container">
                  {/* Left connector from SFs */}
                  <div className="connector-left" style={{ 
                    left: '-1.6rem', 
                    width: '1.6rem',
                    height: '2px',
                    backgroundColor: 'var(--border-color)'
                  }}></div>
                  {renderKnockoutMatch(finalMatch)}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
      
      {/* Legend */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '2rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ display: 'inline-block', width: '16px', height: '16px', borderRadius: '4px', backgroundColor: 'var(--win-blue-bg)', border: '1px solid var(--win-blue-border)' }}></span>
          <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--win-blue)' }}>Match Winner (Blue Color)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ display: 'inline-block', width: '16px', height: '16px', borderRadius: '4px', backgroundColor: 'var(--loss-red-bg)', border: '1px solid var(--loss-red-border)' }}></span>
          <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--loss-red)' }}>Match Loser (Red Color)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            * Note: If scores are tied, adjust inputs until a winner is determined. Pickleball matches cannot end in ties.
          </span>
        </div>
      </div>
    </div>
  );
};
export default Bracket;
