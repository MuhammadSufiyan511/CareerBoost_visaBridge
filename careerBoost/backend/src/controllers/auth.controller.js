import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connect, query as _query } from '../config/database.js';


const { hash, compare } = bcrypt;
const { sign, verify } = jwt;

export const generateToken = (userId) => {
  return sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

export const register = async (req, res, next) => {
  const client = await connect();
  
  try {
    const { email, password, firstName, lastName, role, phone } = req.body;

    await client.query('BEGIN');

    const hashedPassword = await hash(password, 10);

    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role, phone)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, first_name, last_name, role, created_at`,
      [email, hashedPassword, firstName, lastName, role, phone]
    );

    const user = userResult.rows[0];

    // Create profile based on role
    if (role === 'job_seeker') {
      await client.query(
        'INSERT INTO job_seeker_profiles (user_id) VALUES ($1)',
        [user.id]
      );
    } else if (role === 'employer') {
      const companyName = req.body.companyName || `${firstName} ${lastName}'s Company`;
      await client.query(
        'INSERT INTO employer_profiles (user_id, company_name) VALUES ($1, $2)',
        [user.id, companyName]
      );
    }

    await client.query('COMMIT');

    const token = generateToken(user.id);

    res.status(201).json({
      message: 'Registration successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role
      },
      token
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await _query(
      `SELECT id, email, password_hash, first_name, last_name, role, is_active
       FROM users WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const isValidPassword = await compare(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let query = `
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.phone, 
             u.avatar_url, u.created_at
      FROM users u
      WHERE u.id = $1
    `;

    if (role === 'job_seeker') {
      query = `
        SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.phone,
               u.avatar_url, u.created_at,
               jsp.title, jsp.bio, jsp.resume_url, jsp.skills, 
               jsp.experience_years, jsp.education, jsp.location,
               jsp.linkedin_url, jsp.portfolio_url
        FROM users u
        LEFT JOIN job_seeker_profiles jsp ON u.id = jsp.user_id
        WHERE u.id = $1
      `;
    } else if (role === 'employer') {
      query = `
        SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.phone,
               u.avatar_url, u.created_at,
               ep.company_name, ep.company_logo, ep.company_website,
               ep.company_description, ep.industry, ep.company_size, ep.location
        FROM users u
        LEFT JOIN employer_profiles ep ON u.id = ep.user_id
        WHERE u.id = $1
      `;
    }

    const result = await _query(query, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export default { register, login, getProfile };