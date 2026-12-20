export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method not allowed' });
  }

  const { name, email, projectType, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'name, email and message are required' });
  }

  console.info('[contact]', {
    name: String(name).trim(),
    email: String(email).trim(),
    projectType: String(projectType || 'Other').trim(),
    message: String(message).trim(),
    receivedAt: new Date().toISOString()
  });

  return res.status(201).json({ ok: true });
}
