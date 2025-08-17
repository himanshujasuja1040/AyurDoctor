import React, { useState } from 'react';

/**
 * A view component for the doctor registration form.
 * @param {object} props - The component props.
 * @param {function} props.onShowLogin - Function to switch the view back to doctor login.
 */
function RegisterDoctor({ onShowLogin }) {
    // --- STATE MANAGEMENT ---
    // User account fields
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [phone, setPhone] = useState('');

    // DoctorProfile fields
    const [bio, setBio] = useState('');
    const [yearsExperience, setYearsExperience] = useState('');
    const [languages, setLanguages] = useState(''); // Will be sent as an array
    const [licenseNumber, setLicenseNumber] = useState('');
    const [licenseAuthority, setLicenseAuthority] = useState('');
    const [hourlyRate, setHourlyRate] = useState('');
    
    // Feedback state
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // --- FORM SUBMISSION HANDLER ---
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');

        // 1. Client-side validation
        if (!fullName || !email || !password || !licenseNumber || !licenseAuthority) {
            setError('Please fill in all required fields.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        try {
            // 2. Prepare the payload
            const registrationData = {
                // User data
                name: fullName,
                email,
                password,
                phone,
                // DoctorProfile data
                profile: {
                    bio,
                    // Convert to numbers, default to null if empty
                    yearsExperience: yearsExperience ? parseInt(yearsExperience, 10) : null,
                    hourlyRate: hourlyRate ? parseInt(hourlyRate, 10) : null,
                    // Split comma-separated string into an array of trimmed strings
                    languages: languages.split(',').map(lang => lang.trim()).filter(Boolean),
                    licenseNumber,
                    licenseAuthority,
                }
            };
            
            // 3. API call to the DOCTOR registration endpoint
            const response = await fetch('http://localhost:3000/api/doctors/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(registrationData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Registration failed.');
            }
            
            // 4. Handle success
            setSuccess('Registration successful! Please login to continue.');
            // Clear all form fields
            setFullName('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
            setPhone('');
            setBio('');
            setYearsExperience('');
            setLanguages('');
            setLicenseNumber('');
            setLicenseAuthority('');
            setHourlyRate('');

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={styles.authWrapper}>
            <div style={styles.authBox}>
                <h2 style={styles.title}>Join as a Healthcare Provider</h2>
                <p style={styles.subtitle}>Create your professional profile to connect with patients.</p>

                {error && <p style={styles.errorMessage}>{error}</p>}
                {success && <p style={styles.successMessage}>{success}</p>}

                <form onSubmit={handleSubmit}>
                    {/* --- Basic Information --- */}
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="fullName">Full Name*</label>
                        <input style={styles.input} type="text" id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="email">Email Address*</label>
                        <input style={styles.input} type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                     <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="phone">Phone Number</label>
                        <input style={styles.input} type="tel" id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </div>

                    {/* --- Professional Profile --- */}
                     <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="licenseNumber">Medical License Number*</label>
                        <input style={styles.input} type="text" id="licenseNumber" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} required />
                    </div>
                     <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="licenseAuthority">Licensing Authority*</label>
                        <input style={styles.input} type="text" id="licenseAuthority" value={licenseAuthority} onChange={(e) => setLicenseAuthority(e.target.value)} required />
                    </div>
                     <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="yearsExperience">Years of Experience</label>
                        <input style={styles.input} type="number" min="0" id="yearsExperience" value={yearsExperience} onChange={(e) => setYearsExperience(e.target.value)} />
                    </div>
                     <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="hourlyRate">Hourly Rate (USD)</label>
                        <input style={styles.input} type="number" min="0" id="hourlyRate" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="languages">Languages Spoken (comma-separated)</label>
                        <input style={styles.input} type="text" id="languages" placeholder="English, Spanish, French" value={languages} onChange={(e) => setLanguages(e.target.value)} />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="bio">Professional Bio</label>
                        <textarea style={styles.input} id="bio" rows="4" value={bio} onChange={(e) => setBio(e.target.value)}></textarea>
                    </div>

                    {/* --- Password Fields --- */}
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="password">Password*</label>
                        <input style={styles.input} type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label} htmlFor="confirmPassword">Confirm Password*</label>
                        <input style={styles.input} type="password" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                    </div>
                    
                    <button style={styles.button} type="submit">Create Professional Account</button>
                </form>

                <p style={styles.footerText}>
                    Already have a provider account?{' '}
                    <button style={styles.linkButton} onClick={onShowLogin}>
                        Login here
                    </button>
                </p>
            </div>
        </div>
    );
}


// Reusing the same styles from your RegisterView for consistency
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
        maxWidth: '450px', // Slightly wider for more fields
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
        fontFamily: "'Inter', sans-serif",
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

export default RegisterDoctor;