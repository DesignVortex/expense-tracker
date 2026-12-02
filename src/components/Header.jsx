import React from 'react';
import { Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const Header = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    return (
        <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{
                    width: '32px', height: '32px', backgroundColor: 'var(--text-main)', borderRadius: '50%',
                    display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#fff'
                }}>
                    <span style={{ fontSize: '10px' }}>■</span>
                    <span style={{ fontSize: '10px' }}>■</span>
                </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                    <Search size={20} />
                    <span style={{ fontSize: '0.875rem' }}>Search...</span>
                </div>
                <div 
                    onClick={() => navigate('/profile')}
                    style={{
                        width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--card-white)',
                        boxShadow: 'var(--shadow-soft)', display: 'flex', justifyContent: 'center', alignItems: 'center',
                        cursor: 'pointer', overflow: 'hidden'
                    }}
                >
                    <div style={{
                        width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--accent-soft-green)',
                        display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', color: 'var(--text-main)'
                    }}>
                        {user?.name ? user.name[0].toUpperCase() : 'U'}
                    </div>
                </div>
            </div>
        </div>
    );
};
