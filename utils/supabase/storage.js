import { createClient } from './client';
import { v4 as uuidv4 } from 'uuid';

/**
 * Uploads a file to the Supabase storage bucket
 * @param {File} file - The file object from the input element
 * @param {string} folder - The folder to organize uploads (e.g., 'products', 'categories')
 * @returns {Promise<{url: string | null, error: string | null}>}
 */
export async function uploadImage(file, folder = 'misc') {
  if (!file) return { url: null, error: 'No file provided' };

  try {
    const supabase = createClient();
    
    // Create a unique filename to prevent collisions
    const fileExt = file.name.split('.').pop();
    const fileName = `${folder}/${uuidv4()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('public_assets')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Storage upload error:', error);
      return { url: null, error: error.message };
    }

    // Get the public URL for the uploaded file
    const { data: publicUrlData } = supabase.storage
      .from('public_assets')
      .getPublicUrl(fileName);

    return { url: publicUrlData.publicUrl, error: null };
  } catch (err) {
    console.error('Unexpected upload error:', err);
    return { url: null, error: err.message || 'An unexpected error occurred' };
  }
}
