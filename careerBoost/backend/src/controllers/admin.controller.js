import { query } from '../config/database.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'job_seeker') as total_job_seekers,
        (SELECT COUNT(*) FROM users WHERE role = 'employer') as total_employers,
        (SELECT COUNT(*) FROM jobs) as total_jobs,
        (SELECT COUNT(*) FROM jobs WHERE status = 'active') as active_jobs,
        (SELECT COUNT(*) FROM applications) as total_applications,
        (SELECT COUNT(*) FROM applications WHERE status = 'pending') as pending_applications,
        (SELECT COUNT(*) FROM users WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') as new_users_last_month,
        (SELECT COUNT(*) FROM jobs WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') as new_jobs_last_month
    `);

    const recentActivity = await query(`
      (SELECT 'user' as type, first_name || ' ' || last_name as name, role, created_at as activity_date
       FROM users ORDER BY created_at DESC LIMIT 5)
      UNION ALL
      (SELECT 'job' as type, title as name, 'job_posted' as role, created_at as activity_date
       FROM jobs ORDER BY created_at DESC LIMIT 5)
      UNION ALL
      (SELECT 'application' as type, 'Application #' || a.id as name, a.status as role, a.applied_at as activity_date
       FROM applications a ORDER BY a.applied_at DESC LIMIT 5)
      ORDER BY activity_date DESC LIMIT 15
    `);

    res.json({
      stats: stats.rows[0],
      recentActivity: recentActivity.rows
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20, isActive } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let params = [];
    let paramCount = 0;

    if (role) {
      paramCount++;
      whereConditions.push(`u.role = ${paramCount}`);
      params.push(role);
    }

    if (search) {
      paramCount++;
      whereConditions.push(`(u.first_name ILIKE ${paramCount} OR u.last_name ILIKE ${paramCount} OR u.email ILIKE ${paramCount})`);
      params.push(`%${search}%`);
    }

    if (isActive !== undefined) {
      paramCount++;
      whereConditions.push(`u.is_active = ${paramCount}`);
      params.push(isActive === 'true');
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    const countResult = await query(
      `SELECT COUNT(*) FROM users u ${whereClause}`,
      params
    );

    const totalUsers = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalUsers / limit);

    params.push(limit, offset);
    const result = await query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.phone,
              u.is_active, u.email_verified, u.created_at,
              CASE 
                WHEN u.role = 'employer' THEN ep.company_name
                WHEN u.role = 'job_seeker' THEN jsp.title
                ELSE NULL
              END as profile_info
       FROM users u
       LEFT JOIN employer_profiles ep ON u.id = ep.user_id
       LEFT JOIN job_seeker_profiles jsp ON u.id = jsp.user_id
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT ${paramCount + 1} OFFSET ${paramCount + 2}`,
      params
    );

    res.json({
      users: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalUsers,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      `UPDATE users SET is_active = NOT is_active 
       WHERE id = $1 
       RETURNING id, email, first_name, last_name, is_active`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: `User ${result.rows[0].is_active ? 'activated' : 'deactivated'} successfully`,
      user: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getAllJobsAdmin = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let params = [];
    let paramCount = 0;

    if (status) {
      paramCount++;
      whereConditions.push(`j.status = ${paramCount}`);
      params.push(status);
    }

    if (search) {
      paramCount++;
      whereConditions.push(`(j.title ILIKE ${paramCount} OR j.description ILIKE ${paramCount})`);
      params.push(`%${search}%`);
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    const countResult = await query(
      `SELECT COUNT(*) FROM jobs j ${whereClause}`,
      params
    );

    const totalJobs = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalJobs / limit);

    params.push(limit, offset);
    const result = await query(
      `SELECT j.*, 
              u.first_name || ' ' || u.last_name as employer_name,
              u.email as employer_email,
              ep.company_name,
              (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applications_count
       FROM jobs j
       JOIN users u ON j.employer_id = u.id
       LEFT JOIN employer_profiles ep ON u.id = ep.user_id
       ${whereClause}
       ORDER BY j.created_at DESC
       LIMIT ${paramCount + 1} OFFSET ${paramCount + 2}`,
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

export const deleteJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM jobs WHERE id = $1 RETURNING id, title',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({ 
      message: 'Job deleted successfully',
      job: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

export const getAllApplicationsAdmin = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let params = [];
    let paramCount = 0;

    if (status) {
      paramCount++;
      whereConditions.push(`a.status = ${paramCount}`);
      params.push(status);
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    const countResult = await query(
      `SELECT COUNT(*) FROM applications a ${whereClause}`,
      params
    );

    const totalApplications = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalApplications / limit);

    params.push(limit, offset);
    const result = await query(
      `SELECT a.*,
              j.title as job_title,
              u.first_name || ' ' || u.last_name as applicant_name,
              u.email as applicant_email,
              emp.first_name || ' ' || emp.last_name as employer_name,
              ep.company_name
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN users u ON a.applicant_id = u.id
       JOIN users emp ON j.employer_id = emp.id
       LEFT JOIN employer_profiles ep ON emp.id = ep.user_id
       ${whereClause}
       ORDER BY a.applied_at DESC
       LIMIT ${paramCount + 1} OFFSET ${paramCount + 2}`,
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

export default {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  deleteUser,
  getAllJobsAdmin,
  deleteJob,
  getAllApplicationsAdmin
};