import { Router } from 'express';
const router = Router();
import { getDashboardStats, getAllUsers, toggleUserStatus, deleteUser, getAllJobsAdmin, deleteJob, getAllApplicationsAdmin } from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/jobs', getAllJobsAdmin);
router.delete('/jobs/:id', deleteJob);
router.get('/applications', getAllApplicationsAdmin);

export default router;