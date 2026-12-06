import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { AuthRequest } from '../middlewares/authMiddleware';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

export const createRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { unitId, title, description, priority } = req.body;
    const tenantId = req.user?.userId;

    if (!tenantId) return res.status(401).json({ message: 'Unauthorized' });

    const request = await prisma.maintenanceRequest.create({
      data: { unitId, tenantId, title, description, priority }
    });

    res.status(201).json({ status: 'success', data: request });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

export const getAllRequests = async (req: AuthRequest, res: Response) => {
  try {
    const requests = await prisma.maintenanceRequest.findMany({
      include: {
        tenant: { select: { firstName: true, lastName: true } },
        unit: { include: { property: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ status: 'success', data: requests });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

export const resolveRequest = async (req: AuthRequest, res: Response) => {
  try {
    const requestId = req.params.requestId as string;
    const request = await prisma.maintenanceRequest.update({
      where: { id: requestId },
      data: { status: 'RESOLVED' }
    });
    res.status(200).json({ status: 'success', data: request });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};