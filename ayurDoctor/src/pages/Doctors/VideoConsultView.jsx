import React, { useState, useEffect } from 'react';

/**
 * A view component for the video consultation interface.
 */
function VideoConsultView() {
    // State for call controls
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    
    // State for the call timer
    const [elapsedTime, setElapsedTime] = useState(0);

    // Effect to run the timer
    useEffect(() => {
        const timerInterval = setInterval(() => {
            setElapsedTime(prevTime => prevTime + 1);
        }, 1000);

        return () => clearInterval(timerInterval);
    }, []); // Empty dependency array ensures this runs only once on mount

    const formatTime = (totalSeconds) => {
        const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const seconds = (totalSeconds % 60).toString().padStart(2, '0');
        return `${minutes}:${seconds}`;
    };

    return (
        <div style={styles.wrapper}>
            <div style={styles.header}>
                <div>
                    <h2 style={styles.heading}>Consultation with Dr. Anjali Sharma</h2>
                    <p style={styles.subheading}>Ayurvedic Specialist</p>
                </div>
                <div style={styles.timer}>
                    <span>Call Duration:</span> {formatTime(elapsedTime)}
                </div>
            </div>

            <div style={styles.videoContainer}>
                {/* Main video for the doctor */}
                <div style={styles.mainVideo}>
                    <span style={styles.videoPlaceholderText}>Doctor's Video</span>
                    
                </div>
                {/* Self-view for the user */}
                <div style={styles.selfView}>
                    {isCameraOff ? (
                        <div style={styles.cameraOffOverlay}>
                           <span style={styles.videoPlaceholderText}>Camera is Off</span>
                        </div>
                    ) : (
                        <span style={styles.videoPlaceholderText}>Your Video</span>
                    )}
                </div>
            </div>

            <div style={styles.controlsContainer}>
                <button 
                    style={{ ...styles.controlButton, backgroundColor: isMuted ? '#e53e3e' : '#4A5568' }}
                    onClick={() => setIsMuted(!isMuted)}
                >
                    {isMuted ? 'Unmute Mic' : 'Mute Mic'}
                </button>
                <button 
                    style={{ ...styles.controlButton, backgroundColor: isCameraOff ? '#e53e3e' : '#4A5568' }}
                    onClick={() => setIsCameraOff(!isCameraOff)}
                >
                    {isCameraOff ? 'Start Camera' : 'Stop Camera'}
                </button>
                <button style={{ ...styles.controlButton, ...styles.endCallButton }}>
                    End Call
                </button>
            </div>
        </div>
    );
}

// Styles for the component
const styles = {
    wrapper: {
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem',
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #E5E7EB',
        paddingBottom: '1rem',
        marginBottom: '1.5rem',
    },
    heading: {
        color: '#111827',
        fontSize: '1.5rem',
        fontWeight: '700',
        margin: 0,
    },
    subheading: {
        color: '#6B7280',
        fontSize: '1rem',
        margin: '0.25rem 0 0',
    },
    timer: {
        color: '#2F5233',
        fontSize: '1.125rem',
        fontWeight: '600',
        backgroundColor: '#E8F5E9',
        padding: '0.5rem 1rem',
        borderRadius: '8px',
    },
    videoContainer: {
        position: 'relative',
        width: '100%',
        backgroundColor: '#000000',
        borderRadius: '12px',
        overflow: 'hidden',
    },
    mainVideo: {
        width: '100%',
        paddingTop: '56.25%', // 16:9 Aspect Ratio
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    selfView: {
        position: 'absolute',
        bottom: '20px',
        right: '20px',
        width: '25%',
        maxWidth: '220px',
        height: 'auto',
        aspectRatio: '16 / 9',
        backgroundColor: '#2D3748',
        borderRadius: '8px',
        border: '3px solid #FFFFFF',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    videoPlaceholderText: {
        color: '#A0AEC0',
        fontSize: '1rem',
    },
    cameraOffOverlay: {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    controlsContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '1.5rem',
        marginTop: '1.5rem',
        padding: '1rem',
    },
    controlButton: {
        color: 'white',
        padding: '0.75rem 1.5rem',
        borderRadius: '24px',
        border: 'none',
        fontSize: '1rem',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'background-color 0.2s ease, transform 0.1s ease',
    },
    endCallButton: {
        backgroundColor: '#c53030',
    }
};

export default VideoConsultView;