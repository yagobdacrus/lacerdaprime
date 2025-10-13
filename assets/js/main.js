document.addEventListener('DOMContentLoaded', function() {
  // ==========================================
  // Clique global: fecha accordion ao clicar fora
  // (sem interferir no WhatsApp — isso fica no initWhatsappMenus)
  // ==========================================
  document.addEventListener('click', function(e) {
    const insideCard = e.target.closest('.accordion-card');
    const insideHeader = e.target.closest('.accordion-header');
    const footerLink = e.target.closest('.footer-links a[data-card]');
    
    if (!insideCard && !insideHeader && !footerLink) {
      document.querySelectorAll('.accordion-card')
        .forEach(card => card.classList.remove('active'));
    }
  });

  // ==========================================
  // Accordion dos serviços
  // ==========================================
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const clickedCard = header.parentElement;
      document.querySelectorAll('.accordion-card').forEach(card => {
        if (card !== clickedCard) card.classList.remove('active');
      });
      clickedCard.classList.toggle('active');
    });
  });

  // ==========================================
  // Links de serviços no rodapé
  // ==========================================
  document.querySelectorAll('.footer-links a[data-card]').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const cardId = this.getAttribute('data-card');
      const card = document.getElementById(cardId);
      
      if (!card) return;
      
      document.querySelectorAll('.accordion-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      
      setTimeout(() => {
        const headerOffset = 100;
        const elementPosition = card.getBoundingClientRect().top + window.pageYOffset;
        window.scrollTo({ 
          top: elementPosition - headerOffset, 
          behavior: 'smooth' 
        });
      }, 450);
    });
  });

  // ==========================================
  // Menus de WhatsApp (multi)
  // ==========================================
  (function initWhatsappMenus() {
    function closeAll(except) {
      document.querySelectorAll('.whatsapp-dropdown').forEach(d => {
        if (d !== except) d.style.display = 'none';
      });
    }

    document.querySelectorAll('.whatsapp-menu').forEach(menu => {
      const trigger = menu.querySelector('.whatsapp-trigger');
      const dropdown = menu.querySelector('.whatsapp-dropdown');
      
      if (!trigger || !dropdown) return;

      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const willOpen = dropdown.style.display !== 'block';
        closeAll(dropdown);
        dropdown.style.display = willOpen ? 'block' : 'none';
      });
    });

    // Fecha todos ao clicar fora de qualquer menu
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.whatsapp-menu')) closeAll();
    });

    // (Opcional) Fechar com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll();
    });
  })();

  // ==========================================
  // Animação nos cartões de atendentes do WhatsApp
  // ==========================================
  document.querySelectorAll('.attendant-card').forEach(card => {
    card.addEventListener('click', function(e) {
      if (e.ctrlKey || e.metaKey) return;
      this.style.transform = 'scale(0.95)';
      setTimeout(() => { 
        this.style.transform = ''; 
      }, 200);
    });
  });

  // ==============================
  // MENU MOBILE (hambúrguer) - CORRIGIDO
  // ==============================
  (function(){
    const btn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('.nav-main');
    
    if(!btn || !nav) return;

    let backdrop;

    const open = () => {
      nav.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      backdrop = document.createElement('div');
      backdrop.className = 'nav-backdrop';
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', close);
      document.body.style.overflow = 'hidden';
    };

    const close = () => {
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      backdrop?.remove();
      document.body.style.overflow = '';
    };

    // Evento do botão hamburger
    btn.addEventListener('click', () => {
      nav.classList.contains('open') ? close() : open();
    });

    // ✅ FECHAR MENU AO CLICAR NOS LINKS - CORREÇÃO
    document.querySelectorAll('.nav-main a').forEach(link => {
      link.addEventListener('click', function(e) {
        // Se for link âncora (começa com #), fecha o menu mas não previne comportamento padrão
        if (this.getAttribute('href').startsWith('#')) {
          close();
          // O scroll suave já é nativo do browser para links âncora
        } else {
          // Para links normais, comportamento padrão
          close();
        }
      });
    });

    // Fecha com ESC
    document.addEventListener('keydown', (e) => {
      if(e.key === 'Escape' && nav.classList.contains('open')) {
        close();
      }
    });

    // Fechar menu ao redimensionar para desktop
    window.addEventListener('resize', function() {
      if (window.innerWidth > 768 && nav.classList.contains('open')) {
        close();
      }
    });
  })();

  // ==========================================
  // Smooth Scroll para links âncora
  // ==========================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      // Se já estamos lidando com o clique no menu mobile, não faz nada
      if (this.closest('.nav-main.open')) return;
      
      const href = this.getAttribute('href');
      
      if (href === '#') return;
      
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ==========================================
  // Atualização ativa do menu de navegação
  // ==========================================
  function updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-main a[href^="#"]');
    
    let current = '';
    const scrollPos = window.scrollY + 100;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  // Debounce para melhor performance
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Atualizar navegação ativa no scroll
  window.addEventListener('scroll', debounce(updateActiveNav, 10));
});