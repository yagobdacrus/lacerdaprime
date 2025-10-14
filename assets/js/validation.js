// validation.js - VERSÃO FINAL (compatível com backend da Vercel)
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const fields = {
    name: form.querySelector('#name'),
    email: form.querySelector('#email'),
    phone: form.querySelector('#phone'),
    message: form.querySelector('#message'),
  };
  const submitBtn = form.querySelector('.submit-btn');

  // Helpers -------------------------------------------------
  const createErrorEl = (input) => {
    let el = input.parentElement.querySelector('.error-message');
    if (!el) {
      el = document.createElement('small');
      el.className = 'error-message';
      input.parentElement.appendChild(el);
    }
    return el;
  };

  const showError = (input, msg) => {
    const err = createErrorEl(input);
    err.textContent = msg;
    input.classList.add('error');
    input.classList.remove('valid');
    input.setAttribute('aria-invalid', 'true');
  };

  const clearError = (input) => {
    const err = input.parentElement.querySelector('.error-message');
    if (err) err.textContent = '';
    input.classList.remove('error');
    input.classList.remove('valid');
    input.removeAttribute('aria-invalid');
  };

  const markValid = (input) => {
    clearError(input);
    input.classList.add('valid');
  };

  const onlyLetters = (s) =>
    (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z\s']/g, '');

  // Regras --------------------------------------------------
  const validateName = () => {
    const v = fields.name.value.trim();
    if (v.length < 3) return showError(fields.name, 'Informe seu nome completo.'), false;

    const words = onlyLetters(v).trim().split(/\s+/).filter(w => w.length >= 2);
    if (words.length < 2) return showError(fields.name, 'Digite nome e sobrenome.'), false;

    markValid(fields.name);
    return true;
  };

  const validateEmail = () => {
    const v = fields.email.value.trim();
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
    if (!re.test(v)) return showError(fields.email, 'E-mail inválido.'), false;
    markValid(fields.email);
    return true;
  };

  const validatePhone = () => {
    const v = fields.phone.value.trim();
    if (!v) return showError(fields.phone, 'Informe seu telefone com DDD.'), false;

    const digits = v.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 11)
      return showError(fields.phone, 'Telefone deve ter DDD + número.'), false;

    markValid(fields.phone);
    return true;
  };

  const validateMessage = () => {
    const v = fields.message.value.trim();
    if (v.length < 12) return showError(fields.message, 'Nos conte um pouco mais (mín. 12 caracteres).'), false;
    markValid(fields.message);
    return true;
  };

  const validators = {
    name: validateName,
    email: validateEmail,
    phone: validatePhone,
    message: validateMessage,
  };

  // Eventos
  Object.values(fields).forEach((input) => {
    input.addEventListener('blur', () => validators[input.name]?.());
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validators[input.name]?.();
    });
  });

  // Toast ---------------------------------------------------
  const showToast = (msg, type = 'info', ms = 3500) => {
    const t = document.createElement('div');
    t.className = `form-toast form-toast-${type}`;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => {
      t.style.animation = 'slideOut .25s ease forwards';
      setTimeout(() => t.remove(), 250);
    }, ms);
  };

  // Submissão ----------------------------------------------
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const allEmpty = Object.values(fields).every(field => !field.value.trim());
    if (allEmpty) {
      showToast('Preencha pelo menos um campo para enviar a mensagem.', 'error');
      return;
    }

    const ok = validateName() && validateEmail() && validatePhone() && validateMessage();
    if (!ok) {
      showToast('Confira os campos destacados em vermelho.', 'error');
      return;
    }

    // "Loading" no botão
    const original = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>&nbsp;Enviando...';

    try {
      const response = await fetch('/api/contact.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: fields.name.value.trim(),
          email: fields.email.value.trim(),
          phone: fields.phone.value.trim(),
          message: fields.message.value.trim(),
        }),
      });

      let result = {};
      try { result = await response.json(); } catch (_) {}

      if (!response.ok || result.error) {
        const errorMsg = result.error || 'Erro ao enviar mensagem.';
        showToast(errorMsg, 'error');
      } else {
        showToast(result.message || 'Mensagem enviada com sucesso! Entraremos em contato em breve.', 'success');
        form.reset();
        Object.values(fields).forEach(clearError);
      }
    } catch (err) {
      console.error('Erro:', err);
      showToast('Falha de conexão. Verifique sua internet e tente novamente.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = original;
    }
  });
})();
