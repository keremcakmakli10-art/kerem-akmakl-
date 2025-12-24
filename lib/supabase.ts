
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rbicmuxgmptczztsunnh.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJiaWNtdXhnbXB0Y3p6dHN1bm5oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1Mzg4MjUsImV4cCI6MjA4MjExNDgyNX0.HH2B9VfUeO6jAXuxcb_r0JpHQwYYlowDHwKQE240IYM';

export const supabase = createClient(supabaseUrl, supabaseKey);
