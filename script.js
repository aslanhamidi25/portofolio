const API_BASE = 'https://api.sansekai.my.id/api/pinedrama';
const app = document.getElementById('app');
const searchInput = document.getElementById('search-input');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');

let searchTimeout = null;

function escapeHTML(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function sanitizeId(str) {
    return String(str).replace(/[^a-zA-Z0-9_-]/g, '');
}

function formatViews(num) {
    if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
    if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
    return num.toString();
}

function showLoading() {
    app.innerHTML = `
        <div class="loading-screen">
            <div class="loader">
                <div class="loader-ring"></div>
                <p>Memuat...</p>
            </div>
        </div>`;
}

function showError(message) {
    app.innerHTML = `
        <div class="empty-state">
            <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
            <h3>${message}</h3>
            <p><a href="#/" style="color:var(--accent-light)">Kembali ke Beranda</a></p>
        </div>`;
}

async function fetchAPI(endpoint, retries = 2) {
    for (let i = 0; i <= retries; i++) {
        try {
            const res = await fetch(API_BASE + endpoint);
            if (!res.ok) throw new Error('API Error: ' + res.status);
            return await res.json();
        } catch (err) {
            if (i === retries) throw err;
            await new Promise(r => setTimeout(r, 1000 * (i + 1)));
        }
    }
}

function dramaCard(drama, index) {
    const badges = [];
    if (drama.label_hot) badges.push('<span class="badge-hot">Hot</span>');
    if (drama.label_new) badges.push('<span class="badge-new">Baru</span>');

    const safeId = sanitizeId(drama.collection_id);
    const safeTitle = escapeHTML(drama.title);
    const safeCover = escapeHTML(drama.cover);

    return `
        <a href="#/detail/${safeId}" class="drama-card fade-in-up stagger-${(index % 4) + 1}">
            ${badges.length ? `<div class="drama-card-badges">${badges.join('')}</div>` : ''}
            <div class="drama-card-poster">
                <img src="${safeCover}" alt="${safeTitle}" loading="lazy">
                <div class="drama-card-overlay">
                    <div class="play-icon">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="white" stroke="none">
                            <polygon points="6 3 20 12 6 21 6 3"/>
                        </svg>
                    </div>
                </div>
            </div>
            <div class="drama-card-info">
                <div class="drama-card-title">${safeTitle}</div>
                <div class="drama-card-meta">
                    <span>
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        ${formatViews(drama.views)}
                    </span>
                    <span>${drama.total_episodes} Ep</span>
                </div>
            </div>
        </a>`;
}

function dramaRow(dramas) {
    return `<div class="drama-row">${dramas.map((d, i) => dramaCard(d, i)).join('')}</div>`;
}

function dramaGrid(dramas) {
    return `<div class="drama-grid">${dramas.map((d, i) => dramaCard(d, i)).join('')}</div>`;
}

async function renderHomePage() {
    showLoading();
    try {
        const [trendingData, forYouData] = await Promise.all([
            fetchAPI('/trending'),
            fetchAPI('/foryou')
        ]);

        const trending = trendingData.collections || [];
        const forYou = forYouData.collections || [];
        const heroDrama = trending[0];

        let heroHTML = '';
        if (heroDrama) {
            heroHTML = `
                <div class="hero-banner">
                    <div class="hero-banner-bg" style="background-image:url('${escapeHTML(heroDrama.cover)}')"></div>
                    <div class="hero-banner-gradient"></div>
                    <div class="hero-banner-content">
                        <h1>${escapeHTML(heroDrama.title)}</h1>
                        <p>${escapeHTML(heroDrama.categories || '')}</p>
                        <div class="hero-meta">
                            <a href="#/detail/${sanitizeId(heroDrama.collection_id)}" class="hero-btn">
                                <svg viewBox="0 0 24 24" width="18" height="18" fill="white" stroke="none"><polygon points="6 3 20 12 6 21 6 3"/></svg>
                                Tonton Sekarang
                            </a>
                            <span class="badge">
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                                ${formatViews(heroDrama.views)} views
                            </span>
                            <span class="badge">${heroDrama.total_episodes} Episode</span>
                        </div>
                    </div>
                </div>`;
        }

        app.innerHTML = `
            ${heroHTML}
            <div class="section">
                <div class="section-header">
                    <h2 class="section-title">Trending Sekarang</h2>
                    <a href="#/trending" class="section-more">Lihat Semua</a>
                </div>
                ${dramaRow(trending.slice(0, 15))}
            </div>
            <div class="section">
                <div class="section-header">
                    <h2 class="section-title">Untukmu</h2>
                </div>
                ${dramaGrid(forYou)}
            </div>`;
    } catch (err) {
        showError('Gagal memuat data. Silakan coba lagi.');
        console.error(err);
    }
}

async function renderTrendingPage() {
    showLoading();
    try {
        const data = await fetchAPI('/trending');
        const dramas = data.collections || [];

        app.innerHTML = `
            <div class="page-header">
                <h1>Trending Drama</h1>
                <p>Drama paling populer saat ini</p>
            </div>
            <div class="section">
                ${dramaGrid(dramas)}
            </div>`;
    } catch (err) {
        showError('Gagal memuat data trending.');
        console.error(err);
    }
}

async function renderSearchResults(query) {
    showLoading();
    try {
        const data = await fetchAPI('/search?query=' + encodeURIComponent(query));
        const results = data.results || [];

        if (results.length === 0) {
            app.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.5">
                        <circle cx="11" cy="11" r="8"/>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                    </svg>
                    <h3>Tidak ada hasil untuk "${escapeHTML(query)}"</h3>
                    <p>Coba kata kunci lain</p>
                </div>`;
            return;
        }

        app.innerHTML = `
            <div class="search-results-header">
                <h2>Hasil pencarian: <span>"${escapeHTML(query)}"</span></h2>
            </div>
            <div class="section">
                ${dramaGrid(results)}
            </div>`;
    } catch (err) {
        showError('Gagal mencari drama.');
        console.error(err);
    }
}

async function renderDetailPage(collectionId) {
    showLoading();
    const safeId = sanitizeId(collectionId);
    try {
        const data = await fetchAPI('/detail?collection_id=' + safeId);

        const cover = escapeHTML((data.cover_urls && data.cover_urls[0]) || '');
        const avatar = escapeHTML((data.avatar_urls && data.avatar_urls[0]) || '');
        const safeTitle = escapeHTML(data.title);
        const safeDesc = escapeHTML(data.description);
        const safeChannel = escapeHTML(data.channel || '');
        const safeType = escapeHTML(data.type || '');

        let episodeBtns = '';
        for (let i = 1; i <= data.total_episodes; i++) {
            episodeBtns += `<a href="#/play/${safeId}/${i}" class="episode-btn">${i}</a>`;
        }

        app.innerHTML = `
            <div class="detail-page">
                <a href="#/" class="back-btn">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
                    Kembali
                </a>
                <div class="detail-hero">
                    <div class="detail-hero-bg" style="background-image:url('${cover}')"></div>
                    <div class="detail-hero-gradient"></div>
                    <div class="detail-hero-content">
                        <div class="detail-poster">
                            <img src="${cover}" alt="${safeTitle}">
                        </div>
                        <div class="detail-info">
                            <h1>${safeTitle}</h1>
                            <div class="detail-stats">
                                <div class="detail-stat">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                                    ${formatViews(data.views)} views
                                </div>
                                <div class="detail-stat">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>
                                    ${data.total_episodes} Episode
                                </div>
                                ${safeType ? `<div class="detail-stat">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                                    ${safeType}
                                </div>` : ''}
                            </div>
                            ${safeDesc ? `<p class="detail-description">${safeDesc}</p>` : ''}
                            <div class="detail-actions">
                                <a href="#/play/${safeId}/1" class="btn-primary">
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="white" stroke="none"><polygon points="6 3 20 12 6 21 6 3"/></svg>
                                    Tonton Episode 1
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
                ${avatar ? `
                <div class="channel-info">
                    <img src="${avatar}" alt="${safeChannel}" class="channel-avatar">
                    <div>
                        <div class="channel-name">${safeChannel}</div>
                        <div class="channel-followers">${data.channel_followers ? formatViews(data.channel_followers) + ' followers' : ''}</div>
                    </div>
                </div>` : ''}
                <div class="episodes-section">
                    <h2>Daftar Episode</h2>
                    <div class="episodes-grid">
                        ${episodeBtns}
                    </div>
                </div>
            </div>`;
    } catch (err) {
        showError('Gagal memuat detail drama.');
        console.error(err);
    }
}

async function renderPlayerPage(collectionId, episodeNum) {
    showLoading();
    const safeId = sanitizeId(collectionId);
    const safeEp = parseInt(episodeNum, 10) || 1;
    try {
        const [epData, detailData] = await Promise.all([
            fetchAPI(`/episode?collection_id=${safeId}&episodeNumber=${safeEp}`),
            fetchAPI(`/detail?collection_id=${safeId}`)
        ]);

        let videoUrl = '';
        if (epData.alt && epData.alt.indo_hd_cdn_urls && epData.alt.indo_hd_cdn_urls.length) {
            videoUrl = epData.alt.indo_hd_cdn_urls[0];
        } else if (epData.main && epData.main.indo_cdn_urls && epData.main.indo_cdn_urls.length) {
            videoUrl = epData.main.indo_cdn_urls[0];
        } else if (epData.main && epData.main.cdn_urls && epData.main.cdn_urls.length) {
            videoUrl = epData.main.cdn_urls[0];
        }

        const ep = parseInt(episodeNum, 10);
        const totalEps = detailData.total_episodes || 1;
        const prevEp = ep > 1 ? ep - 1 : null;
        const nextEp = ep < totalEps ? ep + 1 : null;

        let episodeBtns = '';
        for (let i = 1; i <= totalEps; i++) {
            episodeBtns += `<a href="#/play/${collectionId}/${i}" class="episode-btn${i === ep ? ' active' : ''}">${i}</a>`;
        }

        let playerHTML;
        if (videoUrl) {
            playerHTML = `
                <div class="player-wrapper">
                    <div class="player-container">
                        <video id="video-player" controls autoplay playsinline>
                            <source src="${videoUrl}" type="video/mp4">
                            Browser Anda tidak mendukung video.
                        </video>
                    </div>
                </div>`;
        } else {
            playerHTML = `
                <div class="player-error">
                    <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.5">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="15" y1="9" x2="9" y2="15"/>
                        <line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    <p>Video tidak tersedia untuk episode ini.</p>
                    <a href="#/detail/${safeId}" class="btn-secondary">Kembali ke Detail</a>
                </div>`;
        }

        app.innerHTML = `
            <div class="player-page">
                ${playerHTML}
                <div class="player-info">
                    <h1>${escapeHTML(detailData.title || epData.title || 'Drama')}</h1>
                    <div class="player-episode-label">Episode ${ep} dari ${totalEps}</div>
                    <div class="player-nav">
                        <button data-nav="${prevEp ? '#/play/' + safeId + '/' + prevEp : ''}" ${!prevEp ? 'disabled' : ''}>
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
                            Sebelumnya
                        </button>
                        <a href="#/detail/${safeId}" class="btn-secondary" style="font-size:0.9rem;padding:10px 20px;">
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                            Detail Drama
                        </a>
                        <button data-nav="${nextEp ? '#/play/' + safeId + '/' + nextEp : ''}" ${!nextEp ? 'disabled' : ''}>
                            Selanjutnya
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
                        </button>
                    </div>
                    <div class="player-episodes-list">
                        <h3>Semua Episode</h3>
                        <div class="episodes-grid">
                            ${episodeBtns}
                        </div>
                    </div>
                </div>
            </div>`;

        document.querySelectorAll('[data-nav]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var target = this.getAttribute('data-nav');
                if (target) window.location.hash = target;
            });
        });

        const video = document.getElementById('video-player');
        if (video) {
            video.addEventListener('ended', function () {
                if (nextEp) {
                    window.location.hash = '/play/' + safeId + '/' + nextEp;
                }
            });
        }
    } catch (err) {
        showError('Gagal memuat video.');
        console.error(err);
    }
}

function updateActiveNav(page) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.page === page);
    });
}

function router() {
    const hash = window.location.hash || '#/';
    const path = hash.slice(1);

    window.scrollTo(0, 0);

    if (path === '/' || path === '') {
        updateActiveNav('home');
        renderHomePage();
    } else if (path === '/trending') {
        updateActiveNav('trending');
        renderTrendingPage();
    } else if (path.startsWith('/search/')) {
        updateActiveNav('');
        const query = decodeURIComponent(path.slice(8));
        searchInput.value = query;
        renderSearchResults(query);
    } else if (path.startsWith('/detail/')) {
        updateActiveNav('');
        const collectionId = sanitizeId(path.slice(8));
        renderDetailPage(collectionId);
    } else if (path.startsWith('/play/')) {
        updateActiveNav('');
        const parts = path.slice(6).split('/');
        const collectionId = sanitizeId(parts[0]);
        const episodeNum = parts[1] || '1';
        renderPlayerPage(collectionId, episodeNum);
    } else {
        updateActiveNav('home');
        renderHomePage();
    }
}

searchInput.addEventListener('input', function () {
    clearTimeout(searchTimeout);
    const query = this.value.trim();
    if (query.length >= 2) {
        searchTimeout = setTimeout(() => {
            window.location.hash = '/search/' + encodeURIComponent(query);
        }, 500);
    } else if (query.length === 0) {
        window.location.hash = '/';
    }
});

searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
        clearTimeout(searchTimeout);
        const query = this.value.trim();
        if (query.length >= 1) {
            window.location.hash = '/search/' + encodeURIComponent(query);
        }
    }
});

mobileMenuBtn.addEventListener('click', function () {
    mobileMenuOverlay.classList.toggle('active');
});

mobileMenuOverlay.addEventListener('click', function (e) {
    if (e.target === mobileMenuOverlay || e.target.classList.contains('mobile-link')) {
        mobileMenuOverlay.classList.remove('active');
    }
});

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', function () {
    if (!window.location.hash || window.location.hash === '#') {
        window.location.hash = '/';
    }
    router();
});
