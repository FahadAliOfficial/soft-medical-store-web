import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch all medicines with related data
export async function GET() {
  try {
    const medicines = await prisma.medicine.findMany({
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        supplier: {
          select: {
            id: true,
            name: true,
            contactPerson: true,
          },
        },
        stockMovements: {
          take: 5,
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            id: true,
            type: true,
            quantity: true,
            createdAt: true,
            reason: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ medicines }, { status: 200 });
  } catch (error) {
    console.error('Error fetching medicines:', error);
    return NextResponse.json(
      { error: 'Failed to fetch medicines' },
      { status: 500 }
    );
  }
}

// POST - Create new medicine
export async function POST(request: NextRequest) {
  try {
    const {
      name,
      brand,
      genericName,
      categoryId,
      supplierId,
      batchNumber,
      barcode,
      dosage,
      strength,
      unitType,
      quantity,
      reorderLevel,
      costPrice,
      sellingPrice,
      manufacturingDate,
      expiryDate,
    } = await request.json();

    // Validate required fields
    if (!name || !categoryId || !supplierId || !batchNumber || !expiryDate || !costPrice || !sellingPrice) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if barcode already exists (if provided)
    if (barcode) {
      const existingMedicine = await prisma.medicine.findUnique({
        where: { barcode },
      });

      if (existingMedicine) {
        return NextResponse.json(
          { error: 'Medicine with this barcode already exists' },
          { status: 409 }
        );
      }
    }

    // Create medicine
    const medicine = await prisma.medicine.create({
      data: {
        name,
        brand,
        genericName,
        categoryId,
        supplierId,
        batchNumber,
        barcode,
        dosage,
        strength,
        unitType: unitType || 'tablets',
        quantity: quantity || 0,
        reorderLevel: reorderLevel || 10,
        costPrice: parseFloat(costPrice),
        sellingPrice: parseFloat(sellingPrice),
        manufacturingDate: manufacturingDate ? new Date(manufacturingDate) : null,
        expiryDate: new Date(expiryDate),
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        supplier: {
          select: {
            id: true,
            name: true,
            contactPerson: true,
          },
        },
      },
    });

    // Create initial stock movement record
    if (quantity && quantity > 0) {
      await prisma.stockMovement.create({
        data: {
          medicineId: medicine.id,
          type: 'PURCHASE',
          quantity: quantity,
          reason: 'Initial stock',
        },
      });
    }

    return NextResponse.json(
      { message: 'Medicine created successfully', medicine },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating medicine:', error);
    return NextResponse.json(
      { error: 'Failed to create medicine' },
      { status: 500 }
    );
  }
}
