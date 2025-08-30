import { PrismaClient, UserRole } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create default admin user
  const hashedPassword = await bcrypt.hash('admin123', 12)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@medicalstore.com' },
    update: {},
    create: {
      email: 'admin@medicalstore.com',
      password: hashedPassword,
      name: 'System Administrator',
      role: UserRole.ADMIN,
    },
  })

  // Create default staff user
  const staffPassword = await bcrypt.hash('staff123', 12)
  
  const staff = await prisma.user.upsert({
    where: { email: 'staff@medicalstore.com' },
    update: {},
    create: {
      email: 'staff@medicalstore.com',
      password: staffPassword,
      name: 'Store Staff',
      role: UserRole.STAFF,
    },
  })

  // Create default categories
  const categories = [
    { name: 'Antibiotics', description: 'Antibiotic medications' },
    { name: 'Pain Relief', description: 'Pain relief and analgesic medications' },
    { name: 'Vitamins', description: 'Vitamin and mineral supplements' },
    { name: 'Cold & Flu', description: 'Cold and flu medications' },
    { name: 'Prescription', description: 'Prescription medications' },
    { name: 'Over-the-Counter', description: 'Over-the-counter medications' },
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    })
  }

  // Create default supplier
  const supplier = await prisma.supplier.upsert({
    where: { email: 'supplier@pharma.com' },
    update: {},
    create: {
      name: 'PharmaCorp Supplies',
      email: 'supplier@pharma.com',
      phone: '+1-234-567-8900',
      address: '123 Pharma Street, Medical City, MC 12345',
      contactPerson: 'John Smith',
      paymentTerms: 'Net 30 days',
    },
  })

  // Create sample customer
  const customer = await prisma.customer.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      name: 'Jane Doe',
      email: 'customer@example.com',
      phone: '+1-234-567-8901',
      address: '456 Customer Lane, City, ST 12345',
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log(`👤 Admin user: admin@medicalstore.com / admin123`)
  console.log(`👨‍💼 Staff user: staff@medicalstore.com / staff123`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
