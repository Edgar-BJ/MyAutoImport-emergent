// backend/api/contact.ts
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE!);
const resend = new Resend(process.env.RESEND_API_KEY!);
const ADMIN = process.env.ADMIN_EMAIL || 'admin@myautoimport.es';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { name, email, phone = '', message = '', vehicleId = null } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: 'name y email son obligatorios' });

  // 1) Insert lead
  const { error } = await supabase.from('leads').insert([{ name, email, phone, message, vehicle_id: vehicleId }]);
  if (error) return res.status(500).json({ error: 'DB insert failed' });

  // 2) Emails
  try {
    await resend.emails.send({
      from: 'Autoimport <admin@myautoimport.es>',
      to: [ADMIN],
      subject: 'Nuevo lead de la web',
      text: `Nombre: ${name}\nEmail: ${email}\nTel: ${phone}\nVehículo: ${vehicleId}\nMensaje:\n${message}`
    });
    await resend.emails.send({
      from: 'Autoimport <info@myautoimport.es>',
      to: [email],
      subject: 'Hemos recibido tu solicitud',
      text: `Hola ${name}, gracias por contactarnos. Te responderemos en breve.`
    });
  } catch {
    /* si falla el email no rompemos el OK del lead */
  }

  res.status(200).json({ ok: true });
}
