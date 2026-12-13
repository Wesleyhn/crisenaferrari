import { createBrowserClient } from '@supabase/ssr'

// Cliente do Supabase para o NAVEGADOR (componentes com 'use client').
// Guarda a sessão em cookies, e não no localStorage, para o servidor também conseguir lê-la.
export const createClient = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!)
