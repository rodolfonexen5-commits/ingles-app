import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://kpfkyihmcgxfszjvhtrr.supabase.co'
const SUPABASE_KEY = 'sb_publishable_6GDniyemjYbD8h9za0c7vQ_8_mvtIen'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
