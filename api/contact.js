// /api/contact.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, phone, message } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando.' });
    }

    // Validação/eco - só para testar fluxo end-to-end
    return res.status(200).json({ ok: true });

    /*  --- Envio real (depois) ---
    const nodemailer = (await import('nodemailer')).default;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    const info = await transporter.sendMail({
      from: process.env.FROM_EMAIL,
      to: process.env.TO_EMAIL,
      subject: `Novo contato: ${name}`,
      text: `Nome: ${name}\nEmail: ${email}\nTelefone: ${phone || ''}\n\nMensagem:\n${message}`,
    });

    return res.status(200).json({ ok: true, messageId: info.messageId });
    */
  } catch (err) {
    console.error('[contact] error:', err);
    return res.status(500).json({ error: 'Falha ao enviar.' });
  }
}
