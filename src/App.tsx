
const modules = [
  {
    number: "01",
    name: "GOVMETRIX",
    title: "Government Performance Analytics",
    description: "Understand public performance through transparent data, metrics and insights.",
    icon: "▥",
  },
  {
    number: "02",
    name: "CIVITAS CONNECT",
    title: "Citizen Engagement",
    description: "Submit civic complaints, track progress and participate in public governance.",
    icon: "◎",
  },
  {
    number: "03",
    name: "CIVITAS INSIGHT",
    title: "AI-Powered Civic Intelligence",
    description: "Transform civic information into meaningful insights and analysis.",
    icon: "✳",
  },
  {
    number: "04",
    name: "CIVITAS PROJECTS",
    title: "Public Project Monitoring",
    description: "Explore public projects, milestones and their reported progress.",
    icon: "⌂",
  },
  {
    number: "05",
    name: "CIVITAS VERITAS",
    title: "Evidence-Based Verification",
    description: "Organise supporting evidence for transparent, human-reviewed verification.",
    icon: "◇",
  },
];

function App() {
  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#">
          <span className="brand-mark">C</span>
          <span>
            <strong>CIVITAS</strong>
            <small>CIVIC INTELLIGENCE</small>
          </span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#modules">Our Modules</a>
          <a href="#about">About</a>
        </nav>

        <a className="nav-button" href="#modules">Explore Platform ↗</a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              A NEW APPROACH TO PUBLIC ACCOUNTABILITY
            </span>

            <h1>
              Empowering Citizens.
              <br />
              <span>Strengthening Governance.</span>
            </h1>

            <p>
              CIVITAS is an integrated civic intelligence platform
              designed to connect citizens, public institutions and
              transparent data through technology.
            </p>

            <div className="hero-actions">
              <a className="primary-button" href="#modules">
                Explore CIVITAS <span>→</span>
              </a>
              <a className="secondary-button" href="#about">
                Discover Our Mission
              </a>
            </div>

            <div className="hero-note">
              <span className="status-dot" />
              BUILDING A MORE ACCOUNTABLE PUBLIC ECOSYSTEM
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="visual-center">
              <span>✦</span>
              <strong>CIVITAS</strong>
              <small>INTELLIGENCE FOR EVERYONE</small>
            </div>
            <div className="visual-tag tag-one">CITIZENS</div>
            <div className="visual-tag tag-two">DATA</div>
            <div className="visual-tag tag-three">GOVERNANCE</div>
          </div>
        </section>

        <section className="intro" id="about">
          <span className="section-label">THE CIVITAS ECOSYSTEM</span>
          <h2>One platform. Five powerful modules.</h2>
          <p>
            An integrated approach to civic participation, public
            transparency, project monitoring and evidence-based
            accountability.
          </p>
        </section>

        <section className="modules" id="modules">
          {modules.map((module) => (
            <article className="module-card" key={module.number}>
              <div className="card-top">
                <span className="module-number">{module.number}</span>
                <span className="module-icon">{module.icon}</span>
              </div>
              <h3>{module.name}</h3>
              <h4>{module.title}</h4>
              <p>{module.description}</p>
              <span className="module-link">Explore module ↗</span>
            </article>
          ))}
        </section>

        <section className="mission">
          <span className="section-label">OUR VISION</span>
          <h2>Technology in service of the public good.</h2>
          <p>
            Making civic information more accessible and encouraging
            informed participation in public accountability.
          </p>
        </section>
      </main>

      <footer>
        <div className="footer-brand">CIVITAS</div>
        <p>AI-Powered Civic Intelligence & Public Accountability Platform</p>
        <small>© 2026 CIVITAS. An independent project initiative.</small>
      </footer>
    </div>
  );
}

export default App;
  
