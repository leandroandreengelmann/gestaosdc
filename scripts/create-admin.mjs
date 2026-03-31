import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://zhjbyptwrubyqsjsitof.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoamJ5cHR3cnVieXFzanNpdG9mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5ODM1ODAsImV4cCI6MjA5MDU1OTU4MH0.Zmh3cNVB0_lzpwR3ZyiGA0erU15yqgX1L0xEg171A90'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

const { data, error } = await supabase.auth.signUp({
  email: 'nei@gmail.com',
  password: '123456',
})

if (error) {
  console.error('Erro ao criar usuário:', error.message)
  process.exit(1)
}

console.log('Usuário criado:', data.user?.id)
console.log('Agora confirme o email rodando o SQL no Supabase.')
