import { createClient } from '@/utils/supabase/server';
import InventoryManager from '@/components/admin/InventoryManager';

export default async function InventoryPage() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('stock', { ascending: true });

  return (
    <InventoryManager initialProducts={products || []} />
  );
}
