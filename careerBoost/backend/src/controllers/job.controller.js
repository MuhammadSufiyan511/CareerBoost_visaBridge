import { query } from '../config/database.js';

export const createJob = async (req, res, next) => {
  try {
    const employerId = req.user.id;
    const {
      title, description, requirements, responsibilities, jobType,
      location, isRemote, salaryMin, salaryMax, salaryCurrency,
      experienceLevel, skillsRequired, benefits, applicationDeadline,
      positionsAvailable, status
    } = req.body;

    const result = await query(
      `INSERT INTO jobs (
        employer_id, title, description, requirements, responsibilities,
        job_type, location, is_remote, salary_min, salary_max, salary_currency,
        experience_level, skills_required, benefits, application_deadline,
        positions_available, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
      RETURNING *`,
      [
        employerId, title, description, requirements, responsibilities,
        jobType, location, isRemote || false, salaryMin, salaryMax,
        salaryCurrency || 'USD', experienceLevel, skillsRequired,
        benefits, applicationDeadline, positionsAvailable || 1,
        status || 'active'
      ]
    );

    res.status(201).json({
      message: 'Job created successfully',
      job: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

export const getAllJobs = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      location,
      jobType,
      isRemote,
      experienceLevel,
      salaryMin,
      salaryMax
    } = req.query;

    const offset = (page - 1) * limit;
    let whereConditions = ['j.status = $1'];
    let params = ['active'];
    let paramCount = 1;

    if (search) {
      paramCount++;
      whereConditions.push(`(j.title ILIKE $${paramCount} OR j.description ILIKE $${paramCount})`);
      params.push(`%${search}%`);
    }

    if (location) {
      paramCount++;
      whereConditions.push(`j.location ILIKE $${paramCount}`);
      params.push(`%${location}%`);
    }

    if (jobType) {
      paramCount++;
      whereConditions.push(`j.job_type = $${paramCount}`);
      params.push(jobType);
    }

    if (isRemote !== undefined) {
      paramCount++;
      whereConditions.push(`j.is_remote = $${paramCount}`);
      params.push(isRemote === 'true');
    }

    if (experienceLevel) {
      paramCount++;
      whereConditions.push(`j.experience_level = $${paramCount}`);
      params.push(experienceLevel);
    }

    if (salaryMin) {
      paramCount++;
      whereConditions.push(`j.salary_min >= $${paramCount}`);
      params.push(salaryMin);
    }

    if (salaryMax) {
      paramCount++;
      whereConditions.push(`j.salary_max <= ${paramCount}`);
      params.push(salaryMax);
    }

    const whereClause = whereConditions.join(' AND ');

    const countResult = await query(
      `SELECT COUNT(*) FROM jobs j WHERE ${whereClause}`,
      params
    );

    const totalJobs = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalJobs / limit);

    params.push(limit, offset);
    const jobsResult = await query(
      `SELECT j.*, 
              u.first_name || ' ' || u.last_name as employer_name,
              ep.company_name, ep.company_logo,
              (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applications_count
       FROM jobs j
       JOIN users u ON j.employer_id = u.id
       LEFT JOIN employer_profiles ep ON u.id = ep.user_id
       WHERE ${whereClause}
       ORDER BY j.created_at DESC
       LIMIT ${paramCount + 1} OFFSET ${paramCount + 2}`,
      params
    );

    res.json({
      jobs: jobsResult.rows,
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

export const getJobById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Increment view count
    await query(
      'UPDATE jobs SET views_count = views_count + 1 WHERE id = $1',
      [id]
    );

    const result = await query(
      `SELECT j.*, 
              u.first_name || ' ' || u.last_name as employer_name,
              u.email as employer_email,
              ep.company_name, ep.company_logo, ep.company_website,
              ep.company_description, ep.industry, ep.company_size,
              (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applications_count
       FROM jobs j
       JOIN users u ON j.employer_id = u.id
       LEFT JOIN employer_profiles ep ON u.id = ep.user_id
       WHERE j.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({ job: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const updateJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employerId = req.user.id;

    // Check if job exists and belongs to employer
    const checkResult = await query(
      'SELECT * FROM jobs WHERE id = $1 AND employer_id = $2',
      [id, employerId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ 
        message: 'Job not found or you do not have permission to update it' 
      });
    }

    const allowedFields = [
      'title', 'description', 'requirements', 'responsibilities',
      'job_type', 'location', 'is_remote', 'salary_min', 'salary_max',
      'salary_currency', 'experience_level', 'skills_required',
      'benefits', 'application_deadline', 'positions_available', 'status'
    ];

    const updates = [];
    const values = [];
    let paramCount = 1;

    for (const field of allowedFields) {
      const camelField = field.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
      if (req.body[camelField] !== undefined) {
        updates.push(`${field} = ${paramCount}`);
        values.push(req.body[camelField]);
        paramCount++;
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    values.push(id);
    const result = await query(
      `UPDATE jobs SET ${updates.join(', ')} WHERE id = ${paramCount} RETURNING *`,
      values
    );

    res.json({
      message: 'Job updated successfully',
      job: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

export const deleteJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employerId = req.user.id;

    const result = await query(
      'DELETE FROM jobs WHERE id = $1 AND employer_id = $2 RETURNING id',
      [id, employerId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        message: 'Job not found or you do not have permission to delete it' 
      });
    }

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getEmployerJobs = async (req, res, next) => {
  try {
    const employerId = req.user.id;
    const { status, page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;
    let whereConditions = ['employer_id = $1'];
    let params = [employerId];

    if (status) {
      params.push(status);
      whereConditions.push(`status = ${params.length}`);
    }

    const whereClause = whereConditions.join(' AND ');

    const countResult = await query(
      `SELECT COUNT(*) FROM jobs WHERE ${whereClause}`,
      params
    );

    const totalJobs = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalJobs / limit);

    params.push(limit, offset);
    const result = await query(
      `SELECT j.*,
              (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applications_count,
              (SELECT COUNT(*) FROM applications WHERE job_id = j.id AND status = 'pending') as pending_applications
       FROM jobs j
       WHERE ${whereClause}
       ORDER BY j.created_at DESC
       LIMIT ${params.length - 1} OFFSET ${params.length}`,
      params
    );

    res.json({
      jobs: result.rows,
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

export default {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getEmployerJobs
};