import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-that-is-long';

export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    // Token is expected in the format "Bearer TOKEN"
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) {
        return res.sendStatus(401); // Unauthorized
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            console.error('JWT Verification Error:', err.message);
            return res.sendStatus(403); // Forbidden
        }
        
        // Ensure the user has the DOCTOR role for these routes
        if (user.role !== 'DOCTOR') {
            return res.status(403).json({ error: 'Access denied. This route is for doctors only.' });
        }
        
        // Attach the decoded user payload to the request object
        req.user = user; 
        
        next(); // Proceed to the next part of the request
    });
};