import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/customers - Get all customers with pagination and search
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';

    const skip = (page - 1) * limit;

    // Build where clause for search
    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Get customers with related data
    const [customers, totalCount] = await Promise.all([
      prisma.customer.findMany({
        where,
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
                      category: {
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
            take: 10, // Last 10 purchases
          },
          prescriptions: {
            select: {
              id: true,
              prescriptionNumber: true,
              doctorName: true,
              issueDate: true,
            },
            orderBy: { issueDate: 'desc' },
            take: 3, // Last 3 prescriptions
          },
          _count: {
            select: {
              sales: true,
              prescriptions: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.customer.count({ where }),
    ]);

    return NextResponse.json({
      customers,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

// POST /api/customers - Create a new customer
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, address, dateOfBirth } = body;

    // Validate required fields
    if (!name || !phone) {
      return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 });
    }

    // Check if email already exists (if provided)
    if (email) {
      const existingCustomer = await prisma.customer.findUnique({
        where: { email },
      });
      if (existingCustomer) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
      }
    }

    // Create customer
    const customer = await prisma.customer.create({
      data: {
        name,
        email: email || null,
        phone,
        address: address || null,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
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

    return NextResponse.json({ customer }, { status: 201 });
  } catch (error) {
    console.error('Error creating customer:', error);
    return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
  }
}
