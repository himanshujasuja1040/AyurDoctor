import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext'; // Adjust the import path as needed

/**
 * A component to display the user's profile information.
 * It fetches user data from the AuthContext.
 */
function Profile() {
    // Access user details from the authentication context.
    const { userDetail } = useContext(AuthContext);

    // A simple loading state while userDetail is being fetched.
    if (!userDetail) {
        return (
            <div style={styles.container}>
                <p>Loading profile...</p>
            </div>
        );
    }

    /**
     * Generates initials from a user's full name.
     * @param {string} name - The full name of the user.
     * @returns {string} The initials of the user.
     */
    const getInitials = (name) => {
        if (!name) return '';
        const names = name.split(' ');
        if (names.length === 1) return names[0].charAt(0).toUpperCase();
        return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
    };

    /**
     * Formats a date string into a more readable format.
     * @param {string} dateString - The ISO date string.
     * @returns {string} A formatted date string (e.g., "August 15, 2025").
     */
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    // Destructure user details for easier access in the JSX.
    const {
        name,
        email,
        role,
        phone,
        gender,
        dob,
        createdAt,
        avatarUrl
    } = userDetail;

    return (
        <div style={styles.container}>
            <div style={styles.profileCard}>
                {/* Profile Header */}
                <div style={styles.header}>
                    {avatarUrl ? (
                        <img src={avatarUrl} alt="User Avatar" style={styles.avatar} />
                    ) : (
                        <div style={styles.initialsCircle}>
                            <span>{getInitials(name)}</span>
                        </div>
                    )}
                    <div style={styles.headerText}>
                        <h2 style={styles.name}>{name || 'User Name'}</h2>
                        <p style={styles.role}>{role || 'Role'}</p>
                    </div>
                </div>

                {/* Profile Details Section */}
                <div style={styles.detailsGrid}>
                    <InfoItem label="Email Address" value={email} />
                    <InfoItem label="Phone Number" value={phone || 'Not Provided'} />
                    <InfoItem label="Date of Birth" value={dob ? formatDate(dob) : 'Not Provided'} />
                    <InfoItem label="Gender" value={gender || 'Not Specified'} />
                    <InfoItem label="Member Since" value={createdAt ? formatDate(createdAt) : 'N/A'} />
                </div>

                {/* Action Buttons */}
                <div style={styles.actions}>
                    <button style={styles.buttonPrimary}>Edit Profile</button>
                    <button style={styles.buttonSecondary}>Change Password</button>
                </div>
            </div>
        </div>
    );
}

/**
 * A reusable component to display a piece of user information.
 * @param {{label: string, value: string}} props - The label and value to display.
 */
const InfoItem = ({ label, value }) => (
    <div style={styles.infoItem}>
        <p style={styles.infoLabel}>{label}</p>
        <p style={styles.infoValue}>{value}</p>
    </div>
);

// Styles for the Profile component
const styles = {
    container: {
        fontFamily: "'Inter', sans-serif",
        backgroundColor: '#F9F9F9',
        padding: '2rem 1.5rem',
        minHeight: '80vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    profileCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: '1rem',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        width: '100%',
        maxWidth: '50rem',
        padding: '2.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem',
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
        borderBottom: '1px solid #E5E7EB',
        paddingBottom: '1.5rem',
    },
    avatar: {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        objectFit: 'cover',
    },
    initialsCircle: {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: '#2F5233',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: '2rem',
    },
    headerText: {
        display: 'flex',
        flexDirection: 'column',
    },
    name: {
        margin: 0,
        fontSize: '1.75rem',
        fontWeight: '700',
        color: '#111827',
    },
    role: {
        margin: 0,
        fontSize: '1rem',
        color: '#6B7280',
        textTransform: 'capitalize',
        marginTop: '0.25rem',
    },
    detailsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1.5rem',
    },
    infoItem: {
        backgroundColor: '#F9FAFB',
        padding: '1rem',
        borderRadius: '0.75rem',
        border: '1px solid #E5E7EB',
    },
    infoLabel: {
        margin: 0,
        fontSize: '0.875rem',
        color: '#6B7280',
        fontWeight: '500',
    },
    infoValue: {
        margin: '0.25rem 0 0 0',
        fontSize: '1rem',
        color: '#111827',
        fontWeight: '600',
    },
    actions: {
        display: 'flex',
        gap: '1rem',
        marginTop: '1rem',
        paddingTop: '1.5rem',
        borderTop: '1px solid #E5E7EB',
    },
    buttonPrimary: {
        background: '#2F5233',
        color: 'white',
        padding: '0.75rem 1.5rem',
        borderRadius: '0.5rem',
        fontWeight: '600',
        fontSize: '0.95rem',
        border: 'none',
        cursor: 'pointer',
        transition: 'background 0.3s ease',
    },
    buttonSecondary: {
        background: 'transparent',
        color: '#374151',
        padding: '0.75rem 1.5rem',
        borderRadius: '0.5rem',
        fontWeight: '600',
        fontSize: '0.95rem',
        border: '1px solid #D1D5DB',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease, border-color 0.3s ease',
    }
};

export default Profile;
