function LandingPage({ onLoginClick, onApplyClick }) {
  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="landing-navbar">
        <a href="#home" className="school-brand">
          <div className="school-logo">
            {" "}
            <img
              src="/bright-future-logo.png"
              alt="Bright Future School Logo"
              className="school-logo"
            />
          </div>
          <div>
            <h2>BRIGHT FUTURE</h2>
            <span>SCHOOL</span>
          </div>
        </a>

        <div className="landing-nav-links">
          <a href="#home">Home</a>
          <a href="#about">About Us</a>
          <a href="#programs">Our Programs</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="landing-nav-buttons">
          <button className="nav-login-btn" onClick={onLoginClick}>
            Login
          </button>

          <button className="nav-apply-btn" onClick={onApplyClick}>
            Apply Now
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="hero-content">
          <span className="hero-tag">WELCOME TO BRIGHT FUTURE SCHOOL</span>

          <h1>
            Building Bright Minds,
            <span> Creating Brighter Futures.</span>
          </h1>

          <p>
            We provide quality education in a supportive and inspiring
            environment where every student is encouraged to learn, grow, and
            achieve excellence.
          </p>

          <div className="hero-buttons">
            <button className="hero-primary-btn" onClick={onApplyClick}>
              Apply for Admission
            </button>

            <button className="hero-secondary-btn" onClick={onLoginClick}>
              Student Portal
            </button>
          </div>

          <div className="hero-highlights">
            <div>
              <strong>Quality</strong>
              <span>Education</span>
            </div>
            <div>
              <strong>Modern</strong>
              <span>Learning</span>
            </div>
            <div>
              <strong>Bright</strong>
              <span>Future</span>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=85"
            alt="Students learning in a classroom"
          />
          <div className="hero-image-caption">
            <span>Learn Today.</span>
            <strong>Lead Tomorrow.</strong>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section" id="about">
        <div className="section-heading">
          <span>WHO WE ARE</span>
          <h2>Education That Inspires Excellence</h2>
          <p>
            At Bright Future School, we believe every child deserves the
            opportunity to discover their potential. Our goal is to develop
            confident, responsible, and knowledgeable individuals.
          </p>
        </div>

        <div className="about-cards">
          <div className="about-card">
            <div className="about-icon">📚</div>
            <h3>Quality Education</h3>
            <p>
              We encourage academic excellence through effective teaching and
              meaningful learning experiences.
            </p>
          </div>

          <div className="about-card">
            <div className="about-icon">💡</div>
            <h3>Modern Learning</h3>
            <p>
              We promote creativity, technology, critical thinking, and
              practical knowledge.
            </p>
          </div>

          <div className="about-card">
            <div className="about-icon">🌟</div>
            <h3>Student Development</h3>
            <p>
              We support students in developing confidence, discipline,
              leadership, and good character.
            </p>
          </div>
        </div>
      </section>

      {/* Programs Section */}
      <section className="programs-section" id="programs">
        <div className="section-heading">
          <span>WHAT WE OFFER</span>
          <h2>Learning for a Brighter Tomorrow</h2>
          <p>
            Our learning environment supports students at different stages of
            their educational journey.
          </p>
        </div>

        <div className="programs-grid">
          <div className="program-card">
            <img
              src="https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=700&q=85"
              alt="Young children learning"
            />
            <div>
              <h3>Early Learning</h3>
              <p>
                Building strong educational foundations, curiosity, and
                confidence.
              </p>
            </div>
          </div>

          <div className="program-card">
            <img
              src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=700&q=85"
              alt="Students in a classroom"
            />
            <div>
              <h3>Primary Education</h3>
              <p>
                Developing essential knowledge, skills, and a love for learning.
              </p>
            </div>
          </div>

          <div className="program-card">
            <img
              src="https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=700&q=85"
              alt="Secondary school students studying"
            />
            <div>
              <h3>Secondary Education</h3>
              <p>
                Preparing students for higher education and future
                opportunities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Admission Call to Action */}
      <section className="admission-section">
        <div>
          <span>YOUR CHILD'S FUTURE STARTS HERE</span>
          <h2>Give Your Child the Opportunity to Shine.</h2>
          <p>
            Begin the admission process today and take the first step towards a
            brighter future.
          </p>
        </div>

        <button onClick={onApplyClick}>Start Application →</button>
      </section>

      {/* Footer */}
      <footer className="landing-footer" id="contact">
        <div className="footer-content">
          <div>
            <h2>BRIGHT FUTURE SCHOOL</h2>
            <p>
              Building bright minds and creating brighter futures through
              quality education.
            </p>
          </div>

          <div>
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#programs">Our Programs</a>
          </div>

          <div>
            <h3>Get Started</h3>
            <button onClick={onLoginClick}>Student Login</button>
            <button onClick={onApplyClick}>Apply for Admission</button>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} Bright Future School. All rights
          reserved. || Designed By: Azuama Odinaka Maximus
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
