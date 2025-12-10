import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://tmymzqjiilrmrzfrsfqq.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_YPvmtShDPmK4jivULrZlZg_SwGcde5H";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
