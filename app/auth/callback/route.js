import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const errorMsg = searchParams.get('error')
  const errorDesc = searchParams.get('error_description')

  // 1. Handle OAuth Provider/Supabase Errors explicitly
  if (errorMsg) {
    console.error(`OAuth callback received error from Supabase/Provider: ${errorMsg}`);
    if (errorDesc) {
      console.error(`Error Description: ${errorDesc}`);
    }
    // Return to login with the specific error so the UI can display it
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorMsg)}&desc=${encodeURIComponent(errorDesc || '')}`)
  }
  
  if (code) {
    try {
      const supabase = await createClient()
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      
      if (error) {
        console.error("OAuth session exchange failed:", error.message, error)
        return NextResponse.redirect(`${origin}/login?error=OAuthExchangeFailed&desc=${encodeURIComponent(error.message)}`)
      }
      
      if (data?.session) {
        // Authenticated client to create the profile since the DB trigger might be failing
        // Using the fresh access token from the exchange
        const supabaseAuth = createSupabaseClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
          {
            global: {
              headers: {
                Authorization: `Bearer ${data.session.access_token}`
              }
            }
          }
        )

        const user = data.session.user;
        const fullName = user.user_metadata?.full_name || user.user_metadata?.name || '';
        const avatarUrl = user.user_metadata?.avatar_url || user.user_metadata?.picture || '';

        // Upsert user profile
        const { error: profileError } = await supabaseAuth
          .from('profiles')
          .upsert({
            id: user.id,
            email: user.email,
            full_name: fullName,
            avatar_url: avatarUrl,
            provider: 'google',
            updated_at: new Date().toISOString()
          }, { onConflict: 'id' });

        if (profileError) {
          console.error("Failed to create user profile during OAuth callback:", profileError);
        } else {
          console.log("OAuth authentication successful and profile created for user:", user.email);
        }

        // Upsert customer record
        const { error: customerError } = await supabaseAuth
          .from('customers')
          .upsert({
            id: user.id,
            email: user.email,
            name: fullName,
            created_at: new Date().toISOString()
          }, { onConflict: 'id' });

        if (customerError) {
          console.error("Failed to create customer record during OAuth callback:", customerError);
        } else {
          console.log("Customer record created/updated for user:", user.email);
        }

        // Redirect to profile with success param
        return NextResponse.redirect(`${origin}/profile?login=success`)
      }
    } catch (err) {
      console.error("Unexpected error during OAuth callback:", err)
      return NextResponse.redirect(`${origin}/login?error=OAuthUnexpectedError`)
    }
  } else {
    console.error("OAuth callback missing 'code' parameter in the URL")
  }

  // Fallback error redirect
  return NextResponse.redirect(`${origin}/login?error=OAuthFailed`)
}
