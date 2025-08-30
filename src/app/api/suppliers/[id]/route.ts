import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/suppliers/[id] - Get a specific supplier
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        medicines: {
          select: {
            id: true,
            name: true,
            brand: true,
            quantity: true,
            sellingPrice: true,
            costPrice: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        purchases: {
          select: {
            id: true,
            purchaseNumber: true,
            totalAmount: true,
            purchaseDate: true,
            status: true,
            paymentStatus: true,
          },
          orderBy: { purchaseDate: 'desc' },
        },
        _count: {
          select: {
            medicines: true,
            purchases: true,
          },
        },
      },
    });

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 });
    }

    return NextResponse.json({ supplier });
  } catch (error) {
    console.error('Error fetching supplier:', error);
    return NextResponse.json({ error: 'Failed to fetch supplier' }, { status: 500 });
  }
}

// PUT /api/suppliers/[id] - Update a supplier
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, email, phone, address, contactPerson, paymentTerms, active } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Supplier name is required' }, { status: 400 });
    }

    // Check if email already exists (if provided and different from current)
    if (email) {
      const existingSupplier = await prisma.supplier.findUnique({
        where: { email },
      });
      if (existingSupplier && existingSupplier.id !== id) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
      }
    }

    const supplier = await prisma.supplier.update({
      where: { id },
      data: {
        name,
        email: email || null,
        phone: phone || null,
        address: address || null,
        contactPerson: contactPerson || null,
        paymentTerms: paymentTerms || null,
        active: active !== undefined ? active : true,
        updatedAt: new Date(),
      },
      include: {
        _count: {
          select: {
            medicines: true,
            purchases: true,
          },
        },
      },
    });

    return NextResponse.json({ supplier });
  } catch (error) {
    console.error('Error updating supplier:', error);
    return NextResponse.json({ error: 'Failed to update supplier' }, { status: 500 });
  }
}

// DELETE /api/suppliers/[id] - Delete/deactivate a supplier
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if supplier has any medicines or purchases
    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            medicines: true,
            purchases: true,
          },
        },
      },
    });

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 });
    }

    if (supplier._count.medicines > 0 || supplier._count.purchases > 0) {
      // Instead of deleting, deactivate the supplier
      await prisma.supplier.update({
        where: { id },
        data: {
          active: false,
          updatedAt: new Date(),
        },
      });
      return NextResponse.json({ 
        success: true, 
        message: 'Supplier deactivated due to existing medicines/purchases' 
      });
    } else {
      // Safe to delete if no related records
      await prisma.supplier.delete({
        where: { id },
      });
      return NextResponse.json({ success: true, message: 'Supplier deleted' });
    }
  } catch (error) {
    console.error('Error deleting supplier:', error);
    return NextResponse.json({ error: 'Failed to delete supplier' }, { status: 500 });
  }
}
