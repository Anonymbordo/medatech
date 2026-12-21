const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method not allowed' });
  }

  const { name, email, projectType, message, website } = req.body || {};

  // Bot tuzağı: görünmeyen alan doluysa sessizce kabul et, işleme.
  if (website) return res.status(201).json({ ok: true });

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'name, email and message are required' });
  }

  const lead = {
    name: String(name).trim().slice(0, 200),
    email: String(email).trim().slice(0, 200),
    projectType: String(projectType || 'Other').trim().slice(0, 100),
    message: String(message).trim().slice(0, 5000),
    receivedAt: new Date().toISOString()
  };

  console.info('[contact]', lead);

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO || 'murathandede@medatechai.com';
  const from = process.env.CONTACT_FROM || 'MedaTech Form <onboarding@resend.dev>';

  if (key) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) ? lead.email : undefined,
          subject: `Yeni proje talebi: ${lead.name} (${lead.projectType})`,
          text: `Ad: ${lead.name}\nE-posta: ${lead.email}\nProje türü: ${lead.projectType}\nZaman: ${lead.receivedAt}\n\n${lead.message}`,
          html: `<p><b>Ad:</b> ${esc(lead.name)}<br><b>E-posta:</b> ${esc(lead.email)}<br><b>Proje türü:</b> ${esc(lead.projectType)}<br><b>Zaman:</b> ${esc(lead.receivedAt)}</p><p style="white-space:pre-wrap">${esc(lead.message)}</p>`
        })
      });
      if (!r.ok) console.error('[contact] resend failed', r.status, await r.text());
    } catch (e) {
      console.error('[contact] resend error', e && e.message);
    }
  }

  return res.status(201).json({ ok: true });
}
