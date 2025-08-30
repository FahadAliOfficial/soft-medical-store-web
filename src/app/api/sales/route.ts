import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/sales - Get all sales with pagination and filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const paymentMethod = searchParams.get('paymentMethod');

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    
    if (search) {
      where.OR = [
        { saleNumber: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
        { customer: { phone: { contains: search, mode: 'insensitive' } } },
      ];
    }

    if (startDate && endDate) {
      where.saleDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (paymentMethod && paymentMethod !== 'all') {
      where.paymentMethod = paymentMethod.toUpperCase();
    }

    // Get sales with related data
    const [sales, totalCount] = await Promise.all([
      prisma.sale.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              phone: true,
              email: true,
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
                },
              },
            },
          },
        },
        orderBy: { saleDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.sale.count({ where }),
    ]);

    return NextResponse.json({
      sales,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching sales:', error);
    return NextResponse.json({ error: 'Failed to fetch sales' }, { status: 500 });
  }
}

// POST /api/sales - Create a new sale
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      customerInfo,
      items,
      subtotal,
      discountPercent = 0,
      discountAmount = 0,
      taxPercent = 18,
      taxAmount,
      totalAmount,
      paymentMethod = 'CASH',
      notes,
      userId, // Should be passed from the authenticated user
    } = body;

    // Validate required fields
    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Sale items are required' }, { status: 400 });
    }

    let finalUserId = userId;
    if (!finalUserId) {
      // For now, use the first available user if no userId provided
      const defaultUser = await prisma.user.findFirst();
      if (!defaultUser) {
        return NextResponse.json({ error: 'No users found in system' }, { status: 400 });
      }
      finalUserId = defaultUser.id;
    }

    // Generate sale number
    const saleCount = await prisma.sale.count();
    const saleNumber = `INV${String(saleCount + 1).padStart(6, '0')}`;

    // Start transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create or find customer
      let customer = null;
      if (customerInfo.name && customerInfo.phone) {
        // Try to find existing customer by phone
        customer = await tx.customer.findFirst({
          where: { phone: customerInfo.phone },
        });

        if (!customer) {
          // Create new customer
          customer = await tx.customer.create({
            data: {
              name: customerInfo.name,
              phone: customerInfo.phone,
              email: customerInfo.email || null,
            },
          });
        } else {
          // Update existing customer
          customer = await tx.customer.update({
            where: { id: customer.id },
            data: {
              name: customerInfo.name,
              email: customerInfo.email || null,
            },
          });
        }
      }

      // Create sale
      const sale = await tx.sale.create({
        data: {
          saleNumber,
          customerId: customer?.id,
          userId: finalUserId,
          subtotal,
          discountPercent,
          discountAmount,
          taxPercent,
          taxAmount,
          totalAmount,
          paymentMethod: paymentMethod.toUpperCase(),
          paymentStatus: 'PAID',
          notes,
        },
      });

      // Create sale items and update stock
      for (const item of items) {
        // Create sale item
        await tx.saleItem.create({
          data: {
            saleId: sale.id,
            medicineId: item.medicineId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discountAmount: item.discountAmount || 0,
            totalPrice: item.totalPrice,
          },
        });

        // Update medicine stock
        await tx.medicine.update({
          where: { id: item.medicineId },
          data: {
            quantity: {
              decrement: item.quantity,
            },
          },
        });

        // Create stock movement record
        await tx.stockMovement.create({
          data: {
            medicineId: item.medicineId,
            type: 'SALE',
            quantity: -item.quantity, // Negative for outgoing stock
            reason: `Sale ${saleNumber}`,
            reference: sale.id,
          },
        });
      }

      return sale;
    });

    return NextResponse.json({ success: true, sale: result }, { status: 201 });
  } catch (error) {
    console.error('Error creating sale:', error);
    return NextResponse.json({ error: 'Failed to create sale' }, { status: 500 });
  }
}
