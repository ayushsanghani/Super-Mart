"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

export default function RealtimeListener({ tables = [] }) {
  const router = useRouter();
  const supabase = createClient();

  const tableKeys = tables.join(',');

  useEffect(() => {
    if (!tables || tables.length === 0) return;

    const channels = tables.map((table) => {
      return supabase
        .channel(`realtime-server-${table}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: table }, () => {
          // Tell Next.js to re-fetch Server Components seamlessly
          router.refresh();
        })
        .subscribe();
    });

    return () => {
      channels.forEach(channel => {
        supabase.removeChannel(channel);
      });
    };
  }, [supabase, router, tableKeys]);

  return null; // This is a logic-only component
}
