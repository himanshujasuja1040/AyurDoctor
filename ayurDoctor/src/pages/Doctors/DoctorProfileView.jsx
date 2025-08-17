import React, { useState, useMemo, useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

// --- Helper Components for Modals (for cleaner code) ---
const ModalWrapper = ({ children, onClose }) => (
    <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
        <div style={{
            background: 'white', padding: '2rem 2.5rem', borderRadius: '1rem',
            textAlign: 'center', width: '90%', maxWidth: '450px',
            position: 'relative', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)'
        }}>
            <button onClick={onClose} style={{
                position: 'absolute', top: '1rem', right: '1rem', background: 'none',
                border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#9CA3AF'
            }}>
                &times;
            </button>
            {children}
        </div>
    </div>
);

const ModalIcon = ({ classes }) => (
    <div style={{
        width: '56px', height: '56px', borderRadius: '50%', background: '#ECFDF5',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 1.5rem auto'
    }}>
        <i className={classes} style={{ color: '#10B981', fontSize: '2rem' }}></i>
    </div>
);


const DoctorProfileView = () => {
    // --- Dynamic Data Generation (No changes here) ---
    const generateUpcomingDays = (numberOfDays) => {
        const daysArray = [];
        const today = new Date();
        for (let i = 0; i < numberOfDays; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            let dayLabel;
            if (i === 0) dayLabel = 'Today';
            else if (i === 1) dayLabel = 'Tomorrow';
            else dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' });
            daysArray.push({
                day: dayLabel,
                date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                fullDate: date
            });
        }
        return daysArray;
    };

    const generateTimeSlots = (startHour, endHour, intervalMinutes) => {
        const slots = [];
        const startTime = new Date();
        startTime.setHours(startHour, 0, 0, 0);
        const endTime = new Date();
        endTime.setHours(endHour, 0, 0, 0);
        while (startTime < endTime) {
            slots.push(startTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }));
            startTime.setMinutes(startTime.getMinutes() + intervalMinutes);
        }
        return slots;
    };

    const days = useMemo(() => generateUpcomingDays(7), []);
    const timeSlots = useMemo(() => generateTimeSlots(9, 18, 30), []);

    const bookedSlotsData = useMemo(() => {
        const data = {};
        days.forEach(day => {
            data[day.date] = timeSlots.filter(() => Math.random() > 0.7);
        });
        return data;
    }, [days, timeSlots]);

    // --- Component State ---
    const [activeDay, setActiveDay] = useState(days[0]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    
    // CHANGE #1: Get `token` from context for API calls
    const { 
        loggedIn,
        userDetail,
        selectedDoctor,
        setIntendedView,
        setcurrentView,
        token // Assuming your context provides the JWT token
    } = useContext(AuthContext);

    const [modalState, setModalState] = useState('closed');
    const [timer, setTimer] = useState(300);
    const [otp, setOtp] = useState(['', '', '', '']);
    const otpInputs = useRef([]);

    const handleDayClick = (dayInfo) => {
        setActiveDay(dayInfo);
        setSelectedSlot(null);
    };

    const handleTimeClick = (time) => {
        setSelectedSlot(time);
    };

    const handleShowBookingFlow = () => {
        if (!selectedSlot) {
            alert("Please select a time slot first!");
            return;
        }

        if (!loggedIn) {
            setIntendedView({
                view: "doctor-profile",
                params: { selectedDoctor },
            });
            setcurrentView("login");
        } else {
            setTimer(300);
            setModalState("confirmSlot");
        }
    };

    const handleCloseModal = () => {
        setModalState('closed');
        setOtp(['', '', '', '']);
        // CHANGE #2: Navigate to the appointments view upon successful booking
        // The original code navigated to 'dashboard', this is more specific.
        setcurrentView('my-appointments');
    };
    
    const handleProceedToVerify = () => {
        setModalState('loading');
        setTimeout(() => {
            setModalState('verifying');
        }, 1500);
    };
    
    // CHANGE #3: This function now contains the actual API call logic
    const handleBookingConfirmation = async () => {
        if(otp.join('').length < 4) {
            alert('Please enter the complete OTP.');
            return;
        }
        setModalState('loading');

        // Construct a unique slot identifier. A real app might get this ID from the backend.
        const slotIdentifier = `${activeDay.fullDate.toISOString().split('T')[0]}T${selectedSlot}`;
        
        try {
            const response = await fetch('http://localhost:3000/api/appointments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // The token is crucial for the backend to identify the user
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({
                    doctorId: selectedDoctor.id,
                    slotId: slotIdentifier, // Using the generated unique ID
                    notes: 'First time consultation.', // This could come from a form field
                    sessionType: 'ONLINE', // This could be a user choice
                    priceINR: selectedDoctor.hourlyRate
                })
            });

            const data = await response.json();

            if (!response.ok) {
                // If the server responds with an error, show it
                throw new Error(data.error || 'Failed to book appointment.');
            }
            
            // If booking is successful, show the confirmation screen
            setModalState('confirmed');

        } catch (error) {
            console.error("Booking failed:", error);
            alert(`Booking Failed: ${error.message}`);
            // On failure, close the modal and let the user try again
            setModalState('closed');
        }
    };
    
    const handleOtpChange = (e, index) => {
        const newOtp = [...otp];
        newOtp[index] = e.target.value.slice(-1);
        setOtp(newOtp);

        if (e.target.value && index < otp.length - 1) {
            otpInputs.current[index + 1].focus();
        }
    };
    
    const handleShowView = (view) => {
        setcurrentView(view);
    };

    // --- Effects (No changes here) ---
    useEffect(() => {
        if (modalState !== 'confirmSlot' || timer <= 0) return;
        const interval = setInterval(() => {
            setTimer(prev => prev - 1);
        }, 1000);
        if (timer === 0) {
            clearInterval(interval);
            setModalState('closed'); // Close modal directly, no need for handleCloseModal
            alert("Your session has expired. Please select a slot again.");
        }
        return () => clearInterval(interval);
    }, [modalState, timer]);
    
    useEffect(() => {
        if (modalState === 'verifying') {
            otpInputs.current[0]?.focus();
        }
    }, [modalState]);

    if (!selectedDoctor) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
                <h2>Loading Doctor Profile...</h2>
                <p>If you are not redirected, please go back and select a doctor.</p>
                <button onClick={() => handleShowView('find-doctors')}>Back to Search</button>
            </div>
        );
    }

    // --- JSX ---
    const bookedForSelectedDay = bookedSlotsData[activeDay.date] || [];
    const formattedDate = `${activeDay.fullDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

    return (
        <>
            {/* Main component JSX remains the same, only the modal's button handler changes */}
            <div id="view-doctor-profile" style={{ padding: '1rem', background: '#F9FAFB', fontFamily: 'sans-serif' }}>
                <button onClick={() => handleShowView('find-doctors')} style={{ marginBottom: '1rem', color: '#3A643B', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}>
                    <i className="fas fa-arrow-left" style={{ marginRight: '0.5rem' }}></i>Back to Search
                </button>
                <div style={{ background: 'white', padding: '1.5rem 2rem', borderRadius: '0.75rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}>
                    {/* Doctor Info Section */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1.5rem', md: { flexDirection: 'row', alignItems: 'center' } }}>
                        <img src={selectedDoctor.image || 'https://i.pravatar.cc/150?img=1'} style={{ borderRadius: '9999px', width: '6rem', height: '6rem', objectFit: 'cover' }} alt={`Dr. ${selectedDoctor.name}`} />
                        <div style={{ flexGrow: 1 }}>
                            <h2 style={{ fontSize: '1.875rem', fontWeight: '700', margin: 0 }}>{selectedDoctor.name}</h2>
                            <p style={{ color: '#6B7280', fontSize: '1.125rem', marginTop: '0.25rem' }}>{selectedDoctor.specialty}</p>
                            <p style={{ marginTop: '1rem', color: '#374151', lineHeight: '1.6' }}>{selectedDoctor.bio}</p>
                            <div style={{ display: 'flex', alignItems: 'center', marginTop: '1rem', gap: '1.5rem', flexWrap: 'wrap' }}>
                                    <div style={{ display: 'flex', alignItems: 'center' }} title="Rating">
                                    <i className="fas fa-star" style={{ color: '#FCD34D', fontSize: '1.25rem' }}></i>
                                    <span style={{ marginLeft: '0.5rem', fontSize: '1.125rem', fontWeight: '600' }}>{selectedDoctor.rating}</span>
                                    <span style={{ marginLeft: '0.5rem', color: '#6B7280' }}>({selectedDoctor.reviews} reviews)</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center' }} title="Experience">
                                    <i className="fas fa-briefcase-medical" style={{ color: '#3A643B', fontSize: '1.25rem' }}></i>
                                    <span style={{ marginLeft: '0.5rem', fontSize: '1.125rem', fontWeight: '600' }}>{selectedDoctor.experience} years exp.</span>
                                    </div>
                                     <div style={{ display: 'flex', alignItems: 'center' }} title="Languages">
                                     <i className="fas fa-language" style={{ color: '#3A643B', fontSize: '1.25rem' }}></i>
                                     <span style={{ marginLeft: '0.5rem', color: '#374151' }}>{selectedDoctor.languages.join(', ')}</span>
                                     </div>
                            </div>
                        </div>
                    </div>

                    {/* Booking Section */}
                    <div style={{ marginTop: '2rem', borderTop: '1px solid #E5E7EB', paddingTop: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem' }}>Book a Consultation Slot</h3>
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid #E5E7EB', paddingBottom: '1rem', overflowX: 'auto' }}>
                            {days.map(dayInfo => (
                                <button key={dayInfo.date} onClick={() => handleDayClick(dayInfo)} style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', fontWeight: '600', border: '1px solid', borderColor: activeDay.date === dayInfo.date ? '#3A643B' : '#E5E7EB', background: activeDay.date === dayInfo.date ? '#3A643B' : '#F9FAFB', color: activeDay.date === dayInfo.date ? 'white' : '#4B5563', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s', flexShrink: 0 }}>
                                    {dayInfo.day} <br /> <span style={{ fontWeight: '400', fontSize: '0.875rem' }}>{dayInfo.date}</span>
                                </button>
                            ))}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.75rem' }}>
                            {timeSlots.map(time => {
                                const isDisabled = bookedForSelectedDay.includes(time);
                                const isSelected = selectedSlot === time;
                                return (
                                    <button key={time} onClick={() => handleTimeClick(time)} disabled={isDisabled} style={{
                                        padding: '0.75rem', border: '1px solid #D1D5DB', borderRadius: '0.5rem',
                                        background: isSelected ? '#3A643B' : isDisabled ? '#E5E7EB' : 'white',
                                        color: isSelected ? 'white' : isDisabled ? '#9CA3AF' : '#374151',
                                        cursor: isDisabled ? 'not-allowed' : 'pointer', fontWeight: isSelected ? '700' : '500',
                                        transition: 'background-color 0.2s, color 0.2s', opacity: isDisabled ? 0.6 : 1
                                    }}>
                                        {time}
                                    </button>
                                );
                            })}
                        </div>

                        <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', background: '#ECFDF5', padding: '1.5rem', borderRadius: '0.5rem', textAlign: 'center' }}>
                            <div>
                                <p style={{ fontWeight: '600', margin: '0 0 0.5rem 0' }}>Selected Slot:</p>
                                <p style={{ fontSize: '1.125rem', fontWeight: '700', color: '#3A643B', margin: 0, minHeight: '1.5rem' }}>
                                    {selectedSlot ? `${selectedSlot}, ${formattedDate}` : 'Please select a day and time'}
                                </p>
                            </div>
                            <button onClick={handleShowBookingFlow} style={{ width: '100%', maxWidth: '400px', background: '#3A643B', color: 'white', padding: '0.75rem 2.5rem', borderRadius: '0.5rem', fontWeight: '600', border: 'none', cursor: 'pointer', transition: 'all 0.2s', opacity: !selectedSlot ? 0.5 : 1 }} disabled={!selectedSlot}>
                                Confirm Booking
                            </button>
                        </div>
                    </div>
                </div>
            </div>


            {/* --- Booking Modal Flow --- */}
            {modalState !== 'closed' && (
                <ModalWrapper onClose={() => setModalState('closed')}> {/* Simplified close handler */}
                    {modalState === 'confirmSlot' && (
                        <>
                            <ModalIcon classes="fas fa-calendar-check" />
                            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>Confirm Your Slot</h3>
                            <p style={{ color: '#6B7280', margin: '0.5rem 0 1.5rem 0' }}>You are booking a slot with <strong>{selectedDoctor.name}</strong> for:</p>
                            <div style={{ background: '#F3F4F6', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem' }}>
                                <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#3A643B', margin: 0 }}>
                                    {selectedSlot}, {activeDay.fullDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                                </p>
                            </div>
                            <p style={{ color: '#DC2626', fontWeight: '600', marginBottom: '1.5rem' }}>
                                This slot will be held for {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')} minutes.
                            </p>
                            <button onClick={handleProceedToVerify} style={{ width: '100%', background: '#3A643B', color: 'white', padding: '0.75rem 2.5rem', borderRadius: '0.5rem', fontWeight: '600', border: 'none', cursor: 'pointer' }}>
                                Proceed to Confirm
                            </button>
                        </>
                    )}

                    {modalState === 'loading' && (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px', flexDirection: 'column' }}>
                                <div style={{ border: '4px solid #f3f3f3', borderTop: '4px solid #3A643B', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }}></div>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginTop: '1.5rem' }}>Confirming Booking...</h3>
                                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                            </div>
                        </>
                    )}
                    
                    {modalState === 'verifying' && (
                        <>
                            <ModalIcon classes="fas fa-shield-alt" />
                            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>Verify Your Booking</h3>
                            <p style={{ color: '#6B7280', margin: '0.5rem 0 1.5rem 0' }}>An OTP has been sent to your registered mobile number {userDetail.phone}.</p>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={el => otpInputs.current[index] = el}
                                        type="text"
                                        maxLength="1"
                                        value={digit}
                                        onChange={(e) => handleOtpChange(e, index)}
                                        style={{
                                            width: '50px', height: '60px', textAlign: 'center',
                                            fontSize: '1.5rem', borderRadius: '0.5rem',
                                            border: '1px solid #D1D5DB'
                                        }}
                                    />
                                ))}
                            </div>
                             {/* CHANGE #4: The button now calls the new API function */}
                             <button onClick={handleBookingConfirmation} style={{ width: '100%', background: '#3A643B', color: 'white', padding: '0.75rem 2.5rem', borderRadius: '0.5rem', fontWeight: '600', border: 'none', cursor: 'pointer' }}>
                                 Verify & Book
                             </button>
                             <p style={{ marginTop: '1rem', fontSize: '0.875rem' }}>Didn't receive it? <button style={{ color: '#3A643B', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer' }}>Resend OTP</button></p>
                        </>
                    )}

                    {modalState === 'confirmed' && (
                        <>
                            <ModalIcon classes="fas fa-check" />
                            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', margin: 0 }}>Booking Confirmed!</h3>
                            <p style={{ color: '#6B7280', margin: '0.5rem 0 1.5rem 0', lineHeight: '1.6' }}>
                                Your appointment with <strong>{selectedDoctor.name}</strong> is set. <br/>Details have been sent to your email and mobile.
                            </p>
                            <button onClick={handleCloseModal} style={{ width: '100%', background: '#3A643B', color: 'white', padding: '0.75rem 2.5rem', borderRadius: '0.5rem', fontWeight: '600', border: 'none', cursor: 'pointer' }}>
                                Go to My Appointments
                            </button>
                        </>
                    )}
                </ModalWrapper>
            )}
        </>
    );
};

export default DoctorProfileView;