import { THANK_YOU } from '../content/copy';
import './ThankYou.css';

export default function ThankYou() {
    return (
        <div className="thank-you-page">
            <div className="thank-you-content">
                <div className="success-icon-large">✓</div>
                <h1>You're On The List!</h1>
                <p className="message">Check your email for your exclusive promo code to get your first month free.</p>

                <div className="what-next">
                    <h2>What Happens Next:</h2>
                    <ol>
                        <li><strong>Check your email</strong> for your promo code.</li>
                        <li><strong>Get notified first</strong> when we launch.</li>
                        <li><strong>Redeem your code</strong> for a completely free first month.</li>
                    </ol>
                </div>

                <div className="guide-callout">
                    <p>🎁 <strong>Your Promo Code:</strong> Check your inbox for your exclusive code to get the first month free.</p>
                </div>

                <a href="/" className="back-home-btn">← Back to Homepage</a>
            </div>
        </div>
    );
}
