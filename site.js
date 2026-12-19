/* André Asaoka — versão 2: animações com GSAP + ScrollTrigger + Lenis.
   Se as bibliotecas não carregarem, a página continua legível (sem animação). */
(function () {
    'use strict';

    var doc = document.documentElement;
    var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ======== Recursos simples (não dependem de biblioteca) ======== */
    var ano = document.getElementById('ano');
    if (ano) ano.textContent = new Date().getFullYear();

    // F.A.Q
    document.querySelectorAll('.faq__pergunta').forEach(function (b) {
        b.addEventListener('click', function () {
            var aberto = b.getAttribute('aria-expanded') === 'true';
            b.setAttribute('aria-expanded', aberto ? 'false' : 'true');
        });
    });

    // Menu do celular
    var burger = document.getElementById('burger');
    function fechaMenu() {
        doc.classList.remove('menu-aberto');
        if (burger) burger.setAttribute('aria-expanded', 'false');
    }
    if (burger) {
        burger.addEventListener('click', function () {
            var aberto = doc.classList.toggle('menu-aberto');
            burger.setAttribute('aria-expanded', aberto ? 'true' : 'false');
        });
    }

    // Menu: destaca a seção atual
    var links = document.querySelectorAll('.nav-link');
    if ('IntersectionObserver' in window) {
        var mapa = {};
        links.forEach(function (a) {
            var id = (a.getAttribute('href') || '').replace('#', '');
            if (id && document.getElementById(id)) mapa[id] = a;
        });
        var obs = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                if (mapa[e.target.id]) mapa[e.target.id].classList.toggle('active', e.isIntersecting);
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        Object.keys(mapa).forEach(function (id) { obs.observe(document.getElementById(id)); });
    }

    // Vídeo do banner: pausa quando sai da tela
    var video = document.querySelector('.hero__video');
    if (video) {
        if (reduz) {
            video.removeAttribute('autoplay');
            video.pause();
        } else if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (es) {
                es.forEach(function (e) {
                    if (e.isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
                    else video.pause();
                });
            }, { threshold: 0.05 }).observe(video);
        }
    }

    // Se o GSAP não carregou, mostra tudo sem animar
    if (!window.gsap || !window.ScrollTrigger) {
        doc.classList.remove('js');
        document.querySelectorAll('.faixa__trilho,.avaliacoes__trilho').forEach(function () {});
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    /* ======== Rolagem suave (Lenis) ======== */
    var lenis = null;
    if (!reduz && window.Lenis) {
        lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
        gsap.ticker.lagSmoothing(0);
    }

    // Links de âncora
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (ev) {
            var id = a.getAttribute('href');
            var alvo = id.length > 1 && document.querySelector(id);
            if (!alvo) return;
            ev.preventDefault();
            fechaMenu();
            if (lenis) lenis.scrollTo(alvo, { offset: id === '#inicio' ? 0 : -50 });
            else alvo.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
        });
    });

    /* ======== Cabeçalho + barra de progresso ======== */
    var topo = document.getElementById('topo');
    var barra = document.querySelector('.scroll-progress');
    var ultimo = 0;
    ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: function (self) {
            var y = self.scroll();
            if (barra) barra.style.setProperty('--p', self.progress.toFixed(4));
            topo.classList.toggle('fundo', y > 40);
            if (!doc.classList.contains('menu-aberto')) {
                if (y > ultimo && y > 200) topo.classList.add('oculto');
                else if (y < ultimo - 3 || y <= 200) topo.classList.remove('oculto');
            }
            ultimo = y;
        }
    });

    if (reduz) {
        // Sem animações: só mostra o conteúdo
        doc.classList.remove('js');
        return;
    }

    /* ======== Textos divididos em palavras/letras ======== */
    function divide(el, modo) {
        var texto = el.textContent.trim();
        el.setAttribute('aria-label', texto);
        el.textContent = '';
        var alvos = [];
        texto.split(/\s+/).forEach(function (palavra, i, arr) {
            var w = document.createElement('span');
            w.className = 'sp-w';
            w.setAttribute('aria-hidden', 'true');
            if (modo === 'chars') {
                Array.from(palavra).forEach(function (ch) {
                    var c = document.createElement('span');
                    c.className = 'sp-c';
                    c.textContent = ch;
                    w.appendChild(c);
                    alvos.push(c);
                });
            } else {
                var s = document.createElement('span');
                s.textContent = palavra;
                w.appendChild(s);
                alvos.push(s);
            }
            el.appendChild(w);
            if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
        });
        el.classList.add('pronto');
        return alvos;
    }

    var intro = gsap.timeline({ delay: 0.15 });

    document.querySelectorAll('[data-split]').forEach(function (el) {
        var hero = !!el.closest('.hero');
        var partes = divide(el, el.getAttribute('data-split'));
        gsap.set(partes, { yPercent: 115 });
        if (hero) {
            intro.to(partes, { yPercent: 0, duration: 1.3, ease: 'power4.out', stagger: 0.045 }, 0.2);
        } else {
            gsap.to(partes, {
                yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.07,
                scrollTrigger: { trigger: el, start: 'top 88%', once: true }
            });
        }
    });

    /* ======== Hero ======== */
    intro.fromTo('.hero__video', { scale: 1.2 }, { scale: 1.06, duration: 2.6, ease: 'power3.out' }, 0);
    intro.fromTo('[data-hero]', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.15 }, 0.9);

    gsap.to('.hero__conteudo', {
        yPercent: -18, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: true }
    });
    gsap.to('.hero__video', {
        yPercent: 14, scale: 1.18, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero__rolar', {
        opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: '5% top', end: '25% top', scrub: true }
    });

    /* ======== Revelar ao rolar ======== */
    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
        gsap.fromTo(el, { opacity: 0, y: 40 }, {
            opacity: 1, y: 0, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true }
        });
    });

    /* ======== Faixa que reage à velocidade da rolagem ======== */
    var faixa = document.querySelector('.faixa');
    if (faixa) {
        var seta = gsap.quickTo(faixa, 'skewX', { duration: 0.5, ease: 'power3.out' });
        ScrollTrigger.create({
            trigger: faixa, start: 'top bottom', end: 'bottom top',
            onUpdate: function (self) {
                seta(gsap.utils.clamp(-7, 7, self.getVelocity() / -300));
            },
            onLeave: function () { seta(0); },
            onLeaveBack: function () { seta(0); }
        });
        ScrollTrigger.addEventListener('scrollEnd', function () { seta(0); });
    }

    /* ======== Fotos: máscara + parallax interno ======== */
    gsap.utils.toArray('[data-imagem]').forEach(function (fig) {
        var img = fig.querySelector('img');
        gsap.fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, {
            clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power4.inOut',
            scrollTrigger: { trigger: fig, start: 'top 85%', once: true }
        });
        gsap.fromTo(img, { yPercent: 0, scale: 1.12 }, {
            yPercent: -14, scale: 1, ease: 'none',
            scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true }
        });
    });

    /* ======== Parágrafos que "acendem" palavra por palavra ======== */
    var scrub = document.querySelector('.scrub');
    if (scrub) {
        var palavras = [];
        scrub.querySelectorAll('p').forEach(function (p) {
            var partes = p.textContent.trim().split(/\s+/);
            p.textContent = '';
            partes.forEach(function (t, i) {
                var s = document.createElement('span');
                s.className = 'w';
                s.textContent = t + (i < partes.length - 1 ? ' ' : '');
                p.appendChild(s);
                palavras.push(s);
            });
        });
        gsap.set(palavras, { opacity: 0.16 });
        gsap.to(palavras, {
            opacity: 1, ease: 'none', stagger: 0.12,
            scrollTrigger: { trigger: scrub, start: 'top 78%', end: 'bottom 62%', scrub: true }
        });
    }

    /* ======== Número que sobe ======== */
    document.querySelectorAll('[data-conta]').forEach(function (el) {
        var alvo = parseInt(el.getAttribute('data-conta'), 10);
        var o = { v: 0 };
        el.textContent = '0';
        gsap.to(o, {
            v: alvo, duration: 1.8, ease: 'power2.out',
            onUpdate: function () { el.textContent = Math.round(o.v); },
            scrollTrigger: { trigger: el, start: 'top 90%', once: true }
        });
    });

    /* ======== Linha do tempo ======== */
    var lt = document.querySelector('.linha-tempo');
    if (lt) {
        gsap.fromTo(lt, { borderLeftColor: 'rgba(255,255,255,0.12)' }, { borderLeftColor: '#dcc65a', ease: 'none',
            scrollTrigger: { trigger: lt, start: 'top 80%', end: 'bottom 60%', scrub: true } });
    }

    /* ======== Método: cartões que se empilham ======== */
    var cartoes = gsap.utils.toArray('.cartao');
    cartoes.forEach(function (c, i) {
        c.style.setProperty('--i', i);
        gsap.from(c.querySelectorAll('.cartao__num, .cartao__corpo > *, .cartao__icone'), {
            opacity: 0, y: 40, duration: 0.9, ease: 'power3.out', stagger: 0.08,
            scrollTrigger: { trigger: c, start: 'top 82%', once: true }
        });
    });
    ScrollTrigger.matchMedia({
        '(min-width: 961px)': function () {
            cartoes.forEach(function (c, i) {
                var prox = cartoes[i + 1];
                if (!prox) return;
                gsap.to(c, {
                    scale: 0.93, opacity: 0.45, ease: 'none',
                    scrollTrigger: { trigger: prox, start: 'top 85%', end: 'top 20%', scrub: true }
                });
            });
        }
    });

    /* ======== Serviços ======== */
    gsap.utils.toArray('.servico__num').forEach(function (n) {
        gsap.from(n, { opacity: 0, x: -20, duration: 0.8, ease: 'power3.out',
            scrollTrigger: { trigger: n, start: 'top 90%', once: true } });
    });

    /* ======== Avaliações: faixa contínua ======== */
    var trilho = document.querySelector('.avaliacoes__trilho');
    if (trilho) {
        Array.from(trilho.children).forEach(function (img) {
            var c = img.cloneNode(true);
            c.setAttribute('aria-hidden', 'true');
            c.querySelector('img').alt = '';
            trilho.appendChild(c);
        });
    }

    /* ======== Aliança: fundo com parallax ======== */
    gsap.fromTo('.alianca__fundo', { yPercent: -8 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: '.alianca', start: 'top bottom', end: 'bottom top', scrub: true }
    });

    /* ======== Botões magnéticos + cursor (só com mouse) ======== */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        document.querySelectorAll('[data-magnetic]').forEach(function (el) {
            el.addEventListener('mousemove', function (ev) {
                var r = el.getBoundingClientRect();
                el.style.setProperty('--mx', ((ev.clientX - r.left - r.width / 2) * 0.28).toFixed(1) + 'px');
                el.style.setProperty('--my', ((ev.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + 'px');
            });
            el.addEventListener('mouseleave', function () {
                el.style.setProperty('--mx', '0px');
                el.style.setProperty('--my', '0px');
            });
        });

        var cur = document.querySelector('.cursor');
        if (cur) {
            var qx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
            var qy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
            window.addEventListener('mousemove', function (ev) {
                cur.classList.add('on');
                qx(ev.clientX);
                qy(ev.clientY);
            }, { passive: true });
            document.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
            document.querySelectorAll('a, button, .servico').forEach(function (el) {
                el.addEventListener('mouseenter', function () { cur.classList.add('grande'); });
                el.addEventListener('mouseleave', function () { cur.classList.remove('grande'); });
            });
        }
    }

    /* ======== Recalcula posições quando tudo carregar ======== */
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
