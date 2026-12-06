import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { AuthRequest } from '../middlewares/authMiddleware';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// 1. Rent Schedule Generate Karein (Owner ye karega)
export const generateRentSchedules = async (req: AuthRequest, res: Response) => {
  try {
    const { leaseId } = req.params;
    const { numberOfMonths } = req.body; // Kitne mahino ki rent generate karni hai

    const lease = await prisma.lease.findUnique({ where: { id: leaseId } });
    if (!lease) return res.status(404).json({ status: 'error', message: 'Lease not found' });

    const schedules = [];
    let currentDate = new Date(lease.startDate);

    for (let i = 0; i < numberOfMonths; i++) {
      const dueDate = new Date(currentDate);
      dueDate.setMonth(dueDate.getMonth() + i);

      const schedule = await prisma.rentSchedule.create({
        data: {
          leaseId: lease.id,
          dueDate: dueDate,
          amount: lease.rentAmount,
          status: 'PENDING'
        }
      });
      schedules.push(schedule);
    }

    res.status(201).json({ status: 'success', message: `${schedules.length} rent schedules generated`, data: schedules });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

// 2. Tenant Rent Pay Karega
export const payRent = async (req: AuthRequest, res: Response) => {
  try {
    const { rentScheduleId } = req.params;
    const { amount, method } = req.body;

    const schedule = await prisma.rentSchedule.findUnique({ where: { id: rentScheduleId } });
    if (!schedule) return res.status(404).json({ status: 'error', message: 'Rent schedule not found' });
    if (schedule.status === 'PAID') return res.status(400).json({ status: 'error', message: 'Already paid' });

    // Transaction use karke Payment create karein aur Schedule ko PAID mark karein
    const payment = await prisma.$transaction(async (tx) => {
      await tx.rentSchedule.update({
        where: { id: rentScheduleId },
        data: { status: 'PAID' }
      });

      return tx.payment.create({
        data: {
          rentScheduleId,
          amount,
          method,
          transactionId: `TXN-${Date.now()}`
        }
      });
    });

    res.status(200).json({ status: 'success', message: 'Payment successful', data: payment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

// 3. Tenant apni Rent History dekhega
export const getMyRentHistory = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user?.userId;

    const history = await prisma.rentSchedule.findMany({
      where: { lease: { tenantId } },
      include: { payments: true, lease: { include: { unit: { include: { property: true } } } } }
    });

    res.status(200).json({ status: 'success', data: history });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};