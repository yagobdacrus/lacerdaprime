const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const app = express();

// ==================== MIDDLEWARES DE SEGURANÇA ====================
app.use(helmet());
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://127.0.0.1:5500',
    'https://lacerda-prime.vercel.app',  
    'https://lacerdaprime.vercel.app'   
  ],
  credentials: false
}));

// Rate Limiting - máximo 5 requests por 15 minutos
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Muitas tentativas. Tente novamente em 15 minutos.' }
});
app.use('/api/contact', limiter);

app.use(express.json({ limit: '10kb' }));

// ==================== VALIDAÇÕES ====================
const contactValidation = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Nome deve ter entre 3 e 100 caracteres')
    .matches(/^[a-zA-ZÀ-ÿ\s']+$/)
    .withMessage('Nome deve conter apenas letras'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email inválido'),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9\s\(\)\-]+$/)
    .withMessage('Telefone inválido'),
  
  body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Mensagem deve ter entre 10 e 2000 caracteres')
    .escape()
];

// ==================== CONFIGURAÇÃO EMAIL ====================
// 🔽 CORREÇÃO AQUI: createTransport (sem "er")
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD
  },
  tls: {
    rejectUnauthorized: true
  }
});

// ==================== ROTA PRINCIPAL ====================
app.post('/api/contact', contactValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { name, email, phone, message } = req.body;

    console.log(`📧 Tentativa de envio de: ${email.substring(0, 3)}...`);

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1E3D6B; color: white; padding: 25px; text-align: center;">
          <h1 style="margin: 0;">📩 Nova Mensagem - Lacerda Prime</h1>
        </div>
        <div style="background: #f8f9fa; padding: 25px;">
          <div style="margin-bottom: 15px;">
            <strong style="color: #1E3D6B;">👤 Nome:</strong> ${name}
          </div>
          <div style="margin-bottom: 15px;">
            <strong style="color: #1E3D6B;">📧 Email:</strong> ${email}
          </div>
          <div style="margin-bottom: 15px;">
            <strong style="color: #1E3D6B;">📞 Telefone:</strong> ${phone || 'Não informado'}
          </div>
          <div style="margin-bottom: 15px;">
            <strong style="color: #1E3D6B;">💬 Mensagem:</strong><br>
            <div style="background: white; padding: 15px; margin-top: 10px; border-radius: 5px;">
              ${message}
            </div>
          </div>
        </div>
        <div style="text-align: center; padding: 15px; font-size: 12px; color: #666;">
          <em>Enviado em: ${new Date().toLocaleString('pt-BR')}</em>
        </div>
      </div>
    `;

    const mailOptions = {
      from: {
        name: 'Site Lacerda Prime',
        address: process.env.EMAIL_USER
      },
      to: process.env.CONTACT_EMAIL,
      replyTo: email,
      subject: `Nova mensagem de contato - ${name}`,
      html: emailHtml,
      text: `Nome: ${name}\nEmail: ${email}\nTelefone: ${phone || 'N/I'}\nMensagem: ${message}`
    };

    await transporter.sendMail(mailOptions);

    console.log(`✅ Email enviado com sucesso para: ${process.env.CONTACT_EMAIL}`);

    res.status(200).json({ 
      success: true,
      message: 'Mensagem enviada com sucesso!' 
    });

  } catch (error) {
    console.error('❌ Erro no servidor:', error);
    res.status(500).json({ 
      success: false,
      error: 'Erro interno do servidor. Tente novamente mais tarde.' 
    });
  }
});

// ==================== ROTA DE HEALTH CHECK ====================
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Lacerda Prime Backend'
  });
});

// ==================== INICIALIZAÇÃO ====================
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🛡️  Servidor seguro rodando na porta ${PORT}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
});