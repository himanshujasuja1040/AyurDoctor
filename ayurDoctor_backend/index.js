import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { pool } from './db/connection.js';

const app = express();
const PORT = 3000;

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-that-is-long';

// --- Middlewares ---
app.use(cors());
app.use(express.json());

// --- Authentication Middleware ---
// This middleware will verify the JWT and attach the user payload to the request.
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

    if (token == null) {
        return res.status(401).json({ error: 'Unauthorized: No token provided.' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            console.error('JWT Verification Error:', err.message);
            return res.status(403).json({ error: 'Forbidden: Invalid or expired token.' });
        }
        req.user = user; // Attach user data (id, role, etc.) to the request
        next();
    });
};


// --- API ROUTES ---

// ## REGISTER A NEW PATIENT (USER) ##
app.post('/api/register', async (req, res) => {
    const { name, email, password, phone, gender, dob, timezone, avatarUrl } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    try {
        const userExists = await pool.query('SELECT * FROM "User" WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(409).json({ error: 'A user with this email already exists.' });
        }

        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);
        const newUserId = uuidv4();

        const newUserQuery = `
            INSERT INTO "User" (id, name, email, "passwordHash", phone, gender, dob, timezone, "avatarUrl", role)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'PATIENT')
            RETURNING id, name, email, role;
        `;
        const newUser = await pool.query(newUserQuery, [
            newUserId, name, email, passwordHash, phone, gender, dob, timezone, avatarUrl
        ]);

        res.status(201).json({
            message: 'User registered successfully!',
            user: newUser.rows[0],
        });
    } catch (err) {
        console.error('Error during user registration:', err.stack);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

// ## REGISTER A NEW DOCTOR ##
app.post('/api/doctors/register', async (req, res) => {
    const client = await pool.connect();

    try {
        const { name, email, password, phone, profile } = req.body;
        const { bio, yearsExperience, languages, licenseNumber, licenseAuthority, hourlyRate } = profile;

        if (!name || !email || !password || !licenseNumber || !licenseAuthority) {
            return res.status(400).json({ error: 'Name, email, password, and license information are required.' });
        }

        await client.query('BEGIN');

        const userExists = await client.query('SELECT * FROM "User" WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            await client.query('ROLLBACK');
            return res.status(409).json({ error: 'A user with this email already exists.' });
        }

        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);
        const newUserId = uuidv4();

        const newUserQuery = `
            INSERT INTO "User" (id, name, email, "passwordHash", phone, role)
            VALUES ($1, $2, $3, $4, $5, 'DOCTOR')
            RETURNING id;
        `;
        const newUserResult = await client.query(newUserQuery, [newUserId, name, email, passwordHash, phone]);
        const createdUserId = newUserResult.rows[0].id;

        const newProfileId = uuidv4();
        const newDoctorProfileQuery = `
            INSERT INTO "DoctorProfile" (id, "userId", bio, "yearsExperience", languages, "licenseNumber", "licenseAuthority", "hourlyRate")
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8);
        `;
        await client.query(newDoctorProfileQuery, [
            newProfileId, createdUserId, bio, yearsExperience, languages, licenseNumber, licenseAuthority, hourlyRate
        ]);

        await client.query('COMMIT');
        
        res.status(201).json({ message: 'Doctor registered successfully! Please login to continue.' });

    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Error during doctor registration:', err.stack);
        res.status(500).json({ error: 'Internal server error during registration.' });
    } finally {
        client.release();
    }
});

// ## GENERAL LOGIN (for Patients) ##
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    try {
        const userResult = await pool.query('SELECT * FROM "User" WHERE email = $1', [email]);
        if (userResult.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }
        const user = userResult.rows[0];

        const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordMatch) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }
        
        if (user.role === 'DOCTOR') {
            return res.status(403).json({ error: 'Access denied. Please use the doctor-specific login portal.' });
        }

        const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({ message: 'Login successful!', token });
    } catch (err) {
        console.error('Error during login:', err.stack);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

// ## DOCTOR-SPECIFIC LOGIN ##
app.post('/api/doctors/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    try {
        const doctorQuery = `
            SELECT 
                u.id as "userId", u.name, u.email, u."passwordHash", u.phone, u.role, u."avatarUrl",
                dp.id as "profileId", dp.bio, dp."yearsExperience", dp.languages, 
                dp."licenseNumber", dp."licenseAuthority", dp."hourlyRate"
            FROM "User" u
            JOIN "DoctorProfile" dp ON u.id = dp."userId"
            WHERE u.email = $1 AND u.role = 'DOCTOR';
        `;
        const doctorResult = await pool.query(doctorQuery, [email]);

        if (doctorResult.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials or not a doctor.' });
        }
        const doctorData = doctorResult.rows[0];

        const isPasswordMatch = await bcrypt.compare(password, doctorData.passwordHash);
        if (!isPasswordMatch) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }
        
        // Remove password hash before creating the token payload
        const { passwordHash, ...payloadData } = doctorData;
        const payload = { ...payloadData, id: doctorData.userId }; // Ensure payload has a top-level `id`

        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({ message: 'Login successful!', token });
    } catch (err) {
        console.error('Error during doctor login:', err.stack);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

// ## GET ALL DOCTORS' PUBLIC PROFILES ##
app.get('/api/doctors', async (req, res) => {
    try {
        // FIXED: Returns both userId and the crucial profileId
        const doctorsQuery = `
            SELECT 
                u.id as "userId", 
                u.name, 
                u.email, 
                u.phone,
                u."avatarUrl",
                dp.id as "profileId",
                dp.bio, 
                dp."yearsExperience", 
                dp.languages,
                dp."hourlyRate"
            FROM "User" u
            JOIN "DoctorProfile" dp ON u.id = dp."userId"
            WHERE u.role = 'DOCTOR';
        `;
        const doctors = await pool.query(doctorsQuery);

        if (doctors.rows.length === 0) {
            return res.status(404).json({ message: 'No doctors found.' });
        }
        
        res.status(200).json(doctors.rows);

    } catch (err) {
        console.error("Error fetching doctors' details:", err.stack);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

// ## BOOK AN APPOINTMENT ##
// FIXED: This is now a secure route for PATIENTS only.
app.post('/api/appointments', authenticateToken, async (req, res) => {
    if (req.user.role !== 'PATIENT') {
        return res.status(403).json({ error: 'Forbidden: Only patients can book appointments.' });
    }

    // The doctor's PROFILE ID should be sent from the frontend
    const { doctorProfileId, slotId, notes, sessionType, priceINR } = req.body;
    const patientId = req.user.id; // Securely get patient ID from the token

    if (!doctorProfileId || !slotId || !sessionType || !priceINR) {
        return res.status(400).json({ error: 'doctorProfileId, slotId, sessionType, and priceINR are required.' });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const newAppointmentId = uuidv4();
        const appointmentQuery = `
            INSERT INTO "Appointment" 
                (id, "patientId", "doctorId", "slotId", status, notes, "sessionType", "priceINR")
            VALUES ($1, $2, $3, $4, 'CONFIRMED', $5, $6, $7)
            RETURNING *; 
        `;
        const newAppointment = await client.query(appointmentQuery, [
            newAppointmentId, patientId, doctorProfileId, slotId, notes, sessionType, priceINR
        ]);
        
        await client.query('COMMIT');
        
        res.status(201).json({
            message: 'Appointment booked successfully!',
            appointment: newAppointment.rows[0],
        });

    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Error booking appointment:', err.stack);
        res.status(500).json({ error: 'Internal server error.' });
    } finally {
        client.release();
    }
});

// ## GET ALL APPOINTMENTS FOR THE LOGGED-IN USER (PATIENT OR DOCTOR) ##
// FIXED: This is now a secure route.
app.get('/api/appointments', authenticateToken, async (req, res) => {
    const userId = req.user.id;
    const userRole = req.user.role;

    try {
        let query;
        if (userRole === 'PATIENT') {
            query = `
                SELECT 
                    appt.*,
                    doc_user.name AS "doctorName",
                    doc_user."avatarUrl" AS "doctorAvatarUrl"
                FROM "Appointment" appt
                JOIN "DoctorProfile" dp ON appt."doctorId" = dp.id
                JOIN "User" doc_user ON dp."userId" = doc_user.id
                WHERE appt."patientId" = $1
                ORDER BY appt."createdAt" DESC;
            `;
        } else if (userRole === 'DOCTOR') {
            // FIXED: This query now correctly filters by the doctor's USER ID.
            query = `
                SELECT 
                    appt.*,
                    patient.name AS "patientName",
                    patient."avatarUrl" AS "patientAvatarUrl"
                FROM "Appointment" appt
                JOIN "User" patient ON appt."patientId" = patient.id
                JOIN "DoctorProfile" dp ON appt."doctorId" = dp.id
                WHERE dp."userId" = $1
                ORDER BY appt."createdAt" DESC;
            `;
        } else {
            return res.status(403).json({ error: 'Invalid user role.' });
        }

        const appointments = await pool.query(query, [userId]);
        res.status(200).json(appointments.rows);

    } catch (err)        {
        console.error('Error fetching appointments:', err.stack);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));