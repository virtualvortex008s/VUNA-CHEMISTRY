import { ChemistryBackend } from './contracts';
import { SupabaseBackend } from './supabase-backend';

let backendInstance: ChemistryBackend | null = null;

export class BackendConfigurationError extends Error {
  constructor() {
    super(
      'VunaChemistry is not connected yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to enable accounts, matching, and messaging.'
    );
    this.name = 'BackendConfigurationError';
  }
}

export function isBackendConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}

export function getBackend(): ChemistryBackend {
  if (backendInstance) {
    return backendInstance;
  }

  if (!isBackendConfigured()) {
    throw new BackendConfigurationError();
  }

  backendInstance = new SupabaseBackend();
  return backendInstance;
}
