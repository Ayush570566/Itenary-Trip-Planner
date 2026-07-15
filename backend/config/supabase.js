const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

// Base client (anon key) — used for auth validation
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Creates a per-request client that carries the user's JWT — RLS enforced
const getUserClient = (token) =>
  createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

module.exports = { supabase, getUserClient };
