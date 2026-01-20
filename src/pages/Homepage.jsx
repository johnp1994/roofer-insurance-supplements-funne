import { useState } from 'react';
import Navigation from '../components/Navigation';
import {
    HERO, AGITATION, SOLUTION, WHAT_IT_DOES, FOOTER
} from '../content/copy';
import './Homepage.css';

export default function Homepage() {
    // Redirect to signup page
    const handleSignupRedirect = () => {
        window.location.href = '/signup';
    };

    return (
        <div className="homepage">
            <Navigation
                onLoginClick={handleSignupRedirect}
                onGetStartedClick={handleSignupRedirect}
            />

            {/* HERO SECTION */}
            <section className="hero" id="hero">
                <div className="hero-content">
                    <h1>{HERO.headline}</h1>
                    <p className="subheadline">{HERO.subheadline}</p>

                    {/* Visual Step Process */}
                    <div className="hero-steps">
                        <div className="step-item">
                            <div className="step-icon">📤</div>
                            <span>Upload photos</span>
                        </div>
                        <div className="step-arrow">→</div>
                        <div className="step-item">
                            <div className="step-icon">🗂️</div>
                            <span>We organize</span>
                        </div>
                        <div className="step-arrow">→</div>
                        <div className="step-item">
                            <div className="step-icon">📦</div>
                            <span>Get supplement report</span>
                        </div>
                    </div>

                    <div className="hero-cta-centered">
                        <button onClick={handleSignupRedirect} className="hero-primary-btn">
                            {HERO.ctaPrimary} →
                        </button>
                    </div>
                </div>
            </section>

            {/* AGITATION - Real Pain Points */}
            <section className="agitation-section">
                <div className="section-content">
                    <h2>{AGITATION.sectionTitle}</h2>
                    <p className="section-intro">{AGITATION.intro}</p>

                    <ul className="pain-points">
                        {AGITATION.painPoints.map((point, index) => (
                            <li key={index}>{point}</li>
                        ))}
                    </ul>

                    <p className="closing-line">{AGITATION.closingLine}</p>
                </div>
            </section>

            {/* SOLUTION POSITIONING */}
            <section className="solution-section" id="how-it-works">
                <div className="section-content">
                    <h2 className="solution-headline">{SOLUTION.headline}</h2>
                    <p className="solution-tagline">{SOLUTION.tagline}</p>
                    <p className="solution-description">{SOLUTION.description}</p>

                    <ul className="solution-benefits">
                        {SOLUTION.benefits.map((benefit, index) => (
                            <li key={index}>{benefit}</li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* WHAT IT DOES */}
            <section className="what-it-does-section" id="features">
                <div className="section-content">
                    <h2>{WHAT_IT_DOES.sectionTitle}</h2>
                    <p className="section-intro">{WHAT_IT_DOES.intro}</p>

                    <ul className="features-list">
                        {WHAT_IT_DOES.features.map((feature, index) => (
                            <li key={index}>✔ {feature}</li>
                        ))}
                    </ul>

                    <p className="tagline">{WHAT_IT_DOES.tagline}</p>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="final-cta" id="pricing">
                <div className="section-content">
                    <h2>Stop Losing Supplements to Missing Documentation</h2>
                    <p className="promise">If you're tired of supplements dying in the inbox because someone never sent the last 10%, this will feel like oxygen.</p>

                    <div className="final-cta-simple">
                        <button onClick={handleSignupRedirect} className="hero-primary-btn">
                            Start for Free →
                        </button>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="footer">
                <div className="footer-content">
                    <p className="disclaimer">{FOOTER.disclaimer}</p>
                    <div className="footer-links">
                        <a href={FOOTER.links.privacy}>Privacy</a>
                        <a href={FOOTER.links.terms}>Terms</a>
                        <a href={FOOTER.links.contact}>Contact</a>
                    </div>
                    <p className="copyright">{FOOTER.copyright}</p>
                </div>
            </footer>
        </div>
    );
}
