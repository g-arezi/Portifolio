/* ============================================================
   NAVIGATION – Menu toggle
   ============================================================ */
const menuIcon = document.querySelector('#menu-icon');
const navbar   = document.querySelector('.navbar');

if (menuIcon && navbar) {
    menuIcon.addEventListener('click', () => {
        const isOpen = navbar.classList.toggle('active');
        menuIcon.classList.toggle('bx-x', isOpen);
        menuIcon.setAttribute('aria-expanded', String(isOpen));

        if (window.innerWidth <= 768) {
            document.body.style.overflow = isOpen ? 'hidden' : '';
        }
    });
}

/* ============================================================
   NAVIGATION – Close menu on link click
   ============================================================ */
const navLinks = document.querySelectorAll('header nav a');

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (menuIcon) menuIcon.classList.remove('bx-x');
        if (navbar)   navbar.classList.remove('active');
        document.body.style.overflow = '';
    });
});

/* ============================================================
   HEADER HEIGHT – keep --header-h in sync with the real header
   (fonts/icons can shift its rendered height; a hardcoded rem
   value in CSS would drift and starve .navbar of space, forcing
   an unwanted scrollbar in the mobile menu)
   ============================================================ */
const header = document.querySelector('.header');

function updateHeaderHeight() {
    if (header) {
        document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
    }
}

updateHeaderHeight();
window.addEventListener('resize', updateHeaderHeight);
if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateHeaderHeight);
}

/* ============================================================
   NAVIGATION – Active link on scroll + sticky header
   ============================================================ */
const sections = document.querySelectorAll('section');

window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    // Sticky header
    if (header) {
        header.classList.toggle('sticky', scrollY > 100);
    }

    // Active nav link
    sections.forEach(section => {
        const offset = section.offsetTop - 150;
        const height = section.offsetHeight;
        const id     = section.getAttribute('id');

        if (scrollY >= offset && scrollY < offset + height) {
            navLinks.forEach(link => link.classList.remove('active'));
            const activeLink = document.querySelector(`header nav a[href*="${id}"]`);
            if (activeLink) activeLink.classList.add('active');
        }
    });
});

/* ============================================================
   SWIPER – Testimonials
   ============================================================ */
let swiper;

if (typeof Swiper !== 'undefined') {
    try {
        swiper = new Swiper('.mySwiper', {
            slidesPerView: 1,
            spaceBetween: 50,
            loop: true,
            grabCursor: true,
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            navigation: {
                nextEl: '.testimonial-next',
                prevEl: '.testimonial-prev',
            },
        });
    } catch (err) {
        console.warn('Swiper initialization failed:', err);
    }
}

const prevBtn = document.querySelector('.testimonial-prev');
const nextBtn = document.querySelector('.testimonial-next');

if (prevBtn && swiper) prevBtn.addEventListener('click', () => swiper.slidePrev());
if (nextBtn && swiper) nextBtn.addEventListener('click', () => swiper.slideNext());

/* ============================================================
   COMPLEMENT SKILLS – infinite marquee
   Cloned here (before translate.js runs) so the clones capture the
   original Portuguese text and keep translating correctly.
   ============================================================ */
(function setupMarquee() {
    const list = document.querySelector('.complement-skills');
    if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    Array.from(list.children).forEach(item => {
        const clone = item.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        list.appendChild(clone);
    });

    const mask = document.createElement('div');
    mask.className = 'marquee-mask';
    list.parentNode.insertBefore(mask, list);
    mask.appendChild(list);
    list.classList.add('marquee');
})();

/* Scroll reveal, 3D tilt and the Three.js background live in js/effects.js */

/* ============================================================
   GITHUB PROJECTS
   ============================================================ */
(function githubSection() {
    const GITHUB_USER     = 'g-arezi';
    const reposContainer  = document.getElementById('github-projects');
    const starredContainer= document.getElementById('github-starred');
    const tabs            = document.querySelectorAll('.projects-tab');

    // ---- Language icon map ----
    const LANG_ICONS = {
        JavaScript:         '<i class="fab fa-js-square"       style="color:#f7df1e"></i>',
        TypeScript:         '<i class="fab fa-js"              style="color:#3178c6"></i>',
        HTML:               '<i class="fab fa-html5"           style="color:#e34c26"></i>',
        CSS:                '<i class="fab fa-css3-alt"        style="color:#264de4"></i>',
        Python:             '<i class="fab fa-python"          style="color:#3572A5"></i>',
        'C#':               '<i class="fas fa-code"            style="color:#68217a"></i>',
        'C++':              '<i class="fas fa-code"            style="color:#00599C"></i>',
        PHP:                '<i class="fab fa-php"             style="color:#777bb4"></i>',
        Java:               '<i class="fab fa-java"            style="color:#b07219"></i>',
        Shell:              '<i class="fas fa-terminal"        style="color:#89e051"></i>',
        Go:                 '<i class="fab fa-golang"          style="color:#00ADD8"></i>',
        Vue:                '<i class="fab fa-vuejs"           style="color:#42b883"></i>',
        React:              '<i class="fab fa-react"           style="color:#61dafb"></i>',
        Dockerfile:         '<i class="fab fa-docker"          style="color:#2496ed"></i>',
        'Jupyter Notebook': '<i class="fas fa-book"            style="color:#f37626"></i>',
        Kotlin:             '<i class="fab fa-java"            style="color:#0095D5"></i>',
        Ruby:               '<i class="fab fa-gem"             style="color:#701516"></i>',
        Swift:              '<i class="fab fa-swift"           style="color:#ffac45"></i>',
        Rust:               '<i class="fas fa-cog"             style="color:#000000"></i>',
        Markdown:           '<i class="fas fa-file-alt"        style="color:#666"></i>',
        'N/A':              '<i class="fas fa-question-circle" style="color:#888"></i>',
    };

    function getLangIcon(lang) {
        return LANG_ICONS[lang] || LANG_ICONS['N/A'];
    }

    // Repo names/descriptions come from third parties (starred list)
    const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    function esc(text) {
        return String(text).replace(/[&<>"']/g, ch => ESCAPES[ch]);
    }

    // ---- Card builders ----
    function formatDate(iso) {
        const date = new Date(iso);
        return `<time datetime="${iso}">${date.toLocaleDateString('pt-BR')}</time>`;
    }

    // Re-applies the active language to freshly rendered content
    function translate(container) {
        if (window.i18n) window.i18n.apply(container);
    }

    function buildRepoCard(repo) {
        const lang       = repo.language || 'N/A';
        const isFeatured = repo.stargazers_count >= 10;
        const desc       = repo.description ? `<p class="project-desc">${esc(repo.description)}</p>` : '';
        const stars      = repo.stargazers_count
            ? `<span class="project-stars"><i class="bx bxs-star"></i> ${repo.stargazers_count}</span>`
            : '';

        return `
            <div class="project-card${isFeatured ? ' featured' : ''}">
                <div class="project-lang">${getLangIcon(lang)} ${lang}</div>
                <h3><a href="${repo.html_url}" target="_blank" rel="noopener noreferrer">${repo.name}</a></h3>
                ${desc}
                <div class="project-meta">
                    ${stars}
                    <span class="date"><span data-i18n="projects.updated">Atualizado:</span> ${formatDate(repo.updated_at)}</span>
                </div>
                <a class="repo-link" href="${repo.html_url}" target="_blank" rel="noopener noreferrer">
                    <i class="bx bxl-github"></i> <span data-i18n="projects.view">Ver no GitHub</span>
                </a>
            </div>`;
    }

    function buildStarredCard(repo) {
        const lang      = repo.language || 'N/A';
        const desc      = repo.description ? `<p class="project-desc">${esc(repo.description)}</p>` : '';
        const owner     = `<span class="starred-owner"><i class="bx bx-user"></i> ${repo.full_name}</span>`;

        return `
            <div class="project-card starred-card">
                <div class="project-lang">${getLangIcon(lang)} ${lang}</div>
                <h3><a href="${repo.html_url}" target="_blank" rel="noopener noreferrer">${repo.name}</a></h3>
                ${owner}
                ${desc}
                <div class="project-meta">
                    <span class="project-stars"><i class="bx bxs-star"></i> ${repo.stargazers_count ?? 0}</span>
                    <span class="date"><span data-i18n="projects.updated">Atualizado:</span> ${formatDate(repo.updated_at)}</span>
                </div>
                <a class="repo-link" href="${repo.html_url}" target="_blank" rel="noopener noreferrer">
                    <i class="bx bxl-github"></i> <span data-i18n="projects.view">Ver no GitHub</span>
                </a>
            </div>`;
    }

    // ---- Fetch helpers ----
    // GitHub allows 60 anonymous requests/hour per IP: cache the answer and
    // fall back to the last copy when the API refuses
    const CACHE_TTL = 60 * 60 * 1000;

    function fetchCached(url) {
        const key = 'gh:' + url;
        let cached = null;
        try { cached = JSON.parse(localStorage.getItem(key)); } catch (e) { /* ignore */ }
        if (cached && Date.now() - cached.time < CACHE_TTL) return Promise.resolve(cached.data);

        return fetchAllPages(url).then(
            data => {
                try { localStorage.setItem(key, JSON.stringify({ time: Date.now(), data: data.map(slim) })); } catch (e) { /* ignore */ }
                return data;
            },
            err => {
                if (cached) return cached.data;
                throw err;
            }
        );
    }

    // Keep only what the cards use, so the cache stays small
    function slim({ name, full_name, html_url, description, language, stargazers_count, updated_at }) {
        return { name, full_name, html_url, description, language, stargazers_count, updated_at };
    }

    function fetchAllPages(baseUrl) {
        const results = [];

        function fetchPage(url) {
            return fetch(url)
                .then(res => {
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    const linkHeader = res.headers.get('Link') || '';
                    const nextMatch  = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
                    const nextUrl    = nextMatch ? nextMatch[1] : null;

                    return res.json().then(data => {
                        results.push(...data);
                        return nextUrl ? fetchPage(nextUrl) : results;
                    });
                });
        }

        return fetchPage(baseUrl);
    }

    // ---- Paged rendering ("Carregar mais" / "Mostrar menos") ----
    const PAGE_SIZE = 12;

    function renderPaged(container, items, buildCard) {
        let shown = 0;

        function controls() {
            const remaining = items.length - shown;
            if (items.length <= PAGE_SIZE) return '';

            if (remaining > 0) {
                return `
                    <div class="projects-more">
                        <button type="button" class="btn btn-outline load-more" data-action="more">
                            <i class="bx bx-plus"></i>
                            <span data-i18n="projects.loadMore">Carregar mais</span>
                            <small class="more-count">${shown} / ${items.length}</small>
                        </button>
                    </div>`;
            }
            return `
                <div class="projects-more">
                    <button type="button" class="btn btn-outline load-more" data-action="less">
                        <i class="bx bx-chevron-up"></i>
                        <span data-i18n="projects.showLess">Mostrar menos</span>
                    </button>
                </div>`;
        }

        function showNext() {
            const old = container.querySelector('.projects-more');
            if (old) old.remove();

            const next = items.slice(shown, shown + PAGE_SIZE);
            shown += next.length;
            container.insertAdjacentHTML('beforeend', next.map(buildCard).join('') + controls());
            translate(container);
        }

        function reset() {
            shown = 0;
            container.innerHTML = '';
            showNext();
        }

        container.addEventListener('click', e => {
            const btn = e.target.closest('.load-more');
            if (!btn) return;

            if (btn.dataset.action === 'more') {
                showNext();
            } else {
                reset();
                const section = document.getElementById('projects');
                if (section) section.scrollIntoView({ behavior: 'smooth' });
            }
        });

        reset();
    }

    // ---- Load repos ----
    function loadRepos() {
        if (!reposContainer) return;

        fetchCached(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`)
            .catch(err => {
                if (window.REPOS_FALLBACK) return window.REPOS_FALLBACK.slice();
                throw err;
            })
            .then(repos => {
                if (!repos.length) {
                    reposContainer.innerHTML = '<p class="empty-msg" data-i18n="projects.empty">Nenhum repositório encontrado.</p>';
                    translate(reposContainer);
                    return;
                }
                // Most-starred first; ties keep the API's "recently updated" order
                repos.sort((a, b) => b.stargazers_count - a.stargazers_count);
                renderPaged(reposContainer, repos, buildRepoCard);
            })
            .catch(() => {
                reposContainer.innerHTML = '<p class="empty-msg" data-i18n="projects.error">Erro ao carregar repositórios.</p>';
                translate(reposContainer);
            });
    }

    // ---- Load starred (lazy – only on first tab switch) ----
    let starredLoaded = false;

    function loadStarred() {
        if (starredLoaded || !starredContainer) return;
        starredLoaded = true;

        fetchCached(`https://api.github.com/users/${GITHUB_USER}/starred?per_page=100`)
            .catch(err => {
                if (window.STARRED_FALLBACK) return window.STARRED_FALLBACK.slice();
                throw err;
            })
            .then(repos => {
                if (!repos.length) {
                    starredContainer.innerHTML = '<p class="empty-msg" data-i18n="projects.emptyStarred">Nenhum favorito encontrado.</p>';
                    translate(starredContainer);
                    return;
                }
                renderPaged(starredContainer, repos, buildStarredCard);
            })
            .catch(() => {
                starredContainer.innerHTML = '<p class="empty-msg" data-i18n="projects.errorStarred">Erro ao carregar favoritos.</p>';
                translate(starredContainer);
            });
    }

    // ---- Tabs ----
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });

            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');

            const target = tab.dataset.tab;

            if (target === 'repos') {
                reposContainer.classList.remove('hidden');
                reposContainer.removeAttribute('aria-hidden');
                starredContainer.classList.add('hidden');
                starredContainer.setAttribute('aria-hidden', 'true');
            } else {
                starredContainer.classList.remove('hidden');
                starredContainer.removeAttribute('aria-hidden');
                reposContainer.classList.add('hidden');
                reposContainer.setAttribute('aria-hidden', 'true');
                loadStarred();
            }
        });
    });

    // ---- Init ----
    loadRepos();
})();

/* ============================================================
   DISCORD – copy username to clipboard
   (Discord has no public link for a username, so the button
   copies it and shows a confirmation tooltip)
   ============================================================ */
(function discordButton() {
    const btn = document.querySelector('.discord-btn');
    if (!btn) return;

    const username = btn.dataset.discord;
    let timer;

    function fallbackCopy(text) {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        area.remove();
    }

    btn.addEventListener('click', () => {
        const done = () => {
            btn.classList.add('copied');
            clearTimeout(timer);
            timer = setTimeout(() => btn.classList.remove('copied'), 2200);
        };

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(username).then(done, () => { fallbackCopy(username); done(); });
        } else {
            fallbackCopy(username);
            done();
        }
    });
})();
