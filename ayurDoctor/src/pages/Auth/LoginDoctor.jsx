import React, { useState, useContext, useEffect } from 'react';
import RegisterDoctor from "./RegisterDoctor"; // To switch to the doctor registration view
import { AuthContext } from '../../context/AuthContext';
import { jwtDecode } from "jwt-decode";
import { useNavigate } from 'react-router-dom';

function LoginDoctor() {

    const { loggedIn, setloggedIn, setuserDetail } = useContext(AuthContext);
    const navigate = useNavigate();

    // State to toggle between 'login' and 'register' views for doctors
    const [currentView, setCurrentView] = useState('login');

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        // If logged in as a doctor, redirect to the doctor's dashboard
        if (loggedIn) {
            const token = localStorage.getItem('token');
            if (token) {
                const userData = jwtDecode(token);
                if (userData.role === 'DOCTOR') { // Check if the logged-in user is a doctor
                    setTimeout(() => {
                        navigate('/doctor/dashboard'); // Use navigate for redirection
                    }, 1000);
                }
            }
        }
    }, [loggedIn, navigate]);

    // --- DOCTOR LOGIN FORM SUBMISSION HANDLER ---
    const handleLoginSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');

        if (!email || !password) {
            setError('Please enter both email and password.');
            return;
        }

        try {
            // API call to the DOCTOR login endpoint
            const response = await fetch('http://localhost:3000/api/doctors/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Login failed. Please check your credentials.');
            }
            
            // On successful login:
            localStorage.setItem('token', data.token);
            const userData = jwtDecode(data.token);
            
            // Ensure the user role is DOCTOR before proceeding
            if (userData.role !== 'DOCTOR') {
                 throw new Error('Access denied. This portal is for doctors only.');
            }

            setSuccess('Login successful! Redirecting to your dashboard...');            
            setuserDetail(userData);
            setloggedIn(true);

        } catch (err) {
            setError(err.message);
        }
    };

    // If the doctor wants to register, show the registration component
    if (currentView === 'register') {
        return <RegisterDoctor onShowLogin={() => setCurrentView('login')} />;
    }

    // Otherwise, render the doctor login form
    return (
        <div style={styles.authWrapper}>
            <div style={styles.authBox}>
                <h2 style={styles.title}>Doctor Portal Login</h2>
                <p style={styles.subtitle}>Access your dashboard and manage appointments.</p>
                
                {error && <p style={styles.errorMessage}>{error}</p>}
                {success && <p style={styles.successMessage}>{success}</p>}

                <form onSubmit={handleLoginSubmit}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="email">Email</label>
                        <input
                            style={styles.input}
                            type="email"
                            id="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="password">Password</label>
                        <input
                            style={styles.input}
                            type="password"
                            id="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button style={styles.button} type="submit">Login</button>
                </form>

                <p style={styles.footerText}>
                    Not a registered provider?{' '}
                    <button style={styles.linkButton} onClick={() => setCurrentView('register')}>
                        Register here
                    </button>
                </p>
            </div>
        </div>
    );
}

// Reusing the same styles from your provided component for a consistent look and feel
const styles = {
    authWrapper: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        backgroundColor: '#F9FAFB',
        fontFamily: "'Inter', sans-serif",
    },
    authBox: {
        width: '100%',
        maxWidth: '400px',
        padding: '2rem 2.5rem',
        backgroundColor: '#fff',
        borderRadius: '12px',
        boxShadow: '0 8px 20px rgba(0,0,0,0.07)',
        border: '1px solid #E5E7EB',
    },
    title: {
        textAlign: 'center',
        color: '#111827',
        fontSize: '1.75rem',
        marginBottom: '0.5rem',
        fontWeight: '700',
    },
    subtitle: {
        textAlign: 'center',
        color: '#6B7280',
        marginBottom: '2rem',
    },
    inputGroup: {
        marginBottom: '1.25rem',
    },
    label: {
        display: 'block',
        marginBottom: '0.5rem',
        color: '#374151',
        fontWeight: '600',
    },
    input: {
        width: '100%',
        padding: '0.75rem 1rem',
        borderRadius: '8px',
        border: '1px solid #D1D5DB',
        fontSize: '1rem',
        boxSizing: 'border-box',
        transition: 'border-color 0.2s, box-shadow 0.2s',
    },
    button: {
        width: '100%',
        padding: '0.85rem',
        backgroundColor: '#2F5233',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '1rem',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '1rem',
        transition: 'background-color 0.2s ease',
    },
    footerText: {
        textAlign: 'center',
        marginTop: '1.5rem',
        color: '#6B7280',
    },
    linkButton: {
        background: 'none',
        border: 'none',
        color: '#2F5233',
        fontWeight: '600',
        cursor: 'pointer',
        padding: '0',
        fontSize: 'inherit',
        fontFamily: 'inherit',
    },
    errorMessage: {
        color: '#DC2626',
        backgroundColor: '#FEF2F2',
        padding: '0.75rem',
        borderRadius: '8px',
        textAlign: 'center',
        marginBottom: '1rem',
    },
    successMessage: {
        color: '#166534',
        backgroundColor: '#F0FDF4',
        padding: '0.75rem',
        borderRadius: '8px',
        textAlign: 'center',
        marginBottom: '1rem',
    },
};

export default LoginDoctor;