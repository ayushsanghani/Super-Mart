const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 1. Create Default Settings
  const settings = await prisma.settings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      minOrder: 99.0,
      deliveryCharge: 30.0,
      freeDeliveryThreshold: 499.0,
      whatsappNumber: '9265838104',
      bannerImage: '/images/hero-banner.jpg',
    },
  });
  console.log('Settings seeded:', settings);

  // 2. Create Categories
  const categories = [
    { name: 'Dairy', image: '/images/dairy.jpg' },
    { name: 'Snacks', image: '/images/snacks.jpg' },
    { name: 'Tea & Coffee', image: '/images/tea.jpg' },
    { name: 'Beverages', image: '/images/beverages.jpg' },
    { name: 'Household', image: '/images/household.jpg' },
    { name: 'Grocery Essentials', image: '/images/grocery.jpg' },
  ];

  const categoryMap = {};
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
    categoryMap[created.name] = created.id;
    console.log('Category seeded:', created.name);
  }

  // 3. Create sample Products
  const products = [
    {
      name: 'Amul Milk 500ml',
      price: 33.0,
      discountPrice: 33.0,
      image: '/images/products/amul-milk.jpg',
      stockStatus: 'In Stock',
      categoryId: categoryMap['Dairy'],
    },
    {
      name: 'Lays Magic Masala 50g',
      price: 20.0,
      discountPrice: 20.0,
      image: '/images/products/lays.jpg',
      stockStatus: 'In Stock',
      categoryId: categoryMap['Snacks'],
    },
    {
      name: 'Tata Tea Gold 250g',
      price: 150.0,
      discountPrice: 140.0,
      image: '/images/products/tata-tea.jpg',
      stockStatus: 'In Stock',
      categoryId: categoryMap['Tea & Coffee'],
    },
    {
      name: 'Coca Cola 1.25L',
      price: 65.0,
      discountPrice: 60.0,
      image: '/images/products/coca-cola.jpg',
      stockStatus: 'In Stock',
      categoryId: categoryMap['Beverages'],
    },
    {
      name: 'Aashirvaad Atta 5kg',
      price: 250.0,
      discountPrice: 235.0,
      image: '/images/products/atta.jpg',
      stockStatus: 'In Stock',
      categoryId: categoryMap['Grocery Essentials'],
    },
  ];

  for (const prod of products) {
    const created = await prisma.product.create({
      data: prod,
    });
    console.log('Product seeded:', created.name);
  }

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
