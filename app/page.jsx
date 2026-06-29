import { createClient } from '@/utils/supabase/server';
import Storefront from "../components/Storefront";
import RealtimeListener from "../components/RealtimeListener";

export default async function Home(props) {
  const searchParams = await props.searchParams;
  const categoryParam = searchParams?.category || null;
  
  const supabase = await createClient();
  const { data: categoriesData } = await supabase.from('categories').select('*').order('name', { ascending: true });
  const { data: productsData } = await supabase.from('products').select('*');

  const categories = (categoriesData || []).map(cat => ({
    id: cat.id,
    name: cat.name,
    image: cat.image_url
  }));

  const products = (productsData || []).map(p => ({
    id: p.id,
    name: p.name,
    brandName: p.brand_name,
    unit: p.unit,
    description: p.description,
    price: Number(p.price),
    discountPrice: p.discount_price ? Number(p.discount_price) : null,
    image: p.image_url,
    categoryId: p.category_id,
    stock: p.stock
  }));

  return (
    <>
      <RealtimeListener tables={['products', 'categories']} />
      <Storefront 
        categories={categories} 
        products={products} 
        initialCategoryId={categoryParam}
      />
    </>
  );
}
