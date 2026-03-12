import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Shield, Eye, EyeOff } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';

const Register = () => {
    const navigate = useNavigate();
    const [role, setRole] = useState('user'); // 'user' or 'admin'
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        const endpoint = role === 'admin' ? '/api/admin/register' : '/api/register';

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error(`${role === 'admin' ? 'Admin' : 'User'} registration failed. Please try again.`);
            }

            const data = await response.json();
            console.log(`${role === 'admin' ? 'Admin' : 'User'} registration success:`, data);
            alert(`${role === 'admin' ? 'Admin' : 'User'} registered successfully!`);
            navigate('/login');
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const isAdmin = role === 'admin';

    return (
        <AuthLayout
            title={
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 'bold', color: isAdmin ? 'var(--admin-accent)' : 'var(--accent-color)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {isAdmin ? 'ADMIN' : 'USER'}
                    </span>
                    <span>{isAdmin ? "Admin Registration" : "Create Account"}</span>
                </div>
            }
            subtitle={isAdmin ? "Register as a system administrator" : "Join us today by creating a new account"}
            isAdmin={isAdmin}
        >
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <button
                    type="button"
                    onClick={() => setRole('user')}
                    style={{
                        flex: 1, padding: '0.75rem', borderRadius: '999px', border: 'none', fontWeight: 600, cursor: 'pointer',
                        background: !isAdmin ? 'var(--accent-color)' : 'var(--input-bg)',
                        color: !isAdmin ? 'white' : 'var(--text-secondary)',
                        transition: 'all 0.2s',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                    }}
                >
                    <User size={18} /> User
                </button>
                <button
                    type="button"
                    onClick={() => setRole('admin')}
                    style={{
                        flex: 1, padding: '0.75rem', borderRadius: '999px', border: 'none', fontWeight: 600, cursor: 'pointer',
                        background: isAdmin ? 'var(--admin-accent)' : 'var(--input-bg)',
                        color: isAdmin ? 'white' : 'var(--text-secondary)',
                        transition: 'all 0.2s',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                    }}
                >
                    <Shield size={18} /> Admin
                </button>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
                {error && <div style={{ color: '#ef4444', fontSize: '0.875rem', textAlign: 'center' }}>{error}</div>}

                <div className="input-group">
                    <label className="input-label">{isAdmin ? "Admin Name" : "Full Name"}</label>
                    <div className="input-wrapper">
                        <User className="input-icon" />
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="auth-input"
                            placeholder={isAdmin ? "Admin Jane" : "John Doe"}
                            required
                        />
                    </div>
                </div>

                <div className="input-group">
                    <label className="input-label">{isAdmin ? "Admin Email" : "Email Address"}</label>
                    <div className="input-wrapper">
                        <Mail className="input-icon" />
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="auth-input"
                            placeholder={isAdmin ? "admin@example.com" : "user@example.com"}
                            required
                        />
                    </div>
                </div>

                <div className="input-group">
                    <label className="input-label">Password</label>
                    <div className="input-wrapper">
                        <Lock className="input-icon" />
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="auth-input"
                            style={{ paddingRight: '2.5rem' }}
                            placeholder="••••••••"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: 'absolute',
                                right: '1rem',
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                padding: 0
                            }}
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                </div>

                <button type="submit" className="auth-button" disabled={isLoading}>
                    {isLoading ? `Registering ${isAdmin ? 'Admin' : 'User'}...` : 'Sign Up'}
                </button>
            </form>

            <div className="auth-footer">
                Already have an account?{' '}
                <Link to="/login" className="auth-link">Sign in</Link>
            </div>
        </AuthLayout>
    );
};

export default Register;
