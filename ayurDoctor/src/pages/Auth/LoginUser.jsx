import React, { useState, useContext } from 'react';
import RegisterUser from "./RegisterUser"; 
import { AuthContext } from '../../context/AuthContext';
import {jwtDecode} from 'jwt-decode';  // fixed import syntax
import { useNavigate } from 'react-router-dom';

function LoginView() {
  const {
    loggedIn,
    loginUser,   // Use loginUser from context for login flow
    setcurrentView,
  } = useContext(AuthContext);


  const [currentView, setCurrentViewLocal] = useState('login'); // local view inside login/register
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // On successful login, loginUser in AuthContext handles redirect to intendedView or dashboard

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed. Please check your credentials.');
      }

      localStorage.setItem('token', data.token);
      const userData = jwtDecode(data.token);

      setSuccess('Login successful! Redirecting...');

      // Call loginUser from context to set user detail, loggedIn, and handle redirect
      loginUser(userData);

    } catch (err) {
      setError(err.message);
    }
  };

  if (currentView === 'register') {
    return <RegisterUser onShowLogin={() => setCurrentViewLocal('login')} />;
  }

  return (
    <div style={styles.authWrapper}>
      <div style={styles.authBox}>
        <h2 style={styles.title}>Login to Your Account</h2>
        <p style={styles.subtitle}>Welcome back! Please enter your details.</p>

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
          Don't have an account?{' '}
          <button style={styles.linkButton} onClick={() => setCurrentViewLocal('register')}>
            Register here
          </button>
        </p>
      </div>
    </div>
  );
}

// --- STYLES ---
// Added specific styles for error and success messages for better UI feedback.
const styles = {
    authWrapper: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        backgroundColor: '#F9FAFB', // Lighter gray background
        fontFamily: "'Inter', sans-serif",
    },
    authBox: {
        width: '100%',
        maxWidth: '400px',
        padding: '2rem 2.5rem',
        backgroundColor: '#fff',
        borderRadius: '12px',
        boxShadow: '0 8px 20px rgba(0,0,0,0.07)',
        border: '1px solid #E5E7EB', // Subtle border
    },
    title: {
        textAlign: 'center',
        color: '#111827', // Darker text for better contrast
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
    // Added message styles
    errorMessage: {
        color: '#DC2626', // Red for errors
        backgroundColor: '#FEF2F2',
        padding: '0.75rem',
        borderRadius: '8px',
        textAlign: 'center',
        marginBottom: '1rem',
    },
    successMessage: {
        color: '#166534', // Green for success
        backgroundColor: '#F0FDF4',
        padding: '0.75rem',
        borderRadius: '8px',
        textAlign: 'center',
        marginBottom: '1rem',
    },
};

export default LoginView;
