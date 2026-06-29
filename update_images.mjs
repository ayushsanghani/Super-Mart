import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function run() {
  const images = {
    cat_dairy: '/images/premium/cat_dairy_1782482090000.png',
    cat_staples: '/images/premium/cat_staples_1782482102654.png',
    cat_snacks: '/images/premium/cat_snacks_1782482151739.png',
    cat_personal: '/images/premium/cat_personal_1782482163156.png',
    prod_milk: '/images/premium/prod_milk_1782482116470.png',
    prod_rice: '/images/premium/prod_rice_1782482132991.png',
    prod_chips: '/images/premium/prod_chips_1782482174457.png',
    prod_soap: '/images/premium/prod_soap_1782482185762.png'
  };

  // Update Categories
  const categoryMap = {
    'Dairy & Breakfast': images.cat_dairy,
    'Atta, Rice & Dal': images.cat_staples,
    'Snacks & Biscuits': images.cat_snacks,
    'Cold Drinks & Juices': images.cat_snacks,
    'Oil, Ghee & Masala': images.cat_staples,
    'Personal Care': images.cat_personal,
    'Household Essentials': images.cat_personal
  };

  const { data: cats } = await supabase.from('categories').select('id, name');
  for (const cat of cats) {
    const url = categoryMap[cat.name] || images.cat_dairy;
    await supabase.from('categories').update({ image_url: url }).eq('id', cat.id);
  }
  console.log('Categories updated!');

  // Update Products
  const productMappingRules = [
    { match: /(milk|dahi|yogurt|butter|cheese|mango)/i, img: images.prod_milk },
    { match: /(bread|atta|rice|oil)/i, img: images.prod_rice },
    { match: /(bhujia|mixture|lay|bingo|coca|cola|thums|drink)/i, img: images.prod_chips },
    { match: /(soap|wash|detergent|ariel)/i, img: images.prod_soap }
  ];

  const { data: prods } = await supabase.from('products').select('id, name');
  for (const prod of prods) {
    let url = images.prod_milk; // default
    for (const rule of productMappingRules) {
      if (rule.match.test(prod.name)) {
        url = rule.img;
        break;
      }
    }
    await supabase.from('products').update({ image_url: url }).eq('id', prod.id);
  }
  console.log('Products updated!');
}

run().catch(console.error);
