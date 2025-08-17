import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

// Helper function to format date and time
const formatDate = (date) => {
    return new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(date);
};

const formatTime = (date) => {
    return new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: 'numeric',
        hour12: true
    }).format(date);
};


// Dummy data for appointments
const upcomingAppointments = [
    { id: 1, patient: 'Ravi Kumar', time: new Date(Date.now() + 1 * 60 * 60 * 1000), type: 'Online', reason: 'Follow-up Consultation' },
    { id: 2, patient: 'Sunita Patil', time: new Date(Date.now() + 3 * 60 * 60 * 1000), type: 'In-Person', reason: 'Initial Assessment' },
    { id: 3, patient: 'Amit Singh', time: new Date(Date.now() + 5 * 60 * 60 * 1000), type: 'Online', reason: 'Skin Wellness Check' },
    { id: 4, patient: 'Priya Sharma', time: new Date(Date.now() + 24 * 60 * 60 * 1000), type: 'Online', reason: 'Digestive Health' },
];

const dashboardStats = {
    upcoming: upcomingAppointments.length,
    patientsToday: 6,
    monthlyEarnings: 85000,
};

function DoctorDashboard() {
    const { userDetail } = useContext(AuthContext);

    if (!userDetail) {
        return <div>Loading doctor details...</div>;
    }

    return (
        <div style={{ maxWidth: "95%", margin: "0.5rem auto", padding: "1rem" }}>

            {/* Header Section */}
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2.25rem', fontWeight: '700', color: '#2F4F2F', marginBottom: '0.5rem' }}>
                    Welcome back, Dr. {userDetail.name.split(' ')[0]}!
                </h1>
                <p style={{ color: '#6B7280', fontSize: '1rem' }}>
                    Here’s a summary of your activities for {formatDate(new Date())}.
                </p>
            </header>

            {/* Stats Cards Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <StatCard title="Upcoming Appointments" value={dashboardStats.upcoming} icon="📅" />
                <StatCard title="Patients Today" value={dashboardStats.patientsToday} icon="👥" />
                <StatCard title="Monthly Earnings (INR)" value={`₹${dashboardStats.monthlyEarnings.toLocaleString()}`} icon="💰" />
            </div>

            {/* Upcoming Appointments Section */}
            <div>
                <h2 style={{ fontSize: '1.75rem', fontWeight: '600', color: '#374151', marginBottom: '1.5rem' }}>
                    Upcoming Appointments
                </h2>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '1rem', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)' }}>
                    {upcomingAppointments.length > 0 ? (
                        upcomingAppointments.map(appt => <AppointmentCard key={appt.id} appointment={appt} />)
                    ) : (
                        <p style={{ textAlign: 'center', color: '#888', padding: '2rem 0' }}>No upcoming appointments.</p>
                    )}
                </div>
            </div>
        </div>
    );
}


// A self-contained component for the statistic cards
const StatCard = ({ title, value, icon }) => (
    <div style={{
        background: 'white',
        padding: '1.5rem',
        borderRadius: '1rem',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem'
    }}>
        <div style={{ fontSize: '2.5rem' }}>{icon}</div>
        <div>
            <h3 style={{ margin: 0, color: '#6B7280', fontSize: '1rem', fontWeight: '500' }}>{title}</h3>
            <p style={{ margin: '0.25rem 0 0', color: '#1F2937', fontSize: '1.75rem', fontWeight: '700' }}>{value}</p>
        </div>
    </div>
);

// A self-contained component for displaying each appointment
const AppointmentCard = ({ appointment }) => (
    <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem',
        borderBottom: '1px solid #E5E7EB',
    }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                backgroundColor: '#E9D8FD',
                color: '#5B21B6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '1.25rem',
            }}>
                {appointment.patient.charAt(0)}
            </div>
            <div>
                <p style={{ fontWeight: '600', color: '#111827', margin: 0 }}>{appointment.patient}</p>
                <p style={{ color: '#6B7280', margin: '0.25rem 0 0', fontSize: '0.9rem' }}>{appointment.reason}</p>
            </div>
        </div>
        <div style={{ textAlign: 'right' }}>
            <p style={{ fontWeight: '600', color: '#111827', margin: 0 }}>{formatTime(appointment.time)}</p>
            <span style={{
                backgroundColor: appointment.type === 'Online' ? '#D1FAE5' : '#DBEAFE',
                color: appointment.type === 'Online' ? '#065F46' : '#1E40AF',
                padding: '0.25rem 0.75rem',
                borderRadius: '0.5rem',
                fontSize: '0.8rem',
                fontWeight: '500',
            }}>
                {appointment.type}
            </span>
        </div>
        <button style={{
            background: '#3A643B',
            color: 'white',
            padding: '0.6rem 1.2rem',
            borderRadius: '0.5rem',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '600'
        }}>
            {appointment.type === 'Online' ? 'Join Call' : 'View Details'}
        </button>
    </div>
);


export default DoctorDashboard;