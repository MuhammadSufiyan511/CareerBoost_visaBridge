import bcrypt from 'bcryptjs';
import { connect, query as _query } from '../config/database.js';

const { hash, compare } = bcrypt;
export const updateProfile = async (req, res, next) => {
  const client = await connect();
  
  try {
    const userId = req.user.id;
    const role = req.user.role;

    await client.query('BEGIN');

    // Update user table
    const userFields = ['firstName', 'lastName', 'phone', 'avatarUrl'];
    const userUpdates = [];
    const userValues = [];
    let paramCount = 1;

    for (const field of userFields) {
      if (req.body[field] !== undefined) {
        const dbField = field.replace(/([A-Z])/g, '_$1').toLowerCase();
        userUpdates.push(`${dbField} = $${paramCount}`);
        userValues.push(req.body[field]);
        paramCount++;
      }
    }

    if (userUpdates.length > 0) {
      userValues.push(userId);
      await client.query(
        `UPDATE users SET ${userUpdates.join(', ')} WHERE id = $${paramCount}`,
        userValues
      );
    }

    // Update profile based on role
    if (role === 'job_seeker') {
      const profileFields = [
        'title', 'bio', 'resumeUrl', 'skills', 'experienceYears',
        'education', 'location', 'linkedinUrl', 'portfolioUrl'
      ];
      const profileUpdates = [];
      const profileValues = [];
      paramCount = 1;

      for (const field of profileFields) {
        if (req.body[field] !== undefined) {
          const dbField = field.replace(/([A-Z])/g, '_$1').toLowerCase();
          profileUpdates.push(`${dbField} = $${paramCount}`);
          profileValues.push(req.body[field]);
          paramCount++;
        }
      }

      if (profileUpdates.length > 0) {
        profileValues.push(userId);
        await client.query(
          `UPDATE job_seeker_profiles SET ${profileUpdates.join(', ')} WHERE user_id = $${paramCount}`,
          profileValues
        );
      }
    } else if (role === 'employer') {
      const profileFields = [
        'companyName', 'companyLogo', 'companyWebsite', 'companyDescription',
        'industry', 'companySize', 'location'
      ];
      const profileUpdates = [];
      const profileValues = [];
      paramCount = 1;

      for (const field of profileFields) {
        if (req.body[field] !== undefined) {
          const dbField = field.replace(/([A-Z])/g, '_$1').toLowerCase();
          profileUpdates.push(`${dbField} = $${paramCount}`);
          profileValues.push(req.body[field]);
          paramCount++;
        }
      }

      if (profileUpdates.length > 0) {
        profileValues.push(userId);
        await client.query(
          `UPDATE employer_profiles SET ${profileUpdates.join(', ')} WHERE user_id = $${paramCount}`,
          profileValues
        );
      }
    }

    await client.query('COMMIT');

    // Fetch updated profile
    let query = 'SELECT * FROM users WHERE id = $1';
    if (role === 'job_seeker') {
      query = `
        SELECT u.*, jsp.*
        FROM users u
        LEFT JOIN job_seeker_profiles jsp ON u.id = jsp.user_id
        WHERE u.id = $1
      `;
    } else if (role === 'employer') {
      query = `
        SELECT u.*, ep.*
        FROM users u
        LEFT JOIN employer_profiles ep ON u.id = ep.user_id
        WHERE u.id = $1
      `;
    }

    const result = await client.query(query, [userId]);

    res.json({
      message: 'Profile updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        message: 'Current password and new password are required' 
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        message: 'New password must be at least 6 characters' 
      });
    }

    const result = await _query(
      'SELECT password_hash FROM users WHERE id = $1',
      [userId]
    );

    const isValidPassword = await compare(
      currentPassword, 
      result.rows[0].password_hash
    );

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    const hashedPassword = await hash(newPassword, 10);

    await _query(
      'UPDATE users SET password_hash = $1 WHERE id = $2',
      [hashedPassword, userId]
    );

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await _query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.avatar_url, u.created_at,
              ep.company_name, ep.company_logo, ep.company_website, ep.company_description,
              ep.industry, ep.company_size, ep.location
       FROM users u
       LEFT JOIN employer_profiles ep ON u.id = ep.user_id
       WHERE u.id = $1 AND u.is_active = true`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'Password is required to delete account' });
    }

    const result = await _query(
      'SELECT password_hash FROM users WHERE id = $1',
      [userId]
    );

    const isValidPassword = await compare(password, result.rows[0].password_hash);

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    await _query('DELETE FROM users WHERE id = $1', [userId]);

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export default {
  updateProfile,
  changePassword,
  getUserById,
  deleteAccount
};