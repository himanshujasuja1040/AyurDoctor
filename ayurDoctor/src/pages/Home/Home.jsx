// CHANGE 1: Import 'useEffect' and 'useCallback'.
import { useContext, useEffect, useCallback } from "react";
import DoctorProfileView from "../Doctors/DoctorProfileView";
import FindDoctorsView from "../Doctors/FindDoctorsView";
import { AuthContext } from "../../context/AuthContext";
import DashboardView from "../Doctors/DashboardView";
import VideoConsultView from "../Doctors/VideoConsultView";
import AboutUsView from "../Doctors/AboutUsView";
import RoleSelectionView from "../Auth/RoleSelectionView";
import Profile from "../Profile/Profile";

function Home() {
    // CHANGE 2: Destructure 'logout' from your AuthContext.
    // Make sure your AuthContext provides this function.
    const { currentView, setcurrentView, loggedIn, userDetail, logout } = useContext(AuthContext);

    useEffect(() => {
        if (loggedIn && userDetail)
            console.log("Home Ready. User:", userDetail.name);
    }, [loggedIn, userDetail]);
    console.log(userDetail)

    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }, [currentView]);

    const renderView = () => {
        switch (currentView) {
            case 'doctor-profile':
                return <DoctorProfileView />;
            case 'dashboard':
                return <DashboardView />;
            case 'video-consult':
                return <VideoConsultView />;
            case 'about-us':
                return <AboutUsView />;
            case 'login':
                return <RoleSelectionView />;
            case 'profile-view':
                return <Profile />;
            case 'find-doctors':
            default:
                return <FindDoctorsView />;
        }
    };

    const handleClick = (viewName) => {
        setcurrentView(viewName);
    };

    function handleLoginButtonClick() {
        setcurrentView('login');
    }

    // CHANGE 3: Add a logout handler.
    const handleLogout = useCallback(() => {
        if (logout) {
            logout(); // Call the logout function from your context.
        }
        setcurrentView('find-doctors'); // Redirect to home view after logout.
    }, [logout, setcurrentView]);


    const handleProfileView=()=>{
        setcurrentView('profile-view');
    }

    const navItems = [
        { label: 'Find Doctors', view: 'find-doctors' },
        { label: 'My Appointments', view: 'dashboard' },
        { label: 'Video Consult', view: 'video-consult' },
        { label: 'About Us', view: 'about-us' },
    ];
    
    // CHANGE 4: Add a helper function to get initials from a name.
    const getInitials = (name) => {
        if (!name) return '';
        const names = name.split(' ');
        if (names.length === 1) return names[0].charAt(0).toUpperCase();
        return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
    };


    return (
        <div style={{
            fontFamily: "'Inter', sans-serif",
            backgroundColor: '#F9F9F9',
            minHeight: '100vh',
            maxWidth: '85rem',
            margin: '0 auto',
            padding: '1rem 1.5rem',
        }}>
            <header style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 2rem',
                borderBottom: '1px solid #E5E7EB',
                backgroundColor: '#F9FAFB',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}>
                <h1 style={{
                    fontSize: '1.75rem',
                    fontWeight: '700',
                    color: '#2F5233',
                    letterSpacing: '0.5px',
                    margin: 0
                }}>
                    AyurDoctor
                </h1>
                <nav style={{
                    display: 'flex',
                    gap: '2rem',
                    alignItems: 'center',
                    fontSize: '1rem'
                }}>
                    {navItems.map((item) => (
                        <a
                            key={item.view}
                            href="#"
                            style={{
                                color: currentView === item.view ? '#2F5233' : '#6B7280',
                                textDecoration: 'none',
                                fontWeight: '600',
                                paddingBottom: '0.25rem',
                                borderBottom: currentView === item.view ? '2px solid #2F5233' : '2px solid transparent',
                                transition: 'all 0.2s ease-in-out'
                            }}
                            onMouseEnter={e => {
                                e.target.style.color = '#2F5233';
                            }}
                            onMouseLeave={e => {
                                if (currentView !== item.view) {
                                    e.target.style.color = '#6B7280';
                                }
                            }}
                            onClick={(e) => {
                                e.preventDefault();
                                handleClick(item.view);
                            }}
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem'
                }}>
                    {/* CHANGE 5: Conditionally render based on login status */}
                    {loggedIn && userDetail ? (
                        <>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                backgroundColor: '#2F5233',
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 'bold',
                                fontSize: '1rem',
                                cursor:'pointer'
                            }}
                            onClick={handleProfileView}
                            >
                                {getInitials(userDetail.name)}
                            </div>
                            <span style={{ fontWeight: '600', color: '#374151' }}>
                                Hi, {userDetail.name.split(' ')[0]}
                            </span>
                            <button style={{
                                background: '#D1FAE5', // A different color for logout
                                color: '#065F46',
                                padding: '0.6rem 1.25rem',
                                borderRadius: '0.5rem',
                                fontWeight: '600',
                                fontSize: '0.95rem',
                                border: '1px solid #6EE7B7',
                                cursor: 'pointer',
                                transition: 'background 0.3s ease'
                            }}
                                onMouseEnter={e => e.target.style.background = '#A7F3D0'}
                                onMouseLeave={e => e.target.style.background = '#D1FAE5'}
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <button style={{
                                background: '#2F5233',
                                color: 'white',
                                padding: '0.6rem 1.25rem',
                                borderRadius: '0.5rem',
                                fontWeight: '600',
                                fontSize: '0.95rem',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'background 0.3s ease'
                            }}
                                onMouseEnter={e => e.target.style.background = '#26432A'}
                                onMouseLeave={e => e.target.style.background = '#2F5233'}
                                onClick={handleLoginButtonClick}
                            >
                                Login
                            </button>
                            <i className="fas fa-user-circle" style={{ fontSize: '1.875rem', color: '#9CA3AF' }}></i>
                        </>
                    )}
                </div>
            </header>
            <main style={{ marginTop: '1.5rem' }}>
                {renderView()}
            </main>
        </div>
    );
}
export default Home;