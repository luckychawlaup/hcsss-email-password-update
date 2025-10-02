import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ougpdhfuwsnvsaolpohc.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im91Z3BkaGZ1d3NudnNhb2xwb2hjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgzODk4NjksImV4cCI6MjA3Mzk2NTg2OX0.C-U9b3_fVhunL9_MGGrHORUp5C1J0emlHTTtBApcUyQ'

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
