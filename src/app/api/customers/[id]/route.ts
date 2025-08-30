import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/customers/[id] - Get a specific customer
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        sales: {
          select: {
            id: true,
            saleNumber: true,
            totalAmount: true,
            subtotal: true,
            discountAmount: true,
            taxAmount: true,
            paymentMethod: true,
            saleDate: true,
            saleItems: {
              select: {
                id: true,
                quantity: true,
                unitPrice: true,
                discountAmount: true,
                totalPrice: true,
                medicine: {
                  select: {
                    id: true,
                    name: true,
                    brand: true,
                    batchNumber: true,
                    unitType: true,
                    dosage: true,
                    strength: true,
                    expiryDate: true,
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
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: { saleDate: 'desc' },
        },
        prescriptions: {
          select: {
            id: true,
            prescriptionNumber: true,
            doctorName: true,
            issueDate: true,
            validUntil: true,
            verified: true,
            fileName: true,
          },
          orderBy: { issueDate: 'desc' },
        },
        _count: {
          select: {
            sales: true,
            prescriptions: true,
          },
        },
      },
    });

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json({ customer });
  } catch (error) {
    console.error('Error fetching customer:', error);
    return NextResponse.json({ error: 'Failed to fetch customer' }, { status: 500 });
  }
}

// PUT /api/customers/[id] - Update a customer
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, email, phone, address, dateOfBirth } = body;

    // Validate required fields
    if (!name || !phone) {
      return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 });
    }

    // Check if email already exists (if provided and different from current)
    if (email) {
      const existingCustomer = await prisma.customer.findUnique({
        where: { email },
      });
      if (existingCustomer && existingCustomer.id !== id) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
      }
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        name,
        email: email || null,
        phone,
        address: address || null,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        updatedAt: new Date(),
      },
      include: {
        _count: {
          select: {
            sales: true,
            prescriptions: true,
          },
        },
      },
    });

    return NextResponse.json({ customer });
  } catch (error) {
    console.error('Error updating customer:', error);
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}

// DELETE /api/customers/[id] - Delete a customer
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if customer has any sales or prescriptions
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            sales: true,
            prescriptions: true,
          },
        },
      },
    });

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    if (customer._count.sales > 0 || customer._count.prescriptions > 0) {
      return NextResponse.json(
        { error: 'Cannot delete customer with existing sales or prescriptions' },
        { status: 400 }
      );
    }

    await prisma.customer.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting customer:', error);
    return NextResponse.json({ error: 'Failed to delete customer' }, { status: 500 });
  }
}
