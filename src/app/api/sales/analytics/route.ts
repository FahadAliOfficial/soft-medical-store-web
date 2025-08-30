import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/sales/analytics - Get sales analytics
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'today'; // today, week, month, year

    const now = new Date();
    let startDate: Date;
    let endDate = new Date(now);

    // Set date range based on period
    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }

    // Get current period data
    const [currentPeriodSales, currentPeriodStats] = await Promise.all([
      prisma.sale.findMany({
        where: {
          saleDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          saleItems: true,
        },
      }),
      prisma.sale.aggregate({
        where: {
          saleDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        _sum: {
          totalAmount: true,
          discountAmount: true,
          taxAmount: true,
        },
        _count: true,
      }),
    ]);

    // Get previous period for comparison
    const periodDiff = endDate.getTime() - startDate.getTime();
    const prevStartDate = new Date(startDate.getTime() - periodDiff);
    const prevEndDate = new Date(startDate.getTime() - 1);

    const previousPeriodStats = await prisma.sale.aggregate({
      where: {
        saleDate: {
          gte: prevStartDate,
          lte: prevEndDate,
        },
      },
      _sum: {
        totalAmount: true,
      },
      _count: true,
    });

    // Calculate analytics
    const totalRevenue = currentPeriodStats._sum.totalAmount || 0;
    const totalTransactions = currentPeriodStats._count || 0;
    const totalDiscount = currentPeriodStats._sum.discountAmount || 0;
    const totalTax = currentPeriodStats._sum.taxAmount || 0;

    const prevRevenue = previousPeriodStats._sum.totalAmount || 0;
    const prevTransactions = previousPeriodStats._count || 0;

    // Calculate growth percentages
    const revenueGrowth = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0;
    const transactionGrowth = prevTransactions > 0 ? ((totalTransactions - prevTransactions) / prevTransactions) * 100 : 0;

    // Calculate average transaction value
    const averageTransactionValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    // Get top selling medicines
    const topMedicines = await prisma.saleItem.groupBy({
      by: ['medicineId'],
      where: {
        sale: {
          saleDate: {
            gte: startDate,
            lte: endDate,
          },
        },
      },
      _sum: {
        quantity: true,
        totalPrice: true,
      },
      orderBy: {
        _sum: {
          totalPrice: 'desc',
        },
      },
      take: 5,
    });

    // Get medicine details for top medicines
    const topMedicinesWithDetails = await Promise.all(
      topMedicines.map(async (item) => {
        const medicine = await prisma.medicine.findUnique({
          where: { id: item.medicineId },
          select: {
            id: true,
            name: true,
            brand: true,
          },
        });
        return {
          medicine,
          quantitySold: item._sum.quantity || 0,
          revenue: item._sum.totalPrice || 0,
        };
      })
    );

    // Get payment method breakdown
    const paymentMethodStats = await prisma.sale.groupBy({
      by: ['paymentMethod'],
      where: {
        saleDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      _sum: {
        totalAmount: true,
      },
      _count: true,
    });

    // Get daily sales for the period (for charts)
    const dailySales = await prisma.sale.groupBy({
      by: ['saleDate'],
      where: {
        saleDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      _sum: {
        totalAmount: true,
      },
      _count: true,
      orderBy: {
        saleDate: 'asc',
      },
    });

    return NextResponse.json({
      analytics: {
        totalRevenue,
        totalTransactions,
        totalDiscount,
        totalTax,
        averageTransactionValue,
        revenueGrowth,
        transactionGrowth,
        topMedicines: topMedicinesWithDetails,
        paymentMethodStats,
        dailySales: dailySales.map(day => ({
          date: day.saleDate,
          revenue: day._sum.totalAmount || 0,
          transactions: day._count,
        })),
      },
    });
  } catch (error) {
    console.error('Error fetching sales analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
