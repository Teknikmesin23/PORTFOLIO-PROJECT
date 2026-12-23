import {getSupabaseClient} from '@/src/utils/supabaseComments';
import ModeratorContractStudio from './ModeratorContractStudio';
export default function OwnerContractWorkspace(){const client=getSupabaseClient();return client?<ModeratorContractStudio client={client} expectedRole="owner"/>:<p role="alert">Layanan kesepakatan privat tidak tersedia.</p>}
