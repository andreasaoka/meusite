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

    // Faixa CIÊNCIA ✦ EQUIDADE…: repete o grupo até cobrir a tela, em duas metades iguais.
    // A animação anda exatamente uma metade, então a volta não tem emenda nem espaço vazio.
    var fita = document.querySelector('.faixa__trilho');
    if (fita) {
        var grupo = fita.querySelector('.faixa__grupo');
        var montaFita = function () {
            var w = grupo.getBoundingClientRect().width;
            if (!w) return;
            var porMetade = Math.ceil(window.innerWidth / w) + 1;
            while (fita.children.length < porMetade * 2) fita.appendChild(grupo.cloneNode(true));
            if (fita.children.length % 2) fita.appendChild(grupo.cloneNode(true));
            fita.style.setProperty('--faixa-t', (fita.children.length / 2 * w / 55).toFixed(1) + 's'); // ~55 px/s
        };
        montaFita();
        window.addEventListener('resize', montaFita);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(montaFita);
    }

    // Avaliações: andam sozinhas, param com o mouse em cima e podem ser arrastadas sem fim
    (function () {
        var caixa = document.getElementById('avaliacoes');
        if (!caixa) return;
        var trilho = caixa.querySelector('.avaliacoes__trilho');
        var originais = Array.from(trilho.children);
        var setas = document.querySelectorAll('[data-aval]');
        function passo() { return originais[1].offsetLeft - originais[0].offsetLeft; }

        if (reduz) {
            setas.forEach(function (b) {
                b.addEventListener('click', function () { caixa.scrollLeft += passo() * +b.getAttribute('data-aval'); });
            });
            return;
        }

        function copia() {
            originais.forEach(function (li) {
                var c = li.cloneNode(true);
                c.setAttribute('aria-hidden', 'true');
                trilho.appendChild(c);
            });
        }
        caixa.classList.add('solta');
        copia();

        var BASE = -38; // px por segundo
        var x = 0, vel = BASE, resto = 0, volta = 1;
        var naTela = false, sobre = false, foco = false, puxando = false, arrastou = false;
        var px = 0, pt = 0, x0 = 0, antes = 0;

        function mede() {
            volta = trilho.children[originais.length].offsetLeft - originais[0].offsetLeft;
            while (trilho.offsetWidth < volta + caixa.clientWidth + passo()) copia();
        }
        mede();
        window.addEventListener('resize', mede);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(mede);

        function quadro(t) {
            if (!naTela) { antes = 0; return; }
            var dt = antes ? Math.min((t - antes) / 1000, 0.05) : 0;
            antes = t;
            if (!puxando) {
                // depois de soltar, o impulso vai sumindo até a velocidade normal (ou zero, se pausado)
                var alvo = sobre || foco ? 0 : BASE;
                vel += (alvo - vel) * Math.min(1, dt * 3.2);
                x += vel * dt;
                if (resto) {
                    var d = resto * Math.min(1, dt * 7);
                    if (Math.abs(resto) < 0.5) d = resto;
                    x += d;
                    resto -= d;
                }
            }
            x = x % volta;
            if (x > 0) x -= volta;
            trilho.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
            requestAnimationFrame(quadro);
        }
        function liga(v) {
            if (v === naTela) return;
            naTela = v;
            if (v) requestAnimationFrame(quadro);
        }
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (es) { liga(es[es.length - 1].isIntersecting); }, { rootMargin: '100px' }).observe(caixa);
        } else liga(true);

        caixa.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') sobre = true; });
        caixa.addEventListener('pointerleave', function () { sobre = false; });
        caixa.addEventListener('focus', function () { foco = caixa.matches(':focus-visible'); });
        caixa.addEventListener('blur', function () { foco = false; });

        caixa.addEventListener('pointerdown', function (e) {
            if (e.button) return;
            puxando = true;
            arrastou = false;
            resto = 0;
            vel = 0;
            px = x0 = e.clientX;
            pt = e.timeStamp;
        });
        caixa.addEventListener('pointermove', function (e) {
            if (!puxando) return;
            if (!arrastou) {
                if (Math.abs(e.clientX - x0) < 5) return;
                arrastou = true;
                caixa.setPointerCapture(e.pointerId);
                caixa.classList.add('arrastando');
            }
            var dx = e.clientX - px, dt = Math.max(e.timeStamp - pt, 1) / 1000;
            x += dx;
            vel = vel * 0.6 + (dx / dt) * 0.4;
            px = e.clientX;
            pt = e.timeStamp;
        });
        function solta(e) {
            if (!puxando) return;
            puxando = false;
            if (e.timeStamp - pt > 90) vel = 0; // parou antes de soltar
            vel = Math.max(-2600, Math.min(2600, vel));
            caixa.classList.remove('arrastando');
        }
        window.addEventListener('pointerup', solta);
        window.addEventListener('pointercancel', solta);

        function anda(n) { vel = 0; resto -= n * passo(); }
        setas.forEach(function (b) {
            b.addEventListener('click', function () { anda(+b.getAttribute('data-aval')); });
        });
        caixa.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight') { anda(1); e.preventDefault(); }
            if (e.key === 'ArrowLeft') { anda(-1); e.preventDefault(); }
        });
    })();

    // Átomo do cartão Ciência: cada órbita é um círculo visto em 3D. Ao inclinar, o anel abre e
    // fecha (rx); o conjunto gira devagar e o elétron é calculado sobre o próprio anel, então
    // nunca sai dele. Só anda enquanto está na tela; com "menos movimento" fica parado.
    var atomo = document.querySelector('.atomo');
    if (atomo && !reduz && 'IntersectionObserver' in window) {
        var RY = 523.5, GRAU = Math.PI / 180;
        // ângulo do anel, posição inicial do elétron, segundos por volta, ritmo da inclinação
        var orbitas = [[0, 158, 6, 0.62], [60, -38.6, 7.5, 0.47], [-60, -30, 9, 0.54]].map(function (o, i) {
            var g = atomo.querySelectorAll('.orbita')[i];
            return { g: g, anel: g.querySelector('ellipse'), eletron: g.querySelector('circle'), ang: o[0], ini: o[1] * GRAU, volta: o[2], ritmo: o[3] };
        });
        var tAtomo = 0, antesAtomo = 0, pedido = 0;
        var giraAtomo = function (agora) {
            tAtomo += antesAtomo ? Math.min((agora - antesAtomo) / 1000, 0.05) : 0;
            antesAtomo = agora;
            orbitas.forEach(function (o, i) {
                var rx = 205 + 75 * Math.sin(tAtomo * o.ritmo - 0.2);                        // anel abre e fecha
                var ang = o.ang + tAtomo * 9 + 9 * Math.sin(tAtomo * (0.4 + i * 0.07));      // conjunto gira (40 s por volta)
                var th = o.ini + tAtomo * Math.PI * 2 / o.volta;
                var fundo = Math.sqrt(1 - (rx / RY) * (rx / RY)) * Math.sin(th);             // perto (+) ou longe (-)
                o.g.setAttribute('transform', 'rotate(' + ang.toFixed(2) + ' 540 540)');
                o.anel.setAttribute('rx', rx.toFixed(1));
                o.eletron.setAttribute('cx', (540 + rx * Math.sin(th)).toFixed(1));
                o.eletron.setAttribute('cy', (540 - RY * Math.cos(th)).toFixed(1));
                o.eletron.setAttribute('r', (54 + 9 * fundo).toFixed(1));
            });
            pedido = requestAnimationFrame(giraAtomo);
        };
        new IntersectionObserver(function (es) {
            cancelAnimationFrame(pedido);
            antesAtomo = 0;
            if (es[es.length - 1].isIntersecting) pedido = requestAnimationFrame(giraAtomo);
        }).observe(atomo);
    }

    // Se o GSAP não carregou, mostra tudo sem animar
    if (!window.gsap || !window.ScrollTrigger) {
        doc.classList.remove('js');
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
        gsap.fromTo(img, { scale: 1.12 }, {
            scale: 1, ease: 'none', // zoom preso no topo (transform-origin no CSS): a cabeça nunca sai do quadro
            scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true }
        });
    });

    /* ======== Retrato: a foto entra inteira, a moldura desce e o André sai dela ======== */
    var retrato = document.querySelector('[data-retrato]');
    if (retrato) {
        var rFundo = retrato.querySelector('.retrato__fundo');
        var rAndre = retrato.querySelector('.retrato__andre');
        var rLuz = retrato.querySelector('.retrato__luz');
        var rMoldura = retrato.querySelector('.retrato__moldura');
        gsap.set(rAndre, { autoAlpha: 0 });
        var rCena = gsap.timeline({ paused: true })
            .fromTo(rFundo, { clipPath: 'inset(100% 0% 0% 0% round 8px)' },
                { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 1.3, ease: 'power4.inOut' })
            .to(rAndre, { autoAlpha: 1, duration: 0.25, ease: 'none' })
            .to(rFundo, { clipPath: 'inset(18.6% 0% 0% 0% round 8px)', duration: 1.2, ease: 'power3.inOut' })
            .fromTo(rLuz, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, '<0.2')
            .fromTo(rMoldura, { clipPath: 'inset(0% 0% 100% 100%)' },
                { clipPath: 'inset(-4% -4% -4% -4%)', duration: 1.2, ease: 'power3.inOut' }, '<0.1');
        // descendo, a foto aparece; subindo, ela se recolhe (mais rápido, para sumir ainda à vista)
        var rEntra = function () { rCena.timeScale(1).play(); };
        var rSai = function () { rCena.timeScale(2.4).reverse(); };
        ['top 72%', 'top 45%'].forEach(function (ponto) {
            ScrollTrigger.create({ trigger: '.sobre__grade', start: ponto, end: 'max', onEnter: rEntra, onLeaveBack: rSai });
        });
        // reflexo na linha dourada: anda com a rolagem, devagar com o tempo e com o movimento do celular.
        // Mesmo jeito do site da Dra. Isabelly: só escuta o sensor, nunca abre aviso de permissão.
        var rBrilho = retrato.querySelector('.retrato__brilho');
        var bInclina = 0, bAtual = null, bVisivel = false;
        ScrollTrigger.create({
            trigger: retrato, start: 'top bottom', end: 'bottom top',
            onToggle: function (s) { bVisivel = s.isActive; }
        });
        window.addEventListener('deviceorientation', function (ev) {
            if (ev.gamma === null || ev.beta === null) return;
            bInclina = (ev.gamma + ev.beta * 0.6) * 4; // para os lados e para frente; 45 graus = meia volta
        }, { passive: true });
        gsap.ticker.add(function (tempo) {
            if (!bVisivel) return;
            var alvo = tempo * 20 + window.scrollY * 0.22 + bInclina; // uma volta sozinha a cada 18 s
            // salto grande (sensor virando de 90 para -90, ou menu levando longe): vai direto, sem rodopiar
            bAtual = bAtual === null || Math.abs(alvo - bAtual) > 300 ? alvo : bAtual + (alvo - bAtual) * 0.08;
            rBrilho.style.setProperty('--brilho', (bAtual % 360).toFixed(1) + 'deg');
        });
        // profundidade: na rolagem ele se aproxima um pouco e o consultório fica parado
        gsap.fromTo(rAndre, { scale: 1 }, {
            scale: 1.045, ease: 'none',
            scrollTrigger: { trigger: '.sobre__grade', start: 'top 30%', end: 'bottom top', scrub: true }
        });
    }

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
        // fromTo + clearProps: o destino é explícito e nada fica preso fora do lugar
        gsap.fromTo(c.querySelectorAll('.cartao__num, .cartao__corpo > *, .cartao__icone'), { opacity: 0, y: 40 }, {
            opacity: function (n, el) { return el.classList.contains('cartao__icone') ? 0.9 : 1; },
            y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, clearProps: 'all',
            onComplete: function () { c.classList.add('chegou'); },
            scrollTrigger: { trigger: c, start: 'top 82%', once: true }
        });
    });
    // Sem mouse, a inclinação do símbolo acontece na rolagem: entra ao chegar ao meio da tela, volta ao sair
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) {
        cartoes.forEach(function (c) {
            ScrollTrigger.create({
                trigger: c.querySelector('.cartao__icone'), start: 'center 62%', end: 'center 22%',
                toggleClass: { targets: c, className: 'inclina' }
            });
        });
    }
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

    /* ======== Aliança: fundo com parallax ======== */
    gsap.fromTo('.alianca__fundo', { yPercent: -8 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: '.alianca', start: 'top bottom', end: 'bottom top', scrub: true }
    });

    /* ======== Contato: "digitando…" e a frase chega letra por letra ======== */
    var conversa = document.querySelector('[data-conversa]');
    if (conversa) {
        var letras = divide(conversa, 'chars');
        var pontos = document.querySelectorAll('.contato__digitando i');
        var interroga = letras[letras.length - 1];
        interroga.classList.add('interroga');

        var fala = gsap.timeline({
            // recomeça sempre que a pessoa sobe e volta
            scrollTrigger: { trigger: '.contato__fala', start: 'top 80%', toggleActions: 'play none none reset' }
        });
        fala.fromTo(pontos, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(3)', stagger: 0.1 }, 0)
            .to(pontos, { y: -16, duration: 0.24, ease: 'sine.inOut', stagger: { each: 0.12, repeat: 3, yoyo: true } }, 0.4)
            .to(pontos, { opacity: 0, scale: 0.2, duration: 0.25, ease: 'power2.in' }, 1.55)
            .fromTo(letras,
                { opacity: 0, y: 70, scale: 0.3, rotation: function (i) { return i % 2 ? 18 : -18; } },
                { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 0.9, ease: 'back.out(2.2)', stagger: 0.045 }, 1.65)
            .to(interroga, { rotation: 16, duration: 0.16, ease: 'sine.inOut', repeat: 5, yoyo: true }, '>-0.1');
    }

    /* ======== Contato: ondas irregulares ao fundo (a forma principal da marca) ======== */
    var tela = document.querySelector('.contato__ondas');
    var ctx = tela && tela.getContext && tela.getContext('2d');
    if (ctx && 'IntersectionObserver' in window) {
        // [cor rgb, opacidade, altura da crista (0 a 1), amplitude, comprimento, velocidade, fase]
        var ondas = [
            ['57,53,54', 0.55, 0.50, 0.075, 1.15, 0.22, 0.0],
            ['23,94,121', 0.42, 0.60, 0.085, 0.90, -0.28, 1.7],
            ['17,129,170', 0.34, 0.70, 0.070, 1.35, 0.34, 3.1],
            ['220,198,90', 0.16, 0.79, 0.060, 1.05, -0.40, 4.4],
            ['10,10,10', 0.80, 0.88, 0.050, 1.50, 0.46, 5.6]
        ];
        var L = 0, A = 0, tOnda = 0, tAntes = 0, agita = 0, visivel = false;
        var ajusta = function () {
            var r = Math.min(window.devicePixelRatio || 1, 1.5);
            L = tela.clientWidth;
            A = tela.clientHeight;
            tela.width = Math.round(L * r);
            tela.height = Math.round(A * r);
            ctx.setTransform(r, 0, 0, r, 0, 0);
        };
        var desenha = function (agora) {
            if (!visivel) { tAntes = 0; return; }
            var dt = tAntes ? Math.min((agora - tAntes) / 1000, 0.05) : 0;
            tAntes = agora;
            // quanto mais rápido a pessoa rola, mais o "mar" se agita
            var v = lenis ? Math.min(Math.abs(lenis.velocity || 0) / 40, 1) : 0;
            agita += (v - agita) * Math.min(1, dt * 4);
            tOnda += dt * (1 + agita * 2.2);
            ctx.clearRect(0, 0, L, A);
            var base = Math.max(L, 700);
            ondas.forEach(function (o, n) {
                var amp = A * o[3] * (1 + agita * 0.7), k = Math.PI * 2 * o[4] / base, f = o[6], s = tOnda * o[5];
                var y0 = A * o[2];
                ctx.beginPath();
                for (var px = -10; px <= L + 20; px += 10) {
                    var y = y0 + amp * (Math.sin(px * k + s + f) * 0.6 + Math.sin(px * k * 2.3 - s * 1.4 + f * 2) * 0.28 + Math.sin(px * k * 0.47 + s * 0.7 + f * 3) * 0.5);
                    if (px < 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
                }
                ctx.strokeStyle = 'rgba(' + o[0] + ',' + Math.min(1, o[1] + 0.25) + ')';
                ctx.lineWidth = 1.2;
                ctx.stroke();
                ctx.lineTo(L + 20, A + 5);
                ctx.lineTo(-10, A + 5);
                ctx.closePath();
                var g = ctx.createLinearGradient(0, y0 - amp, 0, A);
                g.addColorStop(0, 'rgba(' + o[0] + ',' + o[1] + ')');
                g.addColorStop(1, 'rgba(' + o[0] + ',' + (n === ondas.length - 1 ? 1 : o[1] * 0.25) + ')');
                ctx.fillStyle = g;
                ctx.fill();
            });
            requestAnimationFrame(desenha);
        };
        ajusta();
        window.addEventListener('resize', ajusta);
        if (window.ResizeObserver) new ResizeObserver(ajusta).observe(tela);
        new IntersectionObserver(function (es) {
            var v = es[es.length - 1].isIntersecting;
            if (v && !visivel) { visivel = true; requestAnimationFrame(desenha); } else visivel = v;
        }).observe(tela);
    }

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
