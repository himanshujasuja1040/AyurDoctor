import React, { useState, useEffect, useCallback } from 'react';

// --- Helper Components ---
const DoctorCard = ({ doctor, onSelect }) => (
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
        onClick={() => onSelect(doctor)}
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
                cursor: doctor.availableToday ? 'pointer' : 'not-allowed'
            }}>
                Book Now
            </button>
        </div>
    </div>
);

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
            <img src={appointment.doctor.image} style={{ borderRadius: '0.5rem', width: '5rem', height: '5rem' }} alt={`Dr. ${appointment.doctor.name}`} />
            <div>
                <p style={{ fontWeight: '700', fontSize: '1.125rem' }}>Consultation with {appointment.doctor.name}</p>
                <p style={{ color: '#6B7280' }}>{appointment.doctor.specialty}</p>
                <p style={{
                    fontWeight: '600',
                    marginTop: '0.25rem',
                    color: appointment.status === 'Upcoming' ? '#3A643B' : '#6B7280'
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
                        fontWeight: '600'
                    }}>Reschedule</button>
                    <button style={{
                        background: '#FEE2E2',
                        color: '#B91C1C',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.5rem',
                        fontWeight: '600'
                    }}>Cancel</button>
                </>
            )}
            {appointment.status === 'Past' && (
                <button style={{
                    background: '#3A643B',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: '0.5rem',
                    fontWeight: '600'
                }}>View Prescription</button>
            )}
        </div>
    </div>
);

// --- Main Home Component ---
export default function Home() {
    // --- State Management ---
    const [currentView, setCurrentView] = useState('find-doctors');
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [selectedSlot, setSelectedSlot] = useState({ day: 'Today', date: 'Aug 13', time: '10:30 AM' });
    const [modal, setModal] = useState({ isOpen: false, step: 1 });
    const [timer, setTimer] = useState(300);

    // --- Data Mocks ---
    const doctors = [
        { id: 1, name: 'Dr. Anika Sharma', specialty: 'Skin & Wellness Specialist', rating: 4.9, reviews: 120, experience: 12, languages: 'English, Hindi', availableToday: true, image: 'https://placehold.co/80x80/E2E8F0/4A5563?text=Dr.' },
        { id: 2, name: 'Dr. Rohan Verma', specialty: 'Digestive Health', rating: 4.8, reviews: 95, experience: 8, languages: 'English, Marathi', availableToday: false, nextAvailable: 'Tomorrow', image: 'https://placehold.co/80x80/E2E8F0/4A5563?text=Dr.' },
    ];

    const appointments = [
        { id: 1, doctor: doctors[0], date: 'Wed, Aug 13, 2025', time: '10:30 AM', status: 'Upcoming' },
        { id: 2, doctor: doctors[1], date: 'Mon, Jul 21, 2025', time: '04:00 PM', status: 'Past' },
    ];

    const timeSlots = ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM'];
    const disabledSlots = ['11:00 AM'];

    // --- Effects ---
    useEffect(() => {
        let interval;
        if (modal.isOpen && modal.step === 1 && timer > 0) {
            interval = setInterval(() => {
                setTimer((prevTimer) => prevTimer - 1);
            }, 1000);
        } else if (timer === 0) {
            clearInterval(interval);
            alert("Your session has expired. The slot has been released.");
            handleHideModal();
        }
        return () => clearInterval(interval);
    }, [modal.isOpen, modal.step, timer]);

    // --- Handlers ---
    const handleShowView = (view, doctor = null) => {
        setCurrentView(view);
        if (doctor) setSelectedDoctor(doctor);
        window.scrollTo(0, 0);
    };
    const handleHideModal = () => {
        setModal({ isOpen: false, step: 1 });
        setTimer(300);
    };
    const handleShowModal = () => {
        setModal({ isOpen: true, step: 1 });
    };

    const handleSetModalStep = useCallback((step) => {
        if (step === 3) {
            setModal(prev => ({ ...prev, step: 'loading' }));
            setTimeout(() => {
                setModal(prev => ({ ...prev, step: 3 }));
            }, 2000);
        } else {
            setModal(prev => ({ ...prev, step }));
        }
    }, []);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    // --- Render Logic ---
    const renderView = () => {
        switch (currentView) {
            case 'doctor-profile':
                return <DoctorProfileView />;
            case 'dashboard':
                return <DashboardView />;
            case 'find-doctors':
            default:
                return <FindDoctorsView />;
        }
    };

    // --- Sub-Components for Views ---
    const FindDoctorsView = () => (
        <div id="view-find-doctors">
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700' }}>Find your Ayurvedic expert</h2>
                <p style={{ color: '#6B7280', marginTop: '0.5rem' }}>Book appointments with certified doctors for online or in-person consultations.</p>
            </div>
            <div style={{
                background: 'white',
                padding: '1rem',
                borderRadius: '0.75rem',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                alignItems: 'center'
            }}>
                <div style={{ position: 'relative', flexGrow: 1, width: '100%' }}>
                    <i className="fas fa-search" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }}></i>
                    <input type="text" placeholder="Search by specialization (e.g., Skin, Digestion)" style={{
                        width: '100%',
                        paddingLeft: '3rem',
                        paddingRight: '1rem',
                        paddingTop: '0.75rem',
                        paddingBottom: '0.75rem',
                        border: '1px solid #D1D5DB',
                        borderRadius: '0.5rem',
                        outline: 'none'
                    }} />
                </div>
                <select style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #D1D5DB',
                    borderRadius: '0.5rem',
                    outline: 'none'
                }}>
                    <option>Online</option>
                    <option>In-Person</option>
                </select>
                <button style={{
                    width: '100%',
                    background: '#3A643B',
                    color: 'white',
                    padding: '0.75rem 2rem',
                    borderRadius: '0.5rem',
                    fontWeight: '600',
                    transition: 'all 0.2s'
                }}>Search</button>
            </div>
            <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {doctors.map(doc => <DoctorCard key={doc.id} doctor={doc} onSelect={(d) => handleShowView('doctor-profile', d)} />)}
            </div>
        </div>
    );

    const DoctorProfileView = () => (
        <div id="view-doctor-profile">
            <button onClick={() => handleShowView('find-doctors')} style={{
                marginBottom: '1rem',
                color: '#3A643B',
                fontWeight: '600'
            }}><i className="fas fa-arrow-left" style={{ marginRight: '0.5rem' }}></i>Back to Search</button>
            <div style={{
                background: 'white',
                padding: '1.5rem 2rem',
                borderRadius: '0.75rem',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
            }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1.5rem' }}>
                    <img src={selectedDoctor.image.replace('80x80', '120x120')} style={{ borderRadius: '9999px', width: '6rem', height: '6rem' }} alt={`Dr. ${selectedDoctor.name}`} />
                    <div style={{ flexGrow: 1 }}>
                        <h2 style={{ fontSize: '1.875rem', fontWeight: '700' }}>{selectedDoctor.name}</h2>
                        <p style={{ color: '#6B7280', fontSize: '1.125rem', marginTop: '0.25rem' }}>{selectedDoctor.specialty}</p>
                        <p style={{ marginTop: '1rem', color: '#374151' }}>Dr. Sharma is a certified Ayurvedic practitioner with over 12 years of experience in treating chronic skin conditions and promoting holistic wellness through natural remedies.</p>
                        <div style={{ display: 'flex', alignItems: 'center', marginTop: '1rem', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <i className="fas fa-star" style={{ color: '#FCD34D', fontSize: '1.25rem' }}></i>
                                <span style={{ marginLeft: '0.5rem', fontSize: '1.125rem', fontWeight: '600' }}>{selectedDoctor.rating}</span>
                                <span style={{ marginLeft: '0.5rem', color: '#6B7280' }}>({selectedDoctor.reviews} reviews)</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <i className="fas fa-briefcase-medical" style={{ color: '#3A643B', fontSize: '1.25rem' }}></i>
                                <span style={{ marginLeft: '0.5rem', fontSize: '1.125rem', fontWeight: '600' }}>{selectedDoctor.experience} years exp.</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div style={{ marginTop: '2rem', borderTop: '1px solid #E5E7EB', paddingTop: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem' }}>Book a Consultation Slot</h3>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid #E5E7EB', paddingBottom: '0.5rem' }}>
                        <button style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '0.5rem',
                            fontWeight: '600',
                            background: '#3A643B',
                            color: 'white'
                        }}>Today <br /> <span style={{ fontWeight: '400' }}>Aug 13</span></button>
                        <button style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '0.5rem',
                            fontWeight: '600',
                            background: '#E5E7EB',
                            color: '#4B5563'
                        }}>Tomorrow <br /> <span style={{ fontWeight: '400' }}>Aug 14</span></button>
                        <button style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '0.5rem',
                            fontWeight: '600',
                            background: '#E5E7EB',
                            color: '#4B5563'
                        }}>Fri <br /> <span style={{ fontWeight: '400' }}>Aug 15</span></button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.75rem' }}>
                        {timeSlots.map(time => (
                            <button key={time}
                                    onClick={() => setSelectedSlot(prev => ({...prev, time}))}
                                    disabled={disabledSlots.includes(time)}
                                    style={{
                                        padding: '0.75rem',
                                        border: '1px solid #D1D5DB',
                                        borderRadius: '0.5rem',
                                        background: selectedSlot.time === time ? '#3A643B' : disabledSlots.includes(time) ? '#E5E7EB' : 'white',
                                        color: selectedSlot.time === time ? 'white' : disabledSlots.includes(time) ? '#9CA3AF' : '#374151',
                                        cursor: disabledSlots.includes(time) ? 'not-allowed' : 'pointer',
                                        fontWeight: selectedSlot.time === time ? '600' : '400'
                                    }}>
                                {time}
                            </button>
                        ))}
                    </div>
                    <div style={{
                        marginTop: '2rem',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '1rem',
                        background: '#ECFDF5',
                        padding: '1rem',
                        borderRadius: '0.5rem'
                    }}>
                        <div>
                            <p style={{ fontWeight: '600' }}>Selected Slot:</p>
                            <p style={{ fontSize: '1.125rem', fontWeight: '700', color: '#3A643B' }}>{selectedSlot.time}, {selectedSlot.day} ({selectedSlot.date})</p>
                        </div>
                        <button onClick={handleShowModal} style={{
                            width: '100%',
                            background: '#3A643B',
                            color: 'white',
                            padding: '0.75rem 2.5rem',
                            borderRadius: '0.5rem',
                            fontWeight: '600',
                            transition: 'all 0.2s'
                        }}>Confirm Booking</button>
                    </div>
                </div>
            </div>
        </div>
    );

    const DashboardView = () => (
        <div id="view-dashboard">
            <h2 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '1.5rem' }}>My Appointments</h2>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid #E5E7EB' }}>
                <button style={{
                    padding: '0.5rem 1rem',
                    fontWeight: '600',
                    color: '#3A643B',
                    borderBottom: '2px solid #3A643B'
                }}>Upcoming</button>
                <button style={{
                    padding: '0.5rem 1rem',
                    fontWeight: '600',
                    color: '#6B7280'
                }}>Past</button>
                <button style={{
                    padding: '0.5rem 1rem',
                    fontWeight: '600',
                    color: '#6B7280'
                }}>Cancelled</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {appointments.map(app => <AppointmentCard key={app.id} appointment={app} />)}
            </div>
        </div>
    );

    return (
        <div style={{
            fontFamily: "'Inter', sans-serif",
            backgroundColor: '#F9F9F9',
            minHeight: '100vh',
            maxWidth: '85rem',
            margin: '0 auto',
            padding: '1rem 1.5rem'
        }}>
            <header style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '1rem',
                borderBottom: '1px solid #E5E7EB'
            }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#3A643B' }}>Amrutam</h1>
                <nav style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <a href="#find-doctors"
                       onClick={(e) => { e.preventDefault(); handleShowView('find-doctors'); }}
                       style={{
                           color: currentView === 'find-doctors' ? '#3A643B' : '#6B7280',
                           paddingBottom: '0.25rem',
                           borderBottom: currentView === 'find-doctors' ? '2px solid #3A643B' : 'none',
                           fontWeight: currentView === 'find-doctors' ? '600' : '400'
                       }}>Find Doctors</a>
                    <a href="#dashboard"
                       onClick={(e) => { e.preventDefault(); handleShowView('dashboard'); }}
                       style={{
                           color: currentView === 'dashboard' ? '#3A643B' : '#6B7280',
                           paddingBottom: '0.25rem',
                           borderBottom: currentView === 'dashboard' ? '2px solid #3A643B' : 'none',
                           fontWeight: currentView === 'dashboard' ? '600' : '400'
                       }}>My Appointments</a>
                    <a href="#" style={{ color: '#6B7280' }}>Video Consult</a>
                    <a href="#" style={{ color: '#6B7280' }}>About Us</a>
                </nav>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button style={{
                        background: '#3A643B',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.5rem',
                        fontWeight: '600'
                    }}>Login</button>
                    <i className="fas fa-user-circle" style={{ fontSize: '1.875rem', color: '#9CA3AF' }}></i>
                </div>
            </header>
            <main style={{ marginTop: '1.5rem' }}>
                {renderView()}
            </main>
            {/* Booking Modal */}
            {modal.isOpen && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem',
                    zIndex: 50
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: '0.75rem',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                        padding: '2rem',
                        maxWidth: '28rem',
                        width: '100%',
                        textAlign: 'center',
                        position: 'relative'
                    }}>
                        <button onClick={handleHideModal} style={{
                            position: 'absolute',
                            top: '1rem',
                            right: '1rem',
                            color: '#9CA3AF',
                            fontSize: '1.5rem',
                            cursor: 'pointer'
                        }}>&times;</button>

                        {modal.step === 1 && (
                            <div>
                                <i className="fas fa-calendar-check" style={{ fontSize: '3rem', color: '#3A643B', marginBottom: '1rem' }}></i>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>Confirm Your Slot</h3>
                                <p style={{ color: '#6B7280' }}>You are booking a slot with <strong style={{ color: '#1F2937' }}>{selectedDoctor.name}</strong> for:</p>
                                <p style={{
                                    fontSize: '1.5rem',
                                    fontWeight: '700',
                                    margin: '1rem 0',
                                    background: '#ECFDF5',
                                    color: '#3A643B',
                                    padding: '0.75rem',
                                    borderRadius: '0.5rem'
                                }}>{selectedSlot.time}, {selectedSlot.date}</p>
                                <p style={{ fontSize: '0.875rem', color: '#DC2626', fontWeight: '600', marginBottom: '1rem' }}>This slot will be held for <span id="timer">{formatTime(timer)}</span> minutes.</p>
                                <button onClick={() => handleSetModalStep(2)} style={{
                                    width: '100%',
                                    background: '#3A643B',
                                    color: 'white',
                                    padding: '0.75rem',
                                    borderRadius: '0.5rem',
                                    fontWeight: '600',
                                    fontSize: '1.125rem'
                                }}>Proceed to Confirm</button>
                            </div>
                        )}
                        {modal.step === 2 && (
                            <div>
                                <i className="fas fa-shield-alt" style={{ fontSize: '3rem', color: '#3A643B', marginBottom: '1rem' }}></i>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>Verify Your Booking</h3>
                                <p style={{ color: '#6B7280', marginBottom: '1rem' }}>An OTP has been sent to your registered mobile number.</p>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', margin: '1.5rem 0' }}>
                                    {[...Array(4)].map((_, i) => <input key={i} type="text" maxLength="1" style={{
                                        width: '3rem',
                                        height: '3.5rem',
                                        textAlign: 'center',
                                        fontSize: '1.5rem',
                                        fontWeight: '700',
                                        border: '2px solid #D1D5DB',
                                        borderRadius: '0.5rem',
                                        outline: 'none'
                                    }} />)}
                                </div>
                                <button onClick={() => handleSetModalStep(3)} style={{
                                    width: '100%',
                                    background: '#3A643B',
                                    color: 'white',
                                    padding: '0.75rem',
                                    borderRadius: '0.5rem',
                                    fontWeight: '600',
                                    fontSize: '1.125rem'
                                }}>Verify & Book</button>
                                <p style={{ fontSize: '0.875rem', color: '#6B7280', marginTop: '1rem' }}>Didn't receive it? <a href="#" style={{ fontWeight: '600', color: '#3A643B' }}>Resend OTP</a></p>
                            </div>
                        )}
                        {modal.step === 'loading' && (
                            <div>
                                <div style={{
                                    border: '4px solid #f3f3f3',
                                    borderTop: '4px solid #3A643B',
                                    borderRadius: '50%',
                                    width: '2.5rem',
                                    height: '2.5rem',
                                    margin: '0 auto 1rem',
                                    animation: 'spin 1s linear infinite'
                                }}></div>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '1rem 0' }}>Confirming Booking...</h3>
                            </div>
                        )}
                        {modal.step === 3 && (
                            <div>
                                <i className="fas fa-check-circle" style={{ fontSize: '3rem', color: '#10B981', marginBottom: '1rem' }}></i>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '1rem 0' }}>Booking Confirmed!</h3>
                                <p style={{ color: '#6B7280', marginBottom: '1.5rem' }}>Your appointment with {selectedDoctor.name} is set. Details have been sent to your email and mobile.</p>
                                <button onClick={() => { handleHideModal(); handleShowView('dashboard'); }} style={{
                                    width: '100%',
                                    background: '#3A643B',
                                    color: 'white',
                                    padding: '0.75rem',
                                    borderRadius: '0.5rem',
                                    fontWeight: '600',
                                    fontSize: '1.125rem'
                                }}>Go to My Appointments</button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
