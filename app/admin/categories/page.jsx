import { createClient } from '@/utils/supabase/server';
import CategoryManager from '@/components/admin/CategoryManager';

export default async function CategoriesPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('created_at', { ascending: true });

  return <CategoryManager initialCategories={categories || []} />;
}
