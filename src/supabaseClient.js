// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://trrmwfeqnbgnbnxbhuuf.supabase.co' 

const supabaseAnonKey = 'sb_publishable_4sjGa3hSD0xAjJmfO9cHFw_Yjr4oWn3'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)