'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function toggleAdminAtivoAction(adminId: string, ativoAtual: boolean) {
  const supabase = await createClient()
  await supabase.from('profiles').update({ ativo: !ativoAtual }).eq('id', adminId)
  revalidatePath('/admins')
  return { success: true }
}

export async function criarAdminAction(formData: FormData) {
  const nome = (formData.get('nome') as string).trim()
  const email = (formData.get('email') as string).trim()
  const password = formData.get('password') as string

  if (password.length < 6) return { error: 'A senha deve ter no mínimo 6 caracteres.' }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceRoleKey) return { error: 'Configuração do servidor incompleta. Contate o suporte.' }

  const { createClient: createAdminClient } = await import('@supabase/supabase-js')
  const adminClient = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (error) {
    if (error.message.includes('already')) return { error: 'Este email já está cadastrado.' }
    return { error: error.message }
  }

  await adminClient.from('profiles').insert({
    id: data.user.id,
    nome,
    ativo: true,
  })

  revalidatePath('/admins')
  redirect('/admins')
}
