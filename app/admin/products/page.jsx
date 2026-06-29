import { createClient } from '@/utils/supabase/server';
import ProductManager from '@/components/admin/ProductManager';

export default async function ProductsPage() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from('products')
    .select('*, categories (name), subcategories (name)');
    
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true });

  const { data: subcategories } = await supabase
    .from('subcategories')
    .select('*')
    .order('name', { ascending: true });

  return <ProductManager initialProducts={products || []} categories={categories || []} subcategories={subcategories || []} />;
}
