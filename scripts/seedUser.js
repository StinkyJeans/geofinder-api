import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';

const serviceKey = process.env.SUPABASE_SERVICE_KEY;
if (!process.env.SUPABASE_URL || !serviceKey) {
    console.error('Add SUPABASE_SERVICE_KEY to .env (Supabase → Project Settings → API → service_role secret). Anon key cannot insert when RLS is on.');
    process.exit(1);
}
const supabase = createClient(process.env.SUPABASE_URL, serviceKey);

const SEED_EMAIL = 'admin@test.com';
const SEED_PASSWORD = 'password123';

async function seed() {
    const hashedPassword = await bcrypt.hash(SEED_PASSWORD, 10);
    const { error } = await supabase
        .from('users')
        .upsert(
            [{ email: SEED_EMAIL, password: hashedPassword }],
            { onConflict: 'email' }
        );

    if (error) {
        if (error.message.includes('row-level security')) {
            console.error('Seed failed: RLS blocked insert. Add SUPABASE_SERVICE_KEY to .env (Supabase → Project Settings → API → service_role secret) and run seed again.');
        } else {
            console.error('Seed failed:', error.message);
        }
        process.exit(1);
    }
    console.log('Seeded user:', SEED_EMAIL, '| password:', SEED_PASSWORD);
}

seed();
