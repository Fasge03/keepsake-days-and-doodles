import { supabase } from '@/integrations/supabase/client';
export { supabase };
export async function readSharedState(_key: string): Promise<unknown | null> {
  // The supplied archive has no sign-in or invitations. Never expose its private shared data.
  return null;
}
export async function writeSharedState(_key: string, _value: unknown): Promise<void> {
  // Browser caching remains usable while the existing invited-only access is supplied.
}
