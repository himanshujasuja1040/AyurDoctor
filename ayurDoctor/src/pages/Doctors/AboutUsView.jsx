import React from 'react';

function AboutUsView() {
    return (
        <div style={styles.aboutUsWrapper}>
            <h2 style={styles.aboutUsTitle}>About AyurDoctor</h2>
            <p style={styles.aboutUsText}>
                Welcome to AyurDoctor, your trusted partner in holistic wellness. Our mission is to make authentic Ayurvedic healthcare accessible to everyone, everywhere. We connect you with certified and experienced Ayurvedic doctors for consultations, personalized treatment plans, and guidance on your journey to a healthier life.
            </p>
            <div style={styles.teamSection}>
                <h3 style={styles.teamTitle}>Our Team</h3>
                <div style={styles.teamMembers}>
                    <div style={styles.teamMember}>
                        <div style={styles.teamMemberAvatar}>👩‍⚕️</div>
                        <h4>Himanshu Jasuja</h4>
                        <p>Software Engineer</p>
                    </div>
                    <div style={styles.teamMember}>
                        <div style={styles.teamMemberAvatar}>👨‍💻</div>
                        <h4>XYZ</h4>
                        <p>Lead Technologist</p>
                    </div>
                    <div style={styles.teamMember}>
                        <div style={styles.teamMemberAvatar}>🧘‍♀️</div>
                        <h4>ABC</h4>
                        <p>Wellness Consultant</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- Styles for the component ---
const styles = {
    aboutUsWrapper: {
        padding: '2rem 3rem',
        backgroundColor: '#fff',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        fontFamily: "'Inter', sans-serif",
    },
    aboutUsTitle: {
        textAlign: 'center',
        color: '#2F5233',
        fontSize: '2rem',
        marginBottom: '1rem',
    },
    aboutUsText: {
        lineHeight: '1.6',
        color: '#374151',
        fontSize: '1.1rem',
        textAlign: 'center',
        maxWidth: '800px',
        margin: '0 auto 2.5rem auto',
    },
    teamSection: {
        marginTop: '2rem',
    },
    teamTitle: {
        textAlign: 'center',
        color: '#111827',
        fontSize: '1.5rem',
        marginBottom: '1.5rem',
    },
    teamMembers: {
        display: 'flex',
        justifyContent: 'center',
        gap: '2rem',
        flexWrap: 'wrap',
    },
    teamMember: {
        textAlign: 'center',
        width: '180px',
    },
    teamMemberAvatar: {
        fontSize: '3rem',
        marginBottom: '0.5rem',
    }
};

export default AboutUsView;
