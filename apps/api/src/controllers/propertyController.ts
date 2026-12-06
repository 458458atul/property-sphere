import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { AuthRequest } from '../middlewares/authMiddleware';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// 1. Naya Property Create Karein
export const createProperty = async (req: AuthRequest, res: Response) => {
  try {
    const { name, address, city, state, zipCode, propertyType, description } = req.body;
    const ownerId = req.user?.userId;

    if (!ownerId) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }

    const property = await prisma.property.create({
      data: {
        ownerId,
        name,
        address,
        city,
        state,
        zipCode,
        propertyType,
        description,
      },
    });

    res.status(201).json({ status: 'success', data: property });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

// 2. Saari Properties Dekhein
export const getProperties = async (req: AuthRequest, res: Response) => {
  try {
    const properties = await prisma.property.findMany({
      include: { units: true },
    });
    res.status(200).json({ status: 'success', data: properties });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

// 3. Property mein naya Unit add karein
export const addUnit = async (req: AuthRequest, res: Response) => {
  try {
    const { propertyId } = req.params;
    const { unitNumber, bedrooms, bathrooms, rentAmount } = req.body;

    const unit = await prisma.unit.create({
      data: {
        propertyId,
        unitNumber,
        bedrooms,
        bathrooms,
        rentAmount,
      },
    });

    res.status(201).json({ status: 'success', data: unit });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};