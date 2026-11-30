import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase = null;
let isConfigured = false;

function initSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key && !url.includes('your-project-id')) {
    try {
      supabase = createClient(url, key, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      });
      isConfigured = true;
    } catch (error) {
      console.warn('[Supabase Config] Failed to initialize Supabase client:', error.message);
    }
  } else {
    console.info('[Supabase Config] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not configured. Set them in Vercel Project Settings or server/.env.');
  }
}

initSupabase();

/**
 * Health check helper to verify Supabase connectivity
 * @returns {Promise<{ connected: boolean, message: string, details?: any }>}
 */
export async function checkDatabaseConnection() {
  if (!isConfigured || !supabase) {
    initSupabase();
  }

  if (!isConfigured || !supabase) {
    return {
      connected: false,
      configured: false,
      message: 'Supabase credentials are not configured (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY required in Vercel Project Settings).',
    };
  }

  try {
    // Attempt a lightweight query to test connectivity
    const { data, error } = await supabase.from('farmers').select('count', { count: 'exact', head: true });
    
    if (error) {
      // PGRST205: table not found in schema cache (tables not created yet)
      // 42P01: undefined_table in PostgreSQL
      if (error.code === 'PGRST205' || error.code === '42P01') {
        return {
          connected: true,
          configured: true,
          message: 'Successfully connected to Supabase PostgreSQL (schema pending table creation).',
          code: error.code,
        };
      }
      return {
        connected: false,
        configured: true,
        message: `Database query failed: ${error.message}`,
        code: error.code,
      };
    }

    return {
      connected: true,
      configured: true,
      message: 'Successfully connected to Supabase PostgreSQL database.',
    };
  } catch (err) {
    return {
      connected: false,
      configured: true,
      message: `Database connection error: ${err.message}`,
    };
  }
}

export { supabase, isConfigured };
