import React from 'react';
import { Team } from '../app/types';

interface TeamManagerProps {
  teams: Team[];
  updateTeamName: (id: string, name: string) => void;
  startTournament: () => void;
  isStarted: boolean;
}

export const TeamManager: React.FC<TeamManagerProps> = ({
  teams,
  updateTeamName,
  startTournament,
  isStarted
}) => {
  const groups: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];

  return (
    <div className="fade-in">
      <div className="alert-banner">
        <span>✈️</span>
        <div>
          <strong>Vietnam Airlines Pickleball Tournament Teams</strong>
          <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.9 }}>
            {isStarted 
              ? "The tournament has started! You can still adjust player names here if needed, and changes will reflect across group stage and brackets."
              : "Set up the player or team names below before starting the tournament."}
          </p>
        </div>
      </div>

      <div className="teams-setup-grid">
        {groups.map(g => {
          const groupTeams = teams.filter(t => t.group === g);
          return (
            <div key={g} className="premium-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', letterSpacing: '0.05em' }}>
                  TABLE {g}
                </h3>
                <span className="rank-badge rank-top-2">4</span>
              </div>
              
              <div className="team-input-group">
                {groupTeams.map((t, idx) => (
                  <div key={t.id} className="team-input-row">
                    <span className="team-number">#{idx + 1}</span>
                    <input
                      type="text"
                      className="team-text-input"
                      value={t.name}
                      onChange={(e) => updateTeamName(t.id, e.target.value)}
                      placeholder={`Team ${idx + 1}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {!isStarted && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2.5rem' }}>
          <button className="btn-gold" onClick={startTournament} style={{ padding: '1rem 2.5rem', fontSize: '1rem' }}>
            🏆 Start Pickleball Tournament
          </button>
        </div>
      )}
    </div>
  );
};
export default TeamManager;
