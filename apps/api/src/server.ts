
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import authRoutes from './routes/authRoutes';
import propertyRoutes from './routes/propertyRoutes'; // Naya import
import applicationRoutes from './routes/applicationRoutes';
import rentRoutes from './routes/rentRoutes';
import maintenanceRoutes from './routes/maintenanceRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5050;

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

app.use(cors());
app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes); // Naya route
app.use('/api/applications', applicationRoutes);
app.use('/api/rent', rentRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.listen(PORT, () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`);
});