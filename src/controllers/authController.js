import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const login = async (req, res) => {
    try {
        const email = req.body?.email ?? req.query?.email;
        const password = req.body?.password ?? req.query?.password;

        if (!email || !password)
            return res.status(400).json({ error: 'Email and password are required' });

        const { data: user, error } = await supabase.from('users').select('*').eq('email', email).single();

        if (error || !user)
            return res.status(401).json({ error: 'Invalid email or password' });

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid)
            return res.status(401).json({ error: 'Invalid email or password' });

        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });

        return res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
            }
        });
    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

export { login };