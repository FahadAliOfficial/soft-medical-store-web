# Medical Store Management System

A comprehensive Medical Store Management System built with Next.js 14, TypeScript, Prisma, and SQLite. This system provides complete functionality for managing inventory, sales, customers, suppliers, prescriptions, and generating reports.

## 🚀 Features

### 1. **Inventory Management**
- ✅ Add, update, and delete medicines
- ✅ Track stock levels with low-stock alerts
- ✅ Categorize drugs by type, brand, or use
- ✅ Expiry date tracking and notifications
- ✅ Barcode support for quick identification

### 2. **Sales and Billing**
- ✅ Generate invoices for customers
- ✅ Apply discounts and taxes
- ✅ Track daily, weekly, or monthly sales
- ✅ Multiple payment methods (Cash, Card, UPI, Bank Transfer)
- ✅ Integration ready for barcode scanners

### 3. **Customer Management**
- ✅ Add customer details (name, contact, prescription info)
- ✅ Maintain purchase history
- ✅ Customer notification system for prescription refills
- ✅ Search and filter customers

### 4. **Supplier Management**
- ✅ Add and manage supplier details
- ✅ Track purchase orders and payments
- ✅ Reorder medicines from suppliers
- ✅ Payment terms management

### 5. **Prescription Management**
- ✅ Upload and store customer prescriptions
- ✅ Verify and validate prescriptions before sales
- ✅ Digital prescription storage
- ✅ Prescription history tracking

### 6. **Reports and Analytics**
- ✅ Sales reports (daily, weekly, monthly)
- ✅ Inventory reports (expiry alerts, out-of-stock items)
- ✅ Customer buying trend analysis
- ✅ Financial reports and dashboards

### 7. **Role-Based Access Control**
- ✅ Admin access for full system control
- ✅ Staff access with limited permissions
- ✅ Secure authentication system
- ✅ Activity logging and audit trails

### 8. **User Authentication**
- ✅ Secure login system
- ✅ Password management
- ✅ Session management
- ✅ User role management

## 🛠 Technology Stack

- **Frontend**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite (local) / PostgreSQL (production ready)
- **ORM**: Prisma with full type safety
- **Authentication**: NextAuth.js
- **UI Components**: Lucide React icons
- **Charts**: Recharts for analytics
- **Forms**: React Hook Form with Zod validation

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn

### 1. Install dependencies
```bash
npm install
```

### 2. Set up the database
```bash
# Generate Prisma client
npm run db:generate

# Create database and tables
npm run db:push

# Seed initial data
npm run db:seed
```

### 3. Start the development server
```bash
npm run dev
```

Visit `http://localhost:3000` to access the application.

## 👥 Default Users

After seeding, you can login with:

**Admin User:**
- Email: `admin@medicalstore.com`
- Password: `admin123`

**Staff User:**
- Email: `staff@medicalstore.com`
- Password: `staff123`

## 🚀 Production Deployment

### Database Migration to PostgreSQL

1. **Update environment variables:**
```env
# Change from SQLite to PostgreSQL
DATABASE_URL="postgresql://username:password@localhost:5432/medical_store_db"
```

2. **Update Prisma schema:**
```prisma
datasource db {
  provider = "postgresql" // Change from "sqlite"
  url      = env("DATABASE_URL")
}
```

3. **Run migrations:**
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

## 🛠 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:seed` - Seed database with initial data
- `npm run db:studio` - Open Prisma Studio (database GUI)
- `npm run db:migrate` - Run database migrations
- `npm run db:reset` - Reset database and reseed

---

**Built with ❤️ for efficient medical store management**
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
