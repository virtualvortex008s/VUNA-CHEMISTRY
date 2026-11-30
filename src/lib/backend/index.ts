import { ChemistryBackend } from './contracts';
import { DemoBackend } from './demo-backend';
import { SupabaseBackend } from './supabase-backend';

let backendInstance: ChemistryBackend | null = null;
let currentMode: 'demo' | 'production' = 'demo';

export function getBackend(): ChemistryBackend {
  if (backendInstance) {
    return backendInstance;
  }

  const configuredMode = process.env.NEXT_PUBLIC_APP_MODE;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (configuredMode === 'production' && supabaseUrl && supabaseKey) {
    currentMode = 'production';
    backendInstance = new SupabaseBackend();
  } else {
    currentMode = 'demo';
    backendInstance = new DemoBackend();
  }

  return backendInstance;
}

export function getAppMode(): 'demo' | 'production' {
  return currentMode;
}
