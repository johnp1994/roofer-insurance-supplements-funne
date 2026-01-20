import { useState } from 'react';
import EmailOptInForm from '../components/EmailOptInForm';
import './Signup.css';

export default function Signup() {
    return (
        <div className="signup-page">
            <div className="signup-container">
                <div className="signup-header">
                    <a href="/" className="signup-logo">SupplementStack</a>
                    <h1>Coming Very Soon</h1>
                    <p className="signup-benefit">
                        Sign up now to get <strong>your first month free</strong> when we launch.
                    </p>
                </div>

                <div className="signup-form-card">
                    <EmailOptInForm
                        variant="modal"
                        buttonText="Get Promo Code"
                        placeholder="Enter your work email"
                        onSuccess={() => window.location.href = '/thank-you'}
                    />
                    <p className="signup-privacy">
                        No spam. Unsubscribe anytime. Get your first month free.
                    </p>
                </div>
            </div>
        </div>
    );
}
