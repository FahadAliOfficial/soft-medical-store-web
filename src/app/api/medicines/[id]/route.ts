import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch single medicine
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const medicine = await prisma.medicine.findUnique({
      where: { id },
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
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            id: true,
            type: true,
            quantity: true,
            createdAt: true,
            reason: true,
            reference: true,
          },
        },
      },
    });

    if (!medicine) {
      return NextResponse.json(
        { error: 'Medicine not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ medicine }, { status: 200 });
  } catch (error) {
    console.error('Error fetching medicine:', error);
    return NextResponse.json(
      { error: 'Failed to fetch medicine' },
      { status: 500 }
    );
  }
}

// PUT - Update medicine
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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
      active,
    } = await request.json();

    // Check if medicine exists
    const existingMedicine = await prisma.medicine.findUnique({
      where: { id },
    });

    if (!existingMedicine) {
      return NextResponse.json(
        { error: 'Medicine not found' },
        { status: 404 }
      );
    }

    // Check if barcode is already taken by another medicine
    if (barcode && barcode !== existingMedicine.barcode) {
      const barcodeExists = await prisma.medicine.findUnique({
        where: { barcode },
      });

      if (barcodeExists) {
        return NextResponse.json(
          { error: 'Barcode is already taken by another medicine' },
          { status: 409 }
        );
      }
    }

    // Prepare update data
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (brand !== undefined) updateData.brand = brand;
    if (genericName !== undefined) updateData.genericName = genericName;
    if (categoryId !== undefined) updateData.categoryId = categoryId;
    if (supplierId !== undefined) updateData.supplierId = supplierId;
    if (batchNumber !== undefined) updateData.batchNumber = batchNumber;
    if (barcode !== undefined) updateData.barcode = barcode;
    if (dosage !== undefined) updateData.dosage = dosage;
    if (strength !== undefined) updateData.strength = strength;
    if (unitType !== undefined) updateData.unitType = unitType;
    if (reorderLevel !== undefined) updateData.reorderLevel = reorderLevel;
    if (costPrice !== undefined) updateData.costPrice = parseFloat(costPrice);
    if (sellingPrice !== undefined) updateData.sellingPrice = parseFloat(sellingPrice);
    if (manufacturingDate !== undefined) updateData.manufacturingDate = manufacturingDate ? new Date(manufacturingDate) : null;
    if (expiryDate !== undefined) updateData.expiryDate = new Date(expiryDate);
    if (active !== undefined) updateData.active = active;

    // Handle quantity update with stock movement
    if (quantity !== undefined && quantity !== existingMedicine.quantity) {
      const quantityDiff = quantity - existingMedicine.quantity;
      updateData.quantity = quantity;

      // Create stock movement record
      await prisma.stockMovement.create({
        data: {
          medicineId: id,
          type: quantityDiff > 0 ? 'ADJUSTMENT' : 'ADJUSTMENT',
          quantity: Math.abs(quantityDiff),
          reason: quantityDiff > 0 ? 'Stock increase' : 'Stock decrease',
        },
      });
    }

    // Update medicine
    const medicine = await prisma.medicine.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json(
      { message: 'Medicine updated successfully', medicine },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating medicine:', error);
    return NextResponse.json(
      { error: 'Failed to update medicine' },
      { status: 500 }
    );
  }
}

// DELETE - Delete medicine
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    // Check if medicine exists
    const existingMedicine = await prisma.medicine.findUnique({
      where: { id },
    });

    if (!existingMedicine) {
      return NextResponse.json(
        { error: 'Medicine not found' },
        { status: 404 }
      );
    }

    // Check if medicine is used in any sales
    const salesCount = await prisma.saleItem.count({
      where: { medicineId: id },
    });

    if (salesCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete medicine with existing sales records' },
        { status: 400 }
      );
    }

    // Delete related stock movements first
    await prisma.stockMovement.deleteMany({
      where: { medicineId: id },
    });

    // Delete medicine
    await prisma.medicine.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: 'Medicine deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting medicine:', error);
    return NextResponse.json(
      { error: 'Failed to delete medicine' },
      { status: 500 }
    );
  }
}
