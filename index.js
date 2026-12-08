// === SELETORES ===
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-menu a');
const header = document.querySelector('.header');
const scrollTopBtn = document.querySelector('.scroll-top');
const scrollIndicator = document.querySelector('.scroll-indicator');
const hero = document.querySelector('.hero');
const heroBackground = document.querySelector('.hero-background');
const contactForm = document.getElementById('contact-form');
const sections = document.querySelectorAll('section[id]');

// Preferência do sistema do visitante por menos movimento (lida na hora, pode mudar)
const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
const comportamentoRolagem = () => (reduzirMovimento.matches ? 'auto' : 'smooth');

// === MENU MOBILE ===
function closeMenu() {
    navMenu.classList.remove('active');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
}

menuToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('active');
    menuToggle.classList.toggle('active');
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu de navegação');
});

navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
});

document.addEventListener('click', (e) => {
    if (!menuToggle.contains(e.target) && !navMenu.contains(e.target)) {
        closeMenu();
    }
});

// Esc fecha o menu e devolve o foco ao botão
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        closeMenu();
        menuToggle.focus();
    }
});

// === SCROLL UNIFICADO ===
function onScroll() {
    const scrollY = window.scrollY;

    // Header compacto depois de 100px (estilo da classe no index.css)
    header.classList.toggle('scrolled', scrollY > 100);

    // Link ativo no menu conforme seção visível
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        if (scrollY >= sectionTop && scrollY < sectionTop + section.offsetHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });

    // Botão voltar ao topo
    scrollTopBtn.classList.toggle('visible', scrollY > 300);

    // Indicador de scroll da hero
    if (scrollIndicator) {
        scrollIndicator.style.opacity = scrollY > 100 ? '0' : '1';
        scrollIndicator.style.pointerEvents = scrollY > 100 ? 'none' : 'auto';
    }

    // Parallax na hero (desligado para quem pede menos movimento)
    if (heroBackground && hero && scrollY < hero.offsetHeight) {
        heroBackground.style.transform = reduzirMovimento.matches ? '' : `translateY(${scrollY * 0.4}px)`;
    }
}

window.addEventListener('scroll', onScroll, { passive: true });

// === SMOOTH SCROLL COM OFFSET DO HEADER ===
// Altura do header já compacto, que é como ele fica ao chegar em qualquer seção abaixo da hero
function alturaHeaderCompacto() {
    if (header.classList.contains('scrolled')) return header.offsetHeight;
    header.classList.add('scrolled');
    const altura = header.offsetHeight;
    header.classList.remove('scrolled');
    return altura;
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetSelector = this.getAttribute('href');
        if (targetSelector === '#') return;
        const target = document.querySelector(targetSelector);
        if (!target) return;
        e.preventDefault();
        window.scrollTo({
            top: Math.max(0, target.offsetTop - alturaHeaderCompacto()),
            behavior: comportamentoRolagem()
        });
        // Leva o foco junto (skip link e navegação por teclado continuam do ponto certo)
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    });
});

// === BOTÃO VOLTAR AO TOPO ===
scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: comportamentoRolagem() });
});

// === ANIMAÇÃO DE ENTRADA DE SEÇÕES ===
// Sem animação para quem pede menos movimento: os blocos já aparecem visíveis
if (!reduzirMovimento.matches) {
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.servico-card, .prova-card, .sobre-content, .contato-content').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        sectionObserver.observe(el);
    });
}

// === FAQ ACCORDION ===
document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        document.querySelectorAll('.faq-item').forEach(other => {
            other.classList.remove('active');
            other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        });
        if (!isActive) {
            item.classList.add('active');
            question.setAttribute('aria-expanded', 'true');
        }
    });
});

// === FORMULÁRIO: ENVIO VIA WHATSAPP ===
const btnSubmit = contactForm.querySelector('.btn-submit');

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nome = contactForm.nome.value.trim();
    const email = contactForm.email.value.trim(); // opcional
    const mensagem = contactForm.mensagem.value.trim();

    // O telefone não é pedido: a mensagem chega pelo WhatsApp com o número de quem enviou
    const linhaEmail = email ? `\n\n📧 E-mail: ${email}` : '';
    const texto = `Olá Dr. Esli! Meu nome é *${nome}*.\n\n📋 Meu caso:\n${mensagem}${linhaEmail}`;
    // api.whatsapp.com direto: o redirecionamento do wa.me troca os emojis por "�"
    const urlWhatsApp = `https://api.whatsapp.com/send?phone=5527999248019&text=${encodeURIComponent(texto)}`;

    // Sem 'noopener' para saber se a aba abriu; o opener é cortado logo em seguida
    const janela = window.open(urlWhatsApp, '_blank');
    if (!janela) {
        // Aba bloqueada (ex.: navegador interno do Instagram): abre o WhatsApp nesta mesma aba
        window.location.href = urlWhatsApp;
        return;
    }
    janela.opener = null;

    // Só limpa o formulário depois que o WhatsApp abriu
    contactForm.reset();

    const textoOriginal = btnSubmit.textContent;
    btnSubmit.textContent = 'Enviado! Abrindo WhatsApp...';
    btnSubmit.disabled = true;
    setTimeout(() => {
        btnSubmit.textContent = textoOriginal;
        btnSubmit.disabled = false;
    }, 3000);
});

// === PARTÍCULAS DA HERO ===
function createParticles() {
    const container = document.getElementById('particles');
    if (!container || reduzirMovimento.matches) return;
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.left = Math.random() * 100 + '%';
        const size = Math.random() * 4 + 2;
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.animationDelay = Math.random() * 8 + 's';
        p.style.animationDuration = (Math.random() * 4 + 6) + 's';
        container.appendChild(p);
    }
}

document.addEventListener('DOMContentLoaded', createParticles);
