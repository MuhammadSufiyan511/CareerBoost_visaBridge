import dotenv from 'dotenv';
dotenv.config();

import express, { json, urlencoded } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  credentials: true
}));
app.use(compression());
app.use(morgan('dev'));
app.use(json());
app.use(urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'CareerBoost API is running' });
});

const startServer = async () => {
  try {
    // Now import the DB and routes after dotenv ran
    const [{ default: pool }, { default: authRoutes }, { default: userRoutes }, { default: jobRoutes }, { default: applicationRoutes }, { default: savedJobRoutes }, { default: adminRoutes }] = await Promise.all([
      import('./src/config/database.js'),
      import('./src/routes/auth.routes.js'),
      import('./src/routes/user.routes.js'),
      import('./src/routes/job.routes.js'),
      import('./src/routes/application.routes.js'),
      import('./src/routes/savedJob.routes.js'),
      import('./src/routes/admin.routes.js'),
    ]);

    // Mount routes (now safe, since route modules that depend on DB will load after DB)
    app.use('/api/auth', authRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/jobs', jobRoutes);
    app.use('/api/applications', applicationRoutes);
    app.use('/api/saved-jobs', savedJobRoutes);
    app.use('/api/admin', adminRoutes);

    // Test DB connection
    await pool.query('SELECT NOW()');
    console.log('✅ Database connected successfully');

    // 404 handler (after routes)
    app.use((req, res) => {
      res.status(404).json({ message: 'Route not found' });
    });

    // Error handler
    // (import this dynamically if it depends on DB; otherwise you can keep static)
    const { default: errorHandler } = await import('./src/middleware/errorHandler.js');
    app.use(errorHandler);

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
