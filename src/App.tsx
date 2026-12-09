
import { useState } from 'react';

const modules = [
  {
    id: 'govmetrix',
    name: 'GOVMETRIX',
    title: 'Government Performance Analytics',
    icon: '📊',
    color: '#268fff',
    description: 'Explore public performance indicators, governance data and accountability metrics.'
  },
  {
    id: 'connect',
    name: 'CIVITAS CONNECT',
    title: 'Citizen Engagement',
    icon: '🤝',
    color: '#21cf91',
    description: 'Submit civic complaints, track their progress and engage with public services.'
  },
  {
    id: 'insight',
    name: 'CIVITAS INSIGHT',
    title: 'AI Civic Intelligence',
    icon: '🧠',
    color: '#9b79ff',
    description: 'Understand civic issues through AI-powered insights and analysis.'
  },
  {
    id: 'projects',
    name: 'CIVITAS PROJECTS',
    title: 'Public Project Monitoring',
    icon: '🏗️',
    color: '#f5a34c',
    description: 'Explore public projects, milestones and their implementation progress.'
  },
  {
    id: 'veritas',
    name: 'CIVITAS VERITAS',
    title: 'Evidence-Based Verification',
    icon: '🔎',
    color: '#21d6ce',
    description: 'Organize supporting evidence and review civic information responsibly.'
  }
];

export default function App() {
  const [activeModule, setActiveModule] = useState<string | null>(null);

  const selected = modules.find(m => m.id === activeModule);

  return (
    <div className="app">
      <nav className="navbar">
        <div className="brand">
          <span className="brand-mark">C</span>
          CIVITAS
        </div>
        <button className="nav-button" onClick={() => setActiveModule(null)}>
          {activeModule ? '← Home' : 'Explore Platform'}
        </button>
      </nav>

      {!selected ? (
        <>
          <section className="hero">
            <div className="hero-content">
              <div className="eyebrow">CIVIC INTELLIGENCE • PUBLIC ACCOUNTABILITY</div>
              <h1>Building a More Transparent and Accountable Society.</h1>
              <p>
                An integrated civic intelligence platform connecting citizens,
                public information and accountability through technology.
              </p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => document.getElementById('modules')?.scrollIntoView({ behavior: 'smooth' })}>
                  Explore Modules →
                </button>
                <button className="secondary-button" onClick={() => setActiveModule('connect')}>
                  Citizen Connect
                </button>
              </div>
              <div className="hero-note">
                <span className="status-dot" />
                Five integrated civic intelligence modules
              </div>
            </div>

            <div className="hero-visual">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="visual-center">CIVITAS</div>
              <div className="visual-tag tag-one">Transparency</div>
              <div className="visual-tag tag-two">Accountability</div>
              <div className="visual-tag tag-three">Intelligence</div>
            </div>
          </section>

          <section className="intro" id="modules">
            <div className="section-label">OUR ECOSYSTEM</div>
            <h2>Five Modules. One Civic Vision.</h2>
            <p>Choose a module to explore its capabilities.</p>
          </section>

          <section className="modules">
            {modules.map((module, index) => (
              <button
                key={module.id}
                className="module-card"
                onClick={() => {
                  setActiveModule(module.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                style={{ cursor: 'pointer', textAlign: 'left', color: 'inherit' }}
              >
                <div className="card-top">
                  <span className="module-number">0{index + 1}</span>
                  <span className="module-icon">{module.icon}</span>
                </div>
                <h3>{module.name}</h3>
                <p>{module.title}</p>
                <span className="module-link">Explore Module →</span>
              </button>
            ))}
          </section>

          <section className="mission">
            <div>
              <div className="section-label">OUR MISSION</div>
              <h2>Technology for public good.</h2>
            </div>
            <p>
              CIVITAS aims to make civic information easier to understand,
              public services easier to navigate and accountability more accessible.
            </p>
          </section>
        </>
      ) : (
        <main style={{ maxWidth: 1100, margin: 'auto', padding: '65px 5%', minHeight: '70vh' }}>
          <div className="section-label">CIVITAS PLATFORM / MODULE</div>
          <div style={{ fontSize: 55, marginTop: 25 }}>{selected.icon}</div>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 52px)', margin: '15px 0', fontFamily: 'Space Grotesk' }}>
            {selected.name}
          </h1>
          <h2 style={{ color: selected.color, marginBottom: 20 }}>{selected.title}</h2>
          <p style={{ color: '#b8c7df', lineHeight: 1.8, maxWidth: 700 }}>
            {selected.description}
          </p>

          <div style={{
            marginTop: 35,
            padding: 28,
            border: `1px solid ${selected.color}70`,
            borderRadius: 18,
            background: '#12243d'
          }}>
            <h2 style={{ marginBottom: 15 }}>Module Overview</h2>
            <p style={{ color: '#b8c7df', lineHeight: 1.8 }}>
              This module is part of the CIVITAS civic intelligence ecosystem.
              Its interface and core workflows are being developed.
              Data and services will be connected as implementation progresses.
            </p>
            <p style={{ color: '#f5bd50', marginTop: 20, fontSize: 13 }}>
              Prototype module — live government integrations are not yet connected.
            </p>
          </div>

          <button
            className="primary-button"
            style={{ border: 0, marginTop: 28 }}
            onClick={() => {
              setActiveModule(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            ← Back to CIVITAS Home
          </button>
        </main>
      )}

      <footer className="footer-brand">
        CIVITAS • INTELLIGENCE FOR PUBLIC GOOD
      </footer>
    </div>
  );
}
