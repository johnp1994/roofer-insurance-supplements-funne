import { useState } from 'react';
import './EmailOptInForm.css';

export default function EmailOptInForm({
    variant = 'default',
    buttonText = 'Get Early Access',
    placeholder = 'Enter your email',
    onSuccess
}) {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const validateEmail = (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!email) {
            setError('Please enter your email address');
            return;
        }

        if (!validateEmail(email)) {
            setError('Please enter a valid email address');
            return;
        }

        setIsLoading(true);

        try {
            // TODO: Replace with actual webhook URL
            const webhookUrl = 'YOUR_N8N_WEBHOOK_URL_HERE';

            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    timestamp: new Date().toISOString(),
                    source: 'supplementstack_waitlist',
                    variant
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to submit');
            }

            setSuccess(true);
            setEmail('');

            // Call onSuccess callback if provided
            if (onSuccess) {
                setTimeout(() => {
                    onSuccess();
                }, 500);
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
            console.error('Form submission error:', err);
        } finally {
            setIsLoading(false);
        }
    };

    if (success && !onSuccess) {
        return (
            <div className="form-success">
                <div className="success-icon">✓</div>
                <p>You're on the list! Check your email for confirmation.</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className={`email-form ${variant} ${error ? 'error' : ''}`}>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={placeholder}
                disabled={isLoading}
            />
            <button
                type="submit"
                disabled={isLoading}
            >
                {isLoading ? 'Submitting...' : buttonText}
                {!isLoading && <span className="arrow">→</span>}
            </button>
            {error && <p className="form-error">{error}</p>}
        </form>
    );
}
