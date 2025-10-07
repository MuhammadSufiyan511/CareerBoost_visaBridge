import { query } from '../config/database.js';

export const saveJob = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { jobId } = req.body;

    // Check if job exists
    const jobCheck = await query(
      'SELECT id FROM jobs WHERE id = $1',
      [jobId]
    );

    if (jobCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if already saved
    const existingResult = await query(
      'SELECT id FROM saved_jobs WHERE user_id = $1 AND job_id = $2',
      [userId, jobId]
    );

    if (existingResult.rows.length > 0) {
      return res.status(409).json({ message: 'Job already saved' });
    }

    const result = await query(
      'INSERT INTO saved_jobs (user_id, job_id) VALUES ($1, $2) RETURNING *',
      [userId, jobId]
    );

    res.status(201).json({
      message: 'Job saved successfully',
      savedJob: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

export const getSavedJobs = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;

    const countResult = await query(
      'SELECT COUNT(*) FROM saved_jobs WHERE user_id = $1',
      [userId]
    );

    const totalJobs = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalJobs / limit);

    const result = await query(
      `SELECT sj.id as saved_id, sj.saved_at,
              j.*,
              ep.company_name, ep.company_logo
       FROM saved_jobs sj
       JOIN jobs j ON sj.job_id = j.id
       JOIN users u ON j.employer_id = u.id
       LEFT JOIN employer_profiles ep ON u.id = ep.user_id
       WHERE sj.user_id = $1
       ORDER BY sj.saved_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    res.json({
      savedJobs: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalJobs,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const unsaveJob = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id: jobId } = req.params;

    const result = await query(
      'DELETE FROM saved_jobs WHERE user_id = $1 AND job_id = $2 RETURNING id',
      [userId, jobId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Saved job not found' });
    }

    res.json({ message: 'Job removed from saved list' });
  } catch (error) {
    next(error);
  }
};

export const checkIfJobSaved = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id: jobId } = req.params;

    const result = await query(
      'SELECT id FROM saved_jobs WHERE user_id = $1 AND job_id = $2',
      [userId, jobId]
    );

    res.json({ isSaved: result.rows.length > 0 });
  } catch (error) {
    next(error);
  }
};

export default {
  saveJob,
  getSavedJobs,
  unsaveJob,
  checkIfJobSaved
};