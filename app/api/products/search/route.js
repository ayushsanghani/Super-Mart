import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query || query.trim() === '') {
    return NextResponse.json({ success: true, products: [] });
  }

  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      { cookies: { getAll() { return [] }, setAll() {} } }
    );

    const { data: productsData, error } = await supabase
      .from('products')
      .select('*, categories (name)')
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .limit(50);

    if (error) throw error;

    // Format to match frontend expectations
    const products = (productsData || []).map(p => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: Number(p.price),
      discountPrice: p.discount_price ? Number(p.discount_price) : null,
      image: p.image_url,
      categoryId: p.category_id,
      category: p.categories ? { name: p.categories.name } : null,
      stock: p.stock
    }));

    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ success: false, error: 'Failed to search products' }, { status: 500 });
  }
}
