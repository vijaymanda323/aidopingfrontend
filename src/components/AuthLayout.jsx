import React from 'react';
import { Shield } from 'lucide-react';

const AuthLayout = ({ children, title, subtitle, isAdmin = false }) => {
    return (
        <div className={`auth-container ${isAdmin ? 'admin-mode' : ''}`}>
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-icon">
                        <Shield size={32} />
                    </div>
                    <h1 className="auth-title">{title}</h1>
                    <p className="auth-subtitle">{subtitle}</p>
                </div>
                {children}
            </div>
        </div>
    );
};

export default AuthLayout;
