import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://kpfkyihmcgxfszjvhtrr.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtwZmt5aWhtY2d4ZnN6anZodHJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1NzU1MTIsImV4cCI6MjA5NTE1MTUxMn0.MhKWoRbV-S7I2V4kivB8ZzEzUQZyJ3Hn9LodvAqRkyk'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
