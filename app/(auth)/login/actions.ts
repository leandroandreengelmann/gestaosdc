'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error || !data.user) {
    return { error: 'Usuário ou senha incorretos.' }
  }

  // Verifica se o admin está ativo usando o ID retornado pelo login
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('ativo')
    .eq('id', data.user.id)
    .single()

  if (profileError || !profile) {
    await supabase.auth.signOut()
    return { error: 'Perfil não encontrado. Contate um administrador.' }
  }

  if (!profile.ativo) {
    await supabase.auth.signOut()
    return { error: 'Usuário desativado. Contate um administrador.' }
  }

  redirect('/dashboard')
}
