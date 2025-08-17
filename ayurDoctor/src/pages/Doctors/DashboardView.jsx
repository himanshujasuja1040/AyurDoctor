import React, { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

// You'll need to have Font Awesome included in your project for the icons to appear.
// For example, add this to your public/index.html file:
// <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css" />

function DashboardView() {
    
    // Demo array for appointments
    const appointmentsData = [
        {
            id: 1,
            status: 'Upcoming',
            doctor: {
                name: 'Dr. Evelyn Reed',
                specialty: 'Cardiologist',
                image: 'https://i.pravatar.cc/150?img=1' // Using a placeholder image service
            },
            date: '20 Aug 2025',
            time: '11:00 AM'
        },
        {
            id: 2,
            status: 'Past',
            doctor: {
                name: 'Dr. Marcus Chen',
                specialty: 'Dermatologist',
                image: 'https://i.pravatar.cc/150?img=2'
            },
            date: '05 Jul 2025',
            time: '02:30 PM'
        },
        {
            id: 3,
            status: 'Upcoming',
            doctor: {
                name: 'Dr. Sofia Garcia',
                specialty: 'Pediatrician',
                image: 'https://i.pravatar.cc/150?img=3'
            },
            date: '25 Sep 2025',
            time: '09:15 AM'
        }
    ];

    const AppointmentCard = ({ appointment }) => (
        <div style={{
            background: 'white',
            padding: '1.25rem',
            borderRadius: '0.75rem',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            opacity: appointment.status === 'Past' ? 0.7 : 1,
            marginBottom: '1rem'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <img src={appointment.doctor.image} style={{ borderRadius: '0.5rem', width: '5rem', height: '5rem', objectFit: 'cover' }} alt={`Dr. ${appointment.doctor.name}`} />
                <div>
                    <p style={{ fontWeight: '700', fontSize: '1.125rem', margin: 0 }}>Consultation with {appointment.doctor.name}</p>
                    <p style={{ color: '#6B7280', margin: '0.25rem 0' }}>{appointment.doctor.specialty}</p>
                    <p style={{
                        fontWeight: '600',
                        marginTop: '0.5rem',
                        color: appointment.status === 'Upcoming' ? '#3A643B' : '#6B7280',
                        margin: 0
                    }}>
                        <i className={`fas ${appointment.status === 'Upcoming' ? 'fa-calendar-alt' : 'fa-calendar-check'}`} style={{ marginRight: '0.5rem' }}></i>
                        {appointment.date} - {appointment.time}
                    </p>
                </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
                {appointment.status === 'Upcoming' && (
                    <>
                        <button style={{
                            background: '#E5E7EB',
                            color: '#1F2937',
                            padding: '0.5rem 1rem',
                            borderRadius: '0.5rem',
                            fontWeight: '600',
                            border: 'none',
                            cursor: 'pointer'
                        }}>Reschedule</button>
                        <button style={{
                            background: '#FEE2E2',
                            color: '#B91C1C',
                            padding: '0.5rem 1rem',
                            borderRadius: '0.5rem',
                            fontWeight: '600',
                            border: 'none',
                            cursor: 'pointer'
                        }}>Cancel</button>
                    </>
                )}
                {appointment.status === 'Past' && (
                    <button style={{
                        background: '#3A643B',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.5rem',
                        fontWeight: '600',
                        border: 'none',
                        cursor: 'pointer'
                    }}>View Prescription</button>
                )}
            </div>
        </div>
    );

    return (
        <div style={{ background: '#F9FAFB', padding: '2rem', fontFamily: 'sans-serif' }}>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#111827' }}>My Appointments</h1>
            <div>
                {appointmentsData.map((appointment) => (
                    <AppointmentCard key={appointment.id} appointment={appointment} />
                ))}
            </div>
        </div>
    );
}

export default DashboardView;