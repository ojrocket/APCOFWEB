import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => (
  <div className="apcof-home">
    <header className="apcof-home-header">
      <div>
        <p className="user-library-eyebrow">APCOF Student Portal</p>
        <h1>Andhra Pradesh College of Fisheries</h1>
        <p>Learning resources, department information, and the digital fisheries library.</p>
      </div>
      <Link className="btn btn-primary" to="/user/login">Student Sign In</Link>
    </header>
    <main className="apcof-home-content">
      <section className="apcof-home-hero">
        <div>
          <p className="user-library-eyebrow">Welcome to APCOF</p>
          <h2>Learn, explore, and continue your reading.</h2>
          <p>Sign in with your approved student account to access books and student resources.</p>
          <Link className="btn btn-primary" to="/user/login">Sign in to the student portal</Link>
        </div>
        <div className="apcof-home-bookmark">📚</div>
      </section>
      <section className="apcof-home-cards">
        <Link to="/user/events"><strong>Events</strong><span>Department programmes and gallery updates</span></Link>
        <Link to="/user/district-offices"><strong>District Offices</strong><span>Find office contacts and locations</span></Link>
        <Link to="/user/acts"><strong>Acts & G.O.s</strong><span>Read official orders and regulations</span></Link>
        <Link to="/user/pages"><strong>Information Pages</strong><span>Browse published department information</span></Link>
      </section>
      <section className="apcof-home-info-grid">
        <article>
          <p className="user-library-eyebrow">What you can do</p>
          <h2>One place for your academic and department resources</h2>
          <ul>
            <li>Search official fisheries books, reports, handbooks, and statistics.</li>
            <li>Request a book and track approval and return dates.</li>
            <li>Continue reading from the device where you last opened a book.</li>
            <li>Read current events, district office contacts, Acts, G.O.s, and schemes.</li>
          </ul>
        </article>
        <article>
          <p className="user-library-eyebrow">How the library works</p>
          <div className="apcof-home-step"><strong>01</strong><span>Sign in with your approved student account.</span></div>
          <div className="apcof-home-step"><strong>02</strong><span>Open a book and choose Borrow to send a request.</span></div>
          <div className="apcof-home-step"><strong>03</strong><span>The library approver reviews your request and sets a return date.</span></div>
          <div className="apcof-home-step"><strong>04</strong><span>Read the approved book and return it by the due date.</span></div>
        </article>
      </section>
      <section className="apcof-home-notice">
        <div>
          <p className="user-library-eyebrow">Student support</p>
          <h2>Need access to the portal?</h2>
          <p>New students can submit their roll number and year of study for approval. Requests from outside the student directory are reviewed separately by the administrator.</p>
        </div>
        <Link className="btn btn-secondary" to="/user/request-access">Request student access</Link>
      </section>
    </main>
  </div>
);

export default Home;
