import { AuthContext } from "../../context/AuthContext";
import { useContext, useEffect } from "react";

function DoctorCard({ doctor }) {
    const { selectedDoctor, setSelectedDoctor, setcurrentView } = useContext(AuthContext);

    function handleDoctorProfileView() {
        setcurrentView('doctor-profile');
        setSelectedDoctor(doctor);
    }

    // THIS IS THE FIX:
    // This hook will run ONLY when the 'selectedDoctor' value changes.
    useEffect(() => {
        // Now this will log the most up-to-date value instantly after it's set.
        console.log('The selectedDoctor has been updated to:', selectedDoctor);
    }, [selectedDoctor]); // The dependency array makes this hook watch 'selectedDoctor'

    return (
        <>
            <div
                style={{
                    background: 'white',
                    borderRadius: '0.75rem',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                    overflow: 'hidden',
                    transform: 'translateY(0)',
                    transition: 'transform 0.3s ease',
                    cursor: 'pointer',
                    marginBottom: '1rem'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                // We attach the click handler to the whole card for better UX
                onClick={handleDoctorProfileView}
            >
                <div style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <img src={doctor.image} style={{ borderRadius: '9999px', width: '3rem', height: '3rem' }} alt={`Dr. ${doctor.name}`} />
                        <div>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{doctor.name}</h3>
                            <p style={{ color: '#4B5563' }}>{doctor.specialty}</p>
                            <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
                                <i className="fas fa-star" style={{ color: '#FCD34D' }}></i>
                                <span style={{ marginLeft: '0.25rem', fontWeight: '600' }}>{doctor.rating}</span>
                                <span style={{ marginLeft: '0.5rem', color: '#6B7280' }}>({doctor.reviews} reviews)</span>
                            </div>
                        </div>
                    </div>
                    <div style={{ marginTop: '1rem', borderTop: '1px solid #E5E7EB', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', color: '#374151' }}>
                        <p><i className="fas fa-briefcase-medical" style={{ width: '1.25rem', marginRight: '0.5rem', color: '#3A643B' }}></i> {doctor.experience} years experience</p>
                        <p><i className="fas fa-language" style={{ width: '1.25rem', marginRight: '0.5rem', color: '#3A643B' }}></i> Speaks: {doctor.languages}</p>
                    </div>
                </div>
                <div style={{
                    background: doctor.availableToday ? '#ECFDF5' : '#F3F4F6',
                    padding: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <p style={{
                        fontSize: '0.875rem',
                        fontWeight: '600',
                        color: doctor.availableToday ? '#065F46' : '#4B5563'
                    }}>
                        {doctor.availableToday ? 'Available Today' : `Available from ${doctor.nextAvailable}`}
                    </p>
                    <button style={{
                        background: doctor.availableToday ? '#3A643B' : '#9CA3AF',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.5rem',
                        fontWeight: '600',
                        // The whole card is clickable, so this button is more for show
                        // We can prevent the click from bubbling up if needed with e.stopPropagation()
                        cursor: doctor.availableToday ? 'pointer' : 'not-allowed'
                    }}>
                        Book Now
                    </button>
                </div>
            </div>
        </>
    )
}
export default DoctorCard;