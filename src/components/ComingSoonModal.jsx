import { useState } from 'react';
import EmailOptInForm from './EmailOptInForm';
import './ComingSoonModal.css';

export default function ComingSoonModal({ isOpen, onClose }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose} aria-label="Close">
                    ×
                </button>

                <div className="modal-header">
                    <div className="coming-soon-badge">Coming Soon</div>
                    <h2>Join the Waitlist</h2>
                    <p>We're launching soon. Get early access and founding member perks by joining the waitlist.</p>
                </div>

                <div className="modal-body">
                    <EmailOptInForm
                        variant="modal"
                        buttonText="Get Early Access"
                        placeholder="Enter your work email"
                        onSuccess={() => {
                            // Redirect to thank you page after successful submission
                            window.location.href = '/thank-you';
                        }}
                    />

                    <p className="modal-microcopy">
                        No spam. Unsubscribe anytime. Founding members get priority + discount.
                    </p>
                </div>
            </div>
        </div>
    );
}
