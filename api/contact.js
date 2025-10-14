// api/contact.js - VERSÃO SIMPLIFICADA PARA VERCEL
const nodemailer = require('nodemailer');

// Configuração do email (use variáveis de ambiente no Vercel)
const transporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD
  }
});

export default async function handler(req, res) {
  // Configurar CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Lidar com preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Apenas POST permitido
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { name, email, phone, message } = req.body;

    // Validação básica
    if (!name || name.trim().length < 3) {
      return res.status(400).json({ 
        success: false, 
        error: 'Nome deve ter pelo menos 3 caracteres' 
      });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email inválido' 
      });
    }

    if (!message || message.trim().length < 10) {
      return res.status(400).json({ 
        success: false, 
        error: 'Mensagem deve ter pelo menos 10 caracteres' 
      });
    }

    // Preparar email
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1a365d; color: white; padding: 20px; text-align: center;">
          <h2 style="margin: 0;">📩 Nova Mensagem - Lacerda Prime</h2>
        </div>
        <div style="background: #f7fafc; padding: 20px;">
          <p><strong>👤 Nome:</strong> ${name}</p>
          <p><strong>📧 Email:</strong> ${email}</p>
          <p><strong>📞 Telefone:</strong> ${phone || 'Não informado'}</p>
          <p><strong>💬 Mensagem:</strong></p>
          <div style="background: white; padding: 15px; border-radius: 5px; margin-top: 10px;">
            ${message.replace(/\n/g, '<br>')}
          </div>
        </div>
        <div style="text-align: center; padding: 15px; color: #718096; font-size: 12px;">
          Enviado em: ${new Date().toLocaleString('pt-BR')}
        </div>
      </div>
    `;

    // Enviar email
    await transporter.sendMail({
      from: `"Site Lacerda Prime" <${process.env.EMAIL_USER}>`,
      to: process.env.CONTACT_EMAIL || process.env.EMAIL_USER,
      replyTo: email,
      subject: `Nova mensagem de ${name}`,
      html: emailHtml,
      text: `Nome: ${name}\nEmail: ${email}\nTelefone: ${phone || 'N/I'}\nMensagem: ${message}`
    });

    // Sucesso
    res.status(200).json({ 
      success: true,
      message: 'Mensagem enviada com sucesso! Entraremos em contato em breve.' 
    });

  } catch (error) {
    console.error('❌ Erro no servidor:', error);
    res.status(500).json({ 
      success: false,
      error: 'Erro interno do servidor. Tente novamente mais tarde.' 
    });
  }
}