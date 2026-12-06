import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { AuthRequest } from '../middlewares/authMiddleware';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// 1. Tenant naya Application de sakta hai
export const applyForUnit = async (req: AuthRequest, res: Response) => {
  try {
    const { unitId } = req.params;
    const tenantId = req.user?.userId;

    if (!tenantId) return res.status(401).json({ message: 'Unauthorized' });

    // Check karein ki unit available hai ya nahi
    const unit = await prisma.unit.findUnique({ where: { id: unitId } });
    if (!unit || unit.status !== 'AVAILABLE') {
      return res.status(400).json({ status: 'error', message: 'Unit is not available' });
    }

    // Check karein ki pehle se koi application toh nahi hai
    const existingApp = await prisma.application.findFirst({
      where: { unitId, tenantId, status: 'PENDING' }
    });
    if (existingApp) {
      return res.status(400).json({ status: 'error', message: 'You already have a pending application for this unit' });
    }

    const application = await prisma.application.create({
      data: {
        unitId,
        tenantId,
        status: 'PENDING',
      },
    });

    res.status(201).json({ status: 'success', data: application });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

// 2. Owner application approve karke Lease bana sakta hai
export const approveApplication = async (req: AuthRequest, res: Response) => {
  try {
    const { applicationId } = req.params;
    const { startDate, endDate } = req.body;

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { unit: true }
    });

    if (!application) return res.status(404).json({ status: 'error', message: 'Application not found' });
    
    // Unit ko occupied mark karein aur Application ko approved karein
    const lease = await prisma.$transaction(async (tx) => {
      await tx.application.update({
        where: { id: applicationId },
        data: { status: 'APPROVED' },
      });

      await tx.unit.update({
        where: { id: application.unitId },
        data: { status: 'OCCUPIED' },
      });

      return tx.lease.create({
        data: {
          unitId: application.unitId,
          tenantId: application.tenantId,
          applicationId: applicationId,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          rentAmount: application.unit.rentAmount,
        },
      });
    });

    res.status(200).json({ status: 'success', message: 'Application approved and Lease created', data: lease });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};