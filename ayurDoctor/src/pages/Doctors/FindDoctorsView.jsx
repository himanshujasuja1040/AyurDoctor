import { useState, useEffect } from "react";
import DoctorCard from "./DoctorCard";

function FindDoctorsView() {
    // 1. Rename state to avoid confusion (e.g., apiDoctors)
    const [apiDoctors, setApiDoctors] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await fetch('http://localhost:3000/api/doctors');
                const data = await response.json();
                setApiDoctors(data);
            } catch (err) {
                console.log('Error fetching doctors: ', err);
            }
        };
        fetchDoctors();
    }, []);

    // 2. Remove the old hardcoded 'doctors' array.

    // 3. Filter the raw API data first.
    // Note: The API data doesn't have 'specialty', so we search by name and bio.
    const filteredApiDoctors = apiDoctors.filter(doc =>
        doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (doc.bio && doc.bio.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // 4. Map the filtered API data to the structure your DoctorCard component expects.
    const processedDoctors = filteredApiDoctors.map(doc => ({
        id: doc.id,
        name: doc.name,
        // Use the 'bio' field or a default value for specialty
        specialty: doc.bio || 'Ayurvedic Specialist',
        // Provide default values for missing data
        rating: 4.5, // Default rating
        reviews: Math.floor(Math.random() * 150) + 10, // Random reviews for placeholder
        // Map the correct fields
        experience: doc.yearsExperience,
        languages: doc.languages.join(', '), // Convert array to comma-separated string
        // Use the avatarUrl from the API, or your default if it's null
        image: doc.avatarUrl || 'https://placehold.co/80x80/E2E8F0/4A5563?text=Dr.',
        // Provide default values for availability
        availableToday: true, // Or some other logic
        // Pass original data in case the profile view needs it
        ...doc
    }));

    return (
        <div id="view-find-doctors" style={{ maxWidth: "90%", margin: "0.25rem auto", padding: "1rem" }}>
            {/* Heading Section - No changes needed */}
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <h2 style={{ fontSize: "2rem", fontWeight: "700", color: "#2F4F2F" }}>
                    Find Your Ayurvedic Expert
                </h2>
                <p style={{ color: "#6B7280", fontSize: "0.95rem" }}>
                    Book appointments with certified doctors for online or in-person consultations.
                </p>
            </div>

            {/* Search Card - No changes needed */}
            <div
                style={{
                    background: "white",
                    padding: "1.5rem",
                    borderRadius: "1rem",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                }}
            >
                <div style={{ position: "relative", width: "94.5%" }}>
                    <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem", color: "#9CA3AF" }}>
                        🔍
                    </span>
                    <input
                        type="text"
                        placeholder="Search by name or bio"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: "100%", paddingLeft: "3rem", paddingRight: "1rem", paddingTop: "0.75rem", paddingBottom: "0.75rem",
                            border: "1px solid #D1D5DB", borderRadius: "0.75rem", outline: "none", fontSize: "0.95rem",
                            transition: "border-color 0.2s, box-shadow 0.2s",
                        }}
                        onFocus={(e) => { e.target.style.borderColor = "#3A643B"; e.target.style.boxShadow = "0 0 0 3px rgba(58, 100, 59, 0.2)"; }}
                        onBlur={(e) => { e.target.style.borderColor = "#D1D5DB"; e.target.style.boxShadow = "none"; }}
                    />
                </div>
                <select
                    style={{
                        width: "100%", padding: "0.75rem", border: "1px solid #D1D5DB", borderRadius: "0.75rem", outline: "none",
                        fontSize: "0.95rem", backgroundColor: "white", transition: "border-color 0.2s, box-shadow 0.2s",
                    }}
                    onFocus={(e) => { e.target.style.borderColor = "#3A643B"; e.target.style.boxShadow = "0 0 0 3px rgba(58, 100, 59, 0.2)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#D1D5DB"; e.target.style.boxShadow = "none"; }}
                >
                    <option>Any</option>
                    <option>Online</option>
                    <option>In-Person</option>
                </select>
            </div>

            {/* Doctor Cards - Use the new processedDoctors array */}
            <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {processedDoctors.length > 0 ? (
                    processedDoctors.map(doc => <DoctorCard key={doc.id} doctor={doc} />)
                ) : (
                    <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#888' }}>No doctors found.</p>
                )}
            </div>
        </div>
    );
}

export default FindDoctorsView;