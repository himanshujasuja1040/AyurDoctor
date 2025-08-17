// RegisterView.js

import React, { useState } from 'react';

/**
 * A view component for the user registration form.
 * @param {object} props - The component props.
 * @param {function} props.onShowLogin - Function to call to switch the view back to login.
 */
function RegisterView({ onShowLogin }) {
    // --- STATE MANAGEMENT ---
    // State for each form input, including the new fields
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [gender, setGender] = useState('');
    const [dob, setDob] = useState('');
    const [timezone, setTimezone] = useState('Asia/Kolkata'); // Default value
    const [avatarUrl, setAvatarUrl] = useState('');


    // State for displaying feedback to the user
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // --- FORM SUBMISSION HANDLER ---
    const handleSubmit = async (event) => {
        event.preventDefault(); // Prevent default browser refresh on submit
        setError(''); // Clear previous errors
        setSuccess('');

        // 1. Client-side validation
        if (!fullName || !email || !password || !confirmPassword) {
            setError('Please fill in all required fields.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        try {
            // 2. Prepare the payload with all the new data
            // Note: Your backend must be updated to handle these new fields!
            const registrationData = {
                name: fullName,
                email,
                password,
                phone,
                gender: gender || null, // Send null if gender is not selected
                dob: dob || null, // Send null if dob is empty
                timezone,
                avatarUrl: avatarUrl || null, // Send null if avatarUrl is empty
            };


            // 3. Make the API call to the backend
            const response = await fetch('http://localhost:3000/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(registrationData),
            });

            const data = await response.json();

            if (!response.ok) {
                // If the server responds with an error, display it
                throw new Error(data.error || 'Registration failed.');
            }
            
            // 4. Handle success by clearing all form fields
            setSuccess('Registration successful! You can now log in.');
            setFullName('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
            setPhone('');
            setGender('');
            setDob('');
            setTimezone('Asia/Kolkata');
            setAvatarUrl('');

        } catch (err) {
            // 5. Handle errors (e.g., network issues, server errors)
            setError(err.message);
        }
    };

    return (
        <div style={styles.authWrapper}>
            <div style={styles.authBox}>
                <h2 style={styles.title}>Create an Account</h2>
                <p style={styles.subtitle}>Join us to start your wellness journey.</p>

                {/* Display Success or Error Messages */}
                {error && <p style={styles.errorMessage}>{error}</p>}
                {success && <p style={styles.successMessage}>{success}</p>}

                <form onSubmit={handleSubmit}>
                    {/* --- Existing Fields --- */}
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="fullName">Full Name</label>
                        <input
                            style={styles.input}
                            type="text"
                            id="fullName"
                            placeholder="John Doe"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                        />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="email">Email Address</label>
                        <input
                            style={styles.input}
                            type="email"
                            id="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {/* --- New Fields --- */}
                     <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="phone">Phone Number (Optional)</label>
                        <input
                            style={styles.input}
                            type="tel"
                            id="phone"
                            placeholder="+1 (555) 123-4567"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                    </div>

                     <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="dob">Date of Birth (Optional)</label>
                        <input
                            style={styles.input}
                            type="date"
                            id="dob"
                            value={dob}
                            onChange={(e) => setDob(e.target.value)}
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="gender">Gender (Optional)</label>
                        <select
                            style={styles.input}
                            id="gender"
                            value={gender}
                            onChange={(e) => setGender(e.target.value)}
                        >
                            <option value="">Select...</option>
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                            <option value="OTHER">Other</option>
                            <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                        </select>
                    </div>

                    {/* --- Password Fields --- */}
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="password">Password</label>
                        <input
                            style={styles.input}
                            type="password"
                            id="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                     <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="confirmPassword">Confirm Password</label>
                        <input
                            style={styles.input}
                            type="password"
                            id="confirmPassword"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>
                    
                    <button style={styles.button} type="submit">Create Account</button>
                </form>

                <p style={styles.footerText}>
                    Already have an account?{' '}
                    <button style={styles.linkButton} onClick={onShowLogin}>
                        Login here
                    </button>
                </p>
            </div>
        </div>
    );
}

// --- Styles for the component ---
const styles = {
    authWrapper: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2rem 0',
        backgroundColor: '#F9F9F9',
        fontFamily: "'Inter', sans-serif",
    },
    authBox: {
        width: '100%',
        maxWidth: '420px',
        padding: '2rem 2.5rem',
        backgroundColor: '#fff',
        borderRadius: '12px',
        boxShadow: '0 8px 20px rgba(0,0,0,0.07)',
    },
    title: {
        textAlign: 'center',
        color: '#2F5233',
        fontSize: '1.75rem',
        marginBottom: '0.5rem',
    },
    subtitle: {
        textAlign: 'center',
        color: '#6B7280',
        marginBottom: '1.5rem',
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
        backgroundColor: '#F9FAFB',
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
        fontFamily: 'inherit',
        fontSize: 'inherit',
    },
    errorMessage: {
        color: '#B91C1C',
        backgroundColor: '#FEE2E2',
        padding: '0.75rem',
        borderRadius: '8px',
        textAlign: 'center',
        marginBottom: '1rem',
        fontSize: '0.9rem',
    },
    successMessage: {
        color: '#065F46',
        backgroundColor: '#D1FAE5',
        padding: '0.75rem',
        borderRadius: '8px',
        textAlign: 'center',
        marginBottom: '1rem',
        fontSize: '0.9rem',
    },
};

export default RegisterView;
