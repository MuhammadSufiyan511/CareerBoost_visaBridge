import { query as _query } from '../config/database.js';

export const applyToJob = async (req, res, next) => {
  try {
    const { id: jobId } = req.params;
    const applicantId = req.user.id;
    const { coverLetter, resumeUrl, answers } = req.body;

    // Check if job exists and is active
    const jobResult = await _query(
      'SELECT * FROM jobs WHERE id = $1 AND status = $2',
      [jobId, 'active']
    );

    if (jobResult.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found or not accepting applications' });
    }

    // Check if already applied
    const existingApplication = await _query(
      'SELECT id FROM applications WHERE job_id = $1 AND applicant_id = $2',
      [jobId, applicantId]
    );

    if (existingApplication.rows.length > 0) {
      return res.status(409).json({ message: 'You have already applied to this job' });
    }

    // Get user's resume from profile if not provided
    let finalResumeUrl = resumeUrl;
    if (!finalResumeUrl) {
      const profileResult = await _query(
        'SELECT resume_url FROM job_seeker_profiles WHERE user_id = $1',
        [applicantId]
      );
      finalResumeUrl = profileResult.rows[0]?.resume_url;
    }

    const result = await _query(
      `INSERT INTO applications (job_id, applicant_id, cover_letter, resume_url, answers)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [jobId, applicantId, coverLetter, finalResumeUrl, answers ? JSON.stringify(answers) : null]
    );

    res.status(201).json({
      message: 'Application submitted successfully',
      application: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

export const getMyApplications = async (req, res, next) => {
  try {
    const applicantId = req.user.id;
    const { status, page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;
    let whereConditions = ['a.applicant_id = $1'];
    let params = [applicantId];

    if (status) {
      params.push(status);
      whereConditions.push(`a.status = $${params.length}`);
    }

    const whereClause = whereConditions.join(' AND ');

    const countResult = await _query(
      `SELECT COUNT(*) FROM applications a WHERE ${whereClause}`,
      params
    );

    const totalApplications = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalApplications / limit);

    params.push(limit, offset);
    const result = await _query(
      `SELECT a.*,
              j.title as job_title, j.location as job_location, 
              j.job_type, j.is_remote,
              ep.company_name, ep.company_logo
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN users u ON j.employer_id = u.id
       LEFT JOIN employer_profiles ep ON u.id = ep.user_id
       WHERE ${whereClause}
       ORDER BY a.applied_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({
      applications: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalApplications,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getJobApplications = async (req, res, next) => {
  try {
    const { id: jobId } = req.params;
    const employerId = req.user.id;
    const { status, page = 1, limit = 10 } = req.query;

    // Verify job belongs to employer
    const jobCheck = await _query(
      'SELECT id FROM jobs WHERE id = $1 AND employer_id = $2',
      [jobId, employerId]
    );

    if (jobCheck.rows.length === 0) {
      return res.status(404).json({ 
        message: 'Job not found or you do not have permission to view applications' 
      });
    }

    const offset = (page - 1) * limit;
    let whereConditions = ['a.job_id = $1'];
    let params = [jobId];

    if (status) {
      params.push(status);
      whereConditions.push(`a.status = $${params.length}`);
    }

    const whereClause = whereConditions.join(' AND ');

    const countResult = await _query(
      `SELECT COUNT(*) FROM applications a WHERE ${whereClause}`,
      params
    );

    const totalApplications = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalApplications / limit);

    params.push(limit, offset);
    const result = await _query(
      `SELECT a.*,
              u.first_name, u.last_name, u.email, u.phone,
              jsp.title as applicant_title, jsp.bio, jsp.skills,
              jsp.experience_years, jsp.linkedin_url
       FROM applications a
       JOIN users u ON a.applicant_id = u.id
       LEFT JOIN job_seeker_profiles jsp ON u.id = jsp.user_id
       WHERE ${whereClause}
       ORDER BY a.applied_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({
      applications: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalApplications,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    let query;
    let params;

    if (userRole === 'job_seeker') {
      query = `
        SELECT a.*,
               j.title as job_title, j.description as job_description,
               j.location as job_location, j.job_type, j.is_remote,
               ep.company_name, ep.company_logo, ep.company_website
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        JOIN users u ON j.employer_id = u.id
        LEFT JOIN employer_profiles ep ON u.id = ep.user_id
        WHERE a.id = $1 AND a.applicant_id = $2
      `;
      params = [id, userId];
    } else if (userRole === 'employer') {
      query = `
        SELECT a.*,
               u.first_name, u.last_name, u.email, u.phone,
               jsp.title as applicant_title, jsp.bio, jsp.skills,
               jsp.experience_years, jsp.education, jsp.location,
               jsp.linkedin_url, jsp.portfolio_url,
               j.title as job_title
        FROM applications a
        JOIN users u ON a.applicant_id = u.id
        LEFT JOIN job_seeker_profiles jsp ON u.id = jsp.user_id
        JOIN jobs j ON a.job_id = j.id
        WHERE a.id = $1 AND j.employer_id = $2
      `;
      params = [id, userId];
    } else {
      return res.status(403).json({ message: 'Permission denied' });
    }

    const result = await _query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json({ application: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employerId = req.user.id;
    const { status, notes } = req.body;

    // Verify application belongs to employer's job
    const checkResult = await _query(
      `SELECT a.id FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE a.id = $1 AND j.employer_id = $2`,
      [id, employerId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ 
        message: 'Application not found or you do not have permission to update it' 
      });
    }

    const updates = ['status = $1'];
    const params = [status];
    let paramCount = 2;

    if (notes !== undefined) {
      updates.push(`notes = $${paramCount}`);
      params.push(notes);
      paramCount++;
    }

    params.push(id);
    const result = await _query(
      `UPDATE applications SET ${updates.join(', ')} 
       WHERE id = $${paramCount}
       RETURNING *`,
      params
    );

    res.json({
      message: 'Application status updated successfully',
      application: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

export const withdrawApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    const applicantId = req.user.id;

    const result = await _query(
      'DELETE FROM applications WHERE id = $1 AND applicant_id = $2 RETURNING id',
      [id, applicantId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        message: 'Application not found or already withdrawn' 
      });
    }

    res.json({ message: 'Application withdrawn successfully' });
  } catch (error) {
    next(error);
  }
};

export default {
  applyToJob,
  getMyApplications,
  getJobApplications,
  getApplicationById,
  updateApplicationStatus,
  withdrawApplication
};