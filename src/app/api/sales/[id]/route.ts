import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/sales/[id] - Get a specific sale
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            address: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        saleItems: {
          include: {
            medicine: {
              select: {
                id: true,
                name: true,
                brand: true,
                batchNumber: true,
                unitType: true,
                expiryDate: true,
              },
            },
          },
        },
      },
    });

    if (!sale) {
      return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    }

    return NextResponse.json({ sale });
  } catch (error) {
    console.error('Error fetching sale:', error);
    return NextResponse.json({ error: 'Failed to fetch sale' }, { status: 500 });
  }
}

// PUT /api/sales/[id] - Update a sale (limited fields)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { notes, paymentStatus } = body;

    const sale = await prisma.sale.update({
      where: { id },
      data: {
        notes,
        paymentStatus,
        updatedAt: new Date(),
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
        saleItems: {
          include: {
            medicine: {
              select: {
                id: true,
                name: true,
                brand: true,
                unitType: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ sale });
  } catch (error) {
    console.error('Error updating sale:', error);
    return NextResponse.json({ error: 'Failed to update sale' }, { status: 500 });
  }
}

// DELETE /api/sales/[id] - Cancel a sale (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get sale with items to restore stock
    const sale = await prisma.sale.findUnique({
      where: { id },
      include: { saleItems: true },
    });

    if (!sale) {
      return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    }

    // Start transaction to cancel sale and restore stock
    await prisma.$transaction(async (tx) => {
      // Restore stock for each item
      for (const item of sale.saleItems) {
        await tx.medicine.update({
          where: { id: item.medicineId },
          data: {
            quantity: {
              increment: item.quantity,
            },
          },
        });

        // Create stock movement record
        await tx.stockMovement.create({
          data: {
            medicineId: item.medicineId,
            type: 'RETURN',
            quantity: item.quantity, // Positive for incoming stock
            reason: `Sale ${sale.saleNumber} cancelled`,
            reference: sale.id,
          },
        });
      }

      // Delete sale items first (due to foreign key constraint)
      await tx.saleItem.deleteMany({
        where: { saleId: id },
      });

      // Delete the sale
      await tx.sale.delete({
        where: { id },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error cancelling sale:', error);
    return NextResponse.json({ error: 'Failed to cancel sale' }, { status: 500 });
  }
}
