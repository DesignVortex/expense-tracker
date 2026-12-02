import { useAuth } from '../context/AuthContext';

export const WelcomeSection = () => {
    // In the mockup, there is no welcome section box, just the "Monthly Overview" right below the header.
    // We will repurpose this to render the Monthly Overview label.

    return (
        <div style={{ marginBottom: '0.5rem' }}>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Monthly Overview</p>
        </div>
    );
};
