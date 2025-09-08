// backend/api/vehicles.ts
import { createClient } from '@supabase/supabase-js';
const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE!);

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const { status = 'available', q } = req.query;

  let query = supabase.from('vehicles').select('id,make,model,year,price,fuel,mileage,images,status').order('created_at', { ascending: false });
  if (status) query = query.eq('status', String(status));
  if (q) query = query.ilike('model', `%${q}%`);

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: 'DB select failed' });
  res.status(200).json(data);
}
