import { Outlet } from 'react-router-dom';
import { FileText } from 'lucide-react';
import './PublicLayout.css';

export default function PublicLayout() {
    return (
        <div className="public-layout">
            <header className="public-header">
                <div className="public-logo">
                    <div className="public-logo-icon">
                        <FileText size={24} />
                    </div>
                    <span>Supplement Packet Builder</span>
                </div>
            </header>

            <main className="public-main">
                <Outlet />
            </main>

            <footer className="public-footer">
                <p>Secure photo upload portal</p>
            </footer>
        </div>
    );
}
