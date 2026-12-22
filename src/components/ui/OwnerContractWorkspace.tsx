import {getSupabaseClient} from '@/src/utils/supabaseComments';
import OnboardingContractStudio from './OnboardingContractStudio';
export default function OwnerContractWorkspace(){const client=getSupabaseClient();return client?<OnboardingContractStudio client={client} expectedRole="owner"/>:<p role="alert">Layanan kesepakatan privat tidak tersedia.</p>}
