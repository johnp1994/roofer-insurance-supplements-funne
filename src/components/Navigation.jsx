import { useState } from 'react';
import './Navigation.css';

export default function Navigation({ onLoginClick, onGetStartedClick }) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const scrollToSection = (sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            setIsMobileMenuOpen(false);
        }
    };

    return (
        <nav className="nav-container">
            <div className="nav-content">
                {/* Logo */}
                <div className="nav-logo" onClick={() => window.location.href = '/'}>
                    SupplementStack
                </div>

                {/* Desktop Links */}
                <div className="nav-links-desktop">
                    <button onClick={() => scrollToSection('how-it-works')} className="nav-link">Process</button>
                    <button onClick={() => scrollToSection('features')} className="nav-link">Features</button>
                    <button onClick={onGetStartedClick} className="nav-link">Pricing</button>
                </div>

                <div className="nav-actions">
                    <button className="nav-login-btn" onClick={onLoginClick}>Login</button>
                    <button className="nav-cta-btn" onClick={onGetStartedClick}>Start for Free</button>
                </div>
                {/* Mobile Hamburger */}
                <button
                    className={`mobile-menu-btn ${isMobileMenuOpen ? 'open' : ''}`}
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    aria-label="Toggle menu"
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="mobile-menu">
                    <button onClick={() => scrollToSection('how-it-works')} className="mobile-nav-link">Process</button>
                    <button onClick={() => scrollToSection('features')} className="mobile-nav-link">Features</button>
                    <button onClick={() => { onGetStartedClick(); setIsMobileMenuOpen(false); }} className="mobile-nav-link">Pricing</button>
                    <div className="mobile-nav-actions">
                        <button onClick={() => { onLoginClick(); setIsMobileMenuOpen(false); }} className="mobile-login-btn">Login</button>
                        <button onClick={() => { onGetStartedClick(); setIsMobileMenuOpen(false); }} className="mobile-cta-btn">Start for Free</button>
                    </div>
                </div>
            )}
        </nav>
    );
}
