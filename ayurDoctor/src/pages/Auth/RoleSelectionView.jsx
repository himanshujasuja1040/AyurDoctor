import React, { useState } from 'react'; // 1. Import useState
import LoginUser from "./LoginUser";
import LoginDoctor from './LoginDoctor';
// import LoginDoctor from "./LoginDoctor"; // You would likely have a separate component for doctors

/**
 * A component for a pre-login/register screen where users select
 * their role (Patient or Doctor) to be directed to the correct portal.
 */
function RoleSelectionView() {
    const [selectedRole, setSelectedRole] = useState(null);

    const handleRoleSelection = (role) => {
        setSelectedRole(role);
    };

    if (selectedRole === 'patient') {
        // Pass the role as a prop so the Login component knows who is logging in
        return <LoginUser role="patient" />;
    }

    if (selectedRole === 'doctor') {
        // You could reuse LoginUser or have a specific LoginDoctor component
        return <LoginDoctor role="doctor" />;
    }

    // By default (if selectedRole is null), render the role selection screen
    return (
        <div style={styles.wrapper}>
            <div style={styles.container}>
                <h1 style={styles.title}>Welcome to AyurDoctor</h1>
                <p style={styles.subtitle}>Please select your role to continue</p>
                <div style={styles.cardContainer}>
                    {/* Patient Card */}
                    <div style={styles.card} onClick={() => handleRoleSelection('patient')}>
                        <div style={styles.icon}>🧍</div>
                        <h2 style={styles.cardTitle}>I am a Patient</h2>
                        <p style={styles.cardText}>
                            Book appointments, manage your health records, and consult with top Ayurvedic doctors.
                        </p>
                    </div>

                    {/* Doctor Card */}
                    <div style={styles.card} onClick={() => handleRoleSelection('doctor')}>
                        <div style={styles.icon}>🧑‍⚕️</div>
                        <h2 style={styles.cardTitle}>I am a Doctor</h2>
                        <p style={styles.cardText}>
                            Manage your schedule, consult with patients, and access your professional dashboard.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}


// --- Styles for the component ---
// NOTE: I've removed the dynamic hover style modification from the JS object
// as it doesn't work directly. This is better handled with CSS or a library.
// The core logic fix is the priority here.
const styles = {
    wrapper: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#F9F9F9',
        fontFamily: "'Inter', sans-serif",
    },
    container: {
        textAlign: 'center',
        padding: '2rem',
    },
    title: {
        color: '#2F5233',
        fontSize: '2.5rem',
        fontWeight: '700',
        marginBottom: '0.5rem',
    },
    subtitle: {
        color: '#6B7280',
        fontSize: '1.2rem',
        marginBottom: '3rem',
    },
    cardContainer: {
        display: 'flex',
        justifyContent: 'center',
        gap: '2.5rem',
        flexWrap: 'wrap',
    },
    card: {
        width: '300px',
        padding: '2rem',
        backgroundColor: '#fff',
        borderRadius: '16px',
        boxShadow: '0 8px 20px rgba(0,0,0,0.07)',
        cursor: 'pointer',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        border: '1px solid #E5E7EB',
    },
    icon: {
        fontSize: '3.5rem',
        marginBottom: '1rem',
    },
    cardTitle: {
        color: '#111827',
        fontSize: '1.5rem',
        marginBottom: '0.75rem',
    },
    cardText: {
        color: '#4B5563',
        lineHeight: '1.5',
    }
};

export default RoleSelectionView;