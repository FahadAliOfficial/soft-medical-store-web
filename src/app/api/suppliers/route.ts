import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/suppliers - Get all suppliers with pagination and search
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const includeInactive = searchParams.get('includeInactive') === 'true';

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    if (!includeInactive) {
      where.active = true;
    }
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { contactPerson: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Get suppliers with related data
    const [suppliers, totalCount] = await Promise.all([
      prisma.supplier.findMany({
        where,
        include: {
          medicines: {
            select: {
              id: true,
              name: true,
              quantity: true,
              sellingPrice: true,
            },
            take: 5, // Latest medicines
            orderBy: { createdAt: 'desc' },
          },
          purchases: {
            select: {
              id: true,
              purchaseNumber: true,
              totalAmount: true,
              purchaseDate: true,
              status: true,
            },
            take: 5, // Latest purchases
            orderBy: { purchaseDate: 'desc' },
          },
          _count: {
            select: {
              medicines: true,
              purchases: true,
            },
          },
        },
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      prisma.supplier.count({ where }),
    ]);

    return NextResponse.json({
      suppliers,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    return NextResponse.json({ error: 'Failed to fetch suppliers' }, { status: 500 });
  }
}

// POST /api/suppliers - Create a new supplier
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, address, contactPerson, paymentTerms } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Supplier name is required' }, { status: 400 });
    }

    // Check if email already exists (if provided)
    if (email) {
      const existingSupplier = await prisma.supplier.findUnique({
        where: { email },
      });
      if (existingSupplier) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
      }
    }

    // Create supplier
    const supplier = await prisma.supplier.create({
      data: {
        name,
        email: email || null,
        phone: phone || null,
        address: address || null,
        contactPerson: contactPerson || null,
        paymentTerms: paymentTerms || null,
        active: true,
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

    return NextResponse.json({ supplier }, { status: 201 });
  } catch (error) {
    console.error('Error creating supplier:', error);
    return NextResponse.json({ error: 'Failed to create supplier' }, { status: 500 });
  }
}
