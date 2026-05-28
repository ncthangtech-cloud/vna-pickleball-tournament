'use client';

import React, { useState } from 'react';
import { useTournament } from './hooks/useTournament';
import TeamManager from '../components/TeamManager';
import GroupStage from '../components/GroupStage';
import Bracket from '../components/Bracket';

type TabType = 'teams' | 'groups' | 'bracket';

export default function Home() {
  const {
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
  } = useTournament();

  const [activeTab, setActiveTab] = useState<TabType>('teams');

  if (!isClient) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#faf8f5', color: '#00373a', fontFamily: 'sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Loading Tournament Software...</h2>
          <p style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '0.5rem' }}>Preparing Vietnam Airlines corporate theme</p>
        </div>
      </div>
    );
  }

  const { teams, matches, stage, championId } = state;
  const standings = getAllStandings();
  const isGroupComplete = isGroupStageComplete();
  const seeds = getKnockoutSeeds();

  // Helper to find champion team name
  const getChampionName = () => {
    if (!championId) return '';
    return teams.find(t => t.id === championId)?.name || championId;
  };

  const handleResetConfirm = () => {
    if (window.confirm('⚠️ Are you sure you want to reset the entire tournament? This will clear all recorded scores and team names.')) {
      resetTournament();
      setActiveTab('teams');
    }
  };

  return (
    <div className="app-container">
      {/* Brand Header */}
      <header className="brand-header">
        <h1 className="brand-title">Vietnam Airlines</h1>
        <div className="brand-subtitle">Technical Department Pickleball Championship 2026</div>
      </header>

      {/* Champion Announcement (Shows globally when finished) */}
      {stage === 'finished' && championId && (
        <div className="champion-banner fade-in">
          <div className="champion-content">
            <svg className="champion-gold-lotus" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M50 85C50 85 36 62 36 45C36 30 50 15 50 15C50 15 64 30 64 45C64 62 50 85 50 85Z" fill="currentColor"/>
              <path d="M50 85C50 85 24 68 20 52C16 36 28 28 28 28C28 28 38 45 50 56" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M50 85C50 85 76 68 80 52C84 36 72 28 72 28C72 28 62 45 50 56" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
              <circle cx="50" cy="45" r="5" fill="#ffffff" />
            </svg>
            <div className="champion-title">Congratulations to our overall Champions!</div>
            <div className="champion-name">✈️ {getChampionName()} 🏆</div>
            <div className="champion-subtitle">Vietnam Airlines Technical Department Champions</div>
          </div>
        </div>
      )}

      {/* Tabs Navigation */}
      <nav className="tabs-container">
        <button
          className={`tab-button ${activeTab === 'teams' ? 'active' : ''}`}
          onClick={() => setActiveTab('teams')}
        >
          <span>✈️</span> Teams Setup
        </button>
        <button
          className={`tab-button ${activeTab === 'groups' ? 'active' : ''}`}
          onClick={() => setActiveTab('groups')}
          disabled={stage === 'setup'}
          style={{ opacity: stage === 'setup' ? 0.5 : 1 }}
        >
          <span>📊</span> Group Stage {isGroupComplete && '✓'}
        </button>
        <button
          className={`tab-button ${activeTab === 'bracket' ? 'active' : ''}`}
          onClick={() => setActiveTab('bracket')}
          disabled={stage === 'setup' || (stage === 'group' && !isGroupComplete)}
          style={{ opacity: (stage === 'setup' || (stage === 'group' && !isGroupComplete)) ? 0.5 : 1 }}
        >
          <span>🏆</span> Knockout Bracket {stage === 'finished' && '👑'}
        </button>
      </nav>

      {/* Active Tab Screen */}
      <main style={{ minHeight: '400px' }}>
        {activeTab === 'teams' && (
          <TeamManager
            teams={teams}
            updateTeamName={updateTeamName}
            startTournament={() => {
              startTournament();
              setActiveTab('groups');
            }}
            isStarted={stage !== 'setup'}
          />
        )}

        {activeTab === 'groups' && stage !== 'setup' && (
          <GroupStage
            teams={teams}
            matches={matches}
            standings={standings}
            recordScore={recordScore}
            isComplete={isGroupComplete}
            generateKnockoutBracket={() => {
              generateKnockoutBracket();
              setActiveTab('bracket');
            }}
            simulateGroupStage={simulateGroupStage}
          />
        )}

        {activeTab === 'bracket' && stage !== 'setup' && stage !== 'group' && (
          <Bracket
            teams={teams}
            matches={matches}
            recordScore={recordScore}
            simulateKnockout={simulateKnockout}
            seeds={seeds}
          />
        )}
      </main>

      {/* Footer Controls & Copyright */}
      <footer style={{ marginTop: '4rem', borderTop: '1px solid rgba(197, 160, 89, 0.15)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
          © 2026 Vietnam Airlines Joint Stock Company. Designed with Golden Lotus Pride.
        </p>
        <div className="dashboard-controls">
          <button className="btn-teal-outline" onClick={() => window.print()} style={{ fontSize: '0.75rem' }}>
            🖨️ Print Standings
          </button>
          <button className="btn-red-outline" onClick={handleResetConfirm} style={{ fontSize: '0.75rem' }}>
            🔄 Reset Tournament
          </button>
        </div>
      </footer>
    </div>
  );
}
