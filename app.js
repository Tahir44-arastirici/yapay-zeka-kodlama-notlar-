/**
 * Ders Soru & Çözüm Bankası — Uygulama Mantığı (app.js)
 * Bağımlılıklar: data.js (window.coursesData). Prism opsiyoneldir.
 *
 * Soru alanları: { id, text, options[], answer, explanation, code:{language,content}|null, tags[] }
 */
'use strict';

(function () {

    const courses = (window.coursesData && Array.isArray(window.coursesData)) ? window.coursesData : [];
    const PAGE_SIZE = 25;

    /* ---------- Ders ikonları (inline SVG) ---------- */
    const ICONS = {
        python: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
        tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="5" rx="1"></rect><rect x="2" y="17" width="6" height="5" rx="1"></rect><rect x="16" y="17" width="6" height="5" rx="1"></rect><path d="M12 7v4m0 0H5v6m7-6h7v6"></path></svg>',
        database: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>',
        calculator: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"></rect><line x1="8" y1="6" x2="16" y2="6"></line><line x1="8" y1="12" x2="8.01" y2="12"></line><line x1="12" y1="12" x2="12.01" y2="12"></line><line x1="16" y1="12" x2="16.01" y2="12"></line><line x1="8" y1="16" x2="8.01" y2="16"></line><line x1="12" y1="16" x2="12.01" y2="16"></line><line x1="16" y1="16" x2="16.01" y2="16"></line></svg>',
        brain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5V20a2.5 2.5 0 0 1-4.96.44A2.5 2.5 0 0 1 4.5 18c0-.5.15-.96.4-1.35A2.5 2.5 0 0 1 3 14.5c0-.98.63-1.81 1.5-2.12A2.5 2.5 0 0 1 4.5 8c0-.66.35-1.23.86-1.55A2.5 2.5 0 0 1 7 4a2.5 2.5 0 0 1 2.5-2z"></path><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5V20a2.5 2.5 0 0 0 4.96.44A2.5 2.5 0 0 0 19.5 18c0-.5-.15-.96-.4-1.35a2.5 2.5 0 0 0 1.9-2.15c0-.98-.63-1.81-1.5-2.12A2.5 2.5 0 0 0 19.5 8c0-.66-.35-1.23-.86-1.55A2.5 2.5 0 0 0 17 4a2.5 2.5 0 0 0-2.5-2z"></path></svg>',
        chevron: '<svg class="q-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>',
        copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
        check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>'
    };

    const CAT_LABELS = { ornek: 'Örnek Soru', calisma: 'Çalışma Sorusu' };

    /* ---------- Uygulama durumu ---------- */
    const state = {
        courseId: null,
        filter: 'all',            // 'all' | 'ornek' | 'calisma'
        query: '',
        shown: PAGE_SIZE,
        openIds: new Set(),
        theme: 'light'
    };

    /* ---------- DOM referansları ---------- */
    const $ = (id) => document.getElementById(id);
    const els = {
        tabs: $('course-tabs'),
        container: $('questions-container'),
        search: $('search-input'),
        searchClear: $('search-clear'),
        filterTabs: Array.from(document.querySelectorAll('.filter-tab')),
        openAll: $('open-all'),
        closeAll: $('close-all'),
        counter: $('question-counter'),
        courseDesc: $('course-description'),
        empty: $('empty-state'),
        emptyMsg: $('empty-message'),
        loadWrap: $('load-more-wrap'),
        loadMore: $('load-more'),
        themeBtn: $('theme-toggle')
    };

    /* ---------- Yardımcılar ---------- */
    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // Türkçe uyumlu küçük harfe çevirme + sadeleştirme (arama için)
    function trFold(s) {
        return String(s).toLocaleLowerCase('tr')
            .replace(/ı/g, 'i').replace(/İ/g, 'i')
            .replace(/ş/g, 's').replace(/ğ/g, 'g')
            .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
    }

    function optionParts(optText) {
        const m = optText.match(/^([A-E])\s*[\.\):]\s*([\s\S]*)$/);
        return m ? { letter: m[1], text: m[2] } : { letter: '', text: optText };
    }

    function currentCourse() {
        return courses.find(c => c.id === state.courseId) || null;
    }

    function courseQuestions(course, cat) {
        if (!course) return [];
        if (cat === 'all') {
            return [
                ...course.categories.ornek.map(q => ({ q, cat: 'ornek' })),
                ...course.categories.calisma.map(q => ({ q, cat: 'calisma' }))
            ];
        }
        return (course.categories[cat] || []).map(q => ({ q, cat }));
    }

    function matchesQuery(item, foldedQuery) {
        const q = item.q;
        const haystack = trFold(
            q.text + ' ' + q.options.join(' ') + ' ' +
            (q.explanation || '') + ' ' + (q.tags || []).join(' ') + ' ' +
            (q.code ? q.code.content : '')
        );
        return haystack.includes(foldedQuery);
    }

    function filteredItems() {
        const course = currentCourse();
        let items = courseQuestions(course, state.filter);
        if (state.query) {
            const fq = trFold(state.query.trim());
            if (fq) items = items.filter(it => matchesQuery(it, fq));
        }
        return items;
    }

    /* ---------- Tema ---------- */
    function applyTheme(theme) {
        state.theme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        try { localStorage.setItem('theme', theme); } catch (e) { /* gizli mod vb. */ }
    }

    function initTheme() {
        let saved = null;
        try { saved = localStorage.getItem('theme'); } catch (e) { /* yoksay */ }
        if (saved === 'light' || saved === 'dark') {
            applyTheme(saved);
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            applyTheme('dark');
        } else {
            applyTheme('light');
        }
    }

    /* ---------- Ders sekmeleri ---------- */
    function renderTabs() {
        els.tabs.innerHTML = '';
        courses.forEach(course => {
            const count = course.categories.ornek.length + course.categories.calisma.length;
            const btn = el('button', 'course-tab' + (course.id === state.courseId ? ' is-active' : ''));
            btn.type = 'button';
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-selected', String(course.id === state.courseId));

            const icon = el('span', 'tab-icon');
            icon.innerHTML = ICONS[course.icon] || ICONS.python;
            btn.appendChild(icon);
            btn.appendChild(el('span', 'tab-name', course.name));
            btn.appendChild(el('span', 'tab-code', course.code));
            btn.appendChild(el('span', 'tab-count', String(count)));

            btn.addEventListener('click', () => selectCourse(course.id));
            els.tabs.appendChild(btn);
        });
    }

    function selectCourse(id) {
        state.courseId = id;
        state.shown = PAGE_SIZE;
        state.openIds.clear();
        renderTabs();
        updateFilterCounts();
        renderList();
        if (els.tabs.scrollIntoView) els.tabs.scrollIntoView({ block: 'nearest' });
    }

    function updateFilterCounts() {
        const course = currentCourse();
        const counts = {
            all: courseQuestions(course, 'all').length,
            ornek: courseQuestions(course, 'ornek').length,
            calisma: courseQuestions(course, 'calisma').length
        };
        els.filterTabs.forEach(tab => {
            const span = tab.querySelector('.tab-count');
            if (span) span.textContent = '(' + (counts[tab.dataset.filter] || 0) + ')';
        });
    }

    /* ---------- Soru kartı ---------- */
    function buildCard(item, index) {
        const q = item.q;
        const card = el('article', 'q-card' + (state.openIds.has(q.id) ? ' open' : ''));
        card.dataset.id = q.id;
        card.style.animationDelay = Math.min(index, 15) * 25 + 'ms';

        const solId = 'sol-' + q.id;

        /* Başlık (tıklanınca çözümü açar) */
        const head = el('button', 'q-toggle');
        head.type = 'button';
        head.setAttribute('aria-expanded', String(card.classList.contains('open')));
        head.setAttribute('aria-controls', solId);

        const meta = el('div', 'q-meta');
        meta.appendChild(el('span', 'q-no', '#' + (index + 1)));
        meta.appendChild(el('span', 'badge badge-' + item.cat, CAT_LABELS[item.cat]));
        (q.tags || []).slice(0, 3).forEach(tag => meta.appendChild(el('span', 'tag-chip', tag)));
        meta.insertAdjacentHTML('beforeend', ICONS.chevron);
        head.appendChild(meta);
        head.appendChild(el('h3', 'q-text', q.text));
        card.appendChild(head);

        /* Gövde: şıklar + kod (her zaman görünür) */
        const body = el('div', 'q-body');

        if (q.options && q.options.length) {
            const list = el('ol', 'q-options');
            q.options.forEach(optRaw => {
                const { letter, text } = optionParts(optRaw);
                const li = el('li', 'opt' + (card.classList.contains('open') && q.answer && letter === q.answer ? ' is-correct' : ''));
                if (letter) li.appendChild(el('span', 'opt-letter', letter));
                li.appendChild(el('span', 'opt-text', text));
                list.appendChild(li);
            });
            body.appendChild(list);
        }

        if (q.code && q.code.content) {
            const block = el('div', 'code-block');
            const headBar = el('div', 'code-head');
            headBar.appendChild(el('span', 'code-lang', q.code.language || 'kod'));
            const copyBtn = el('button', 'copy-btn');
            copyBtn.type = 'button';
            copyBtn.innerHTML = ICONS.copy + '<span>Kodu Kopyala</span>';
            copyBtn.dataset.codeId = q.id;
            headBar.appendChild(copyBtn);
            block.appendChild(headBar);

            const pre = document.createElement('pre');
            pre.className = 'language-' + (q.code.language || 'none');
            const code = document.createElement('code');
            code.className = 'language-' + (q.code.language || 'none');
            code.textContent = q.code.content;
            pre.appendChild(code);
            block.appendChild(pre);
            body.appendChild(block);
        }
        card.appendChild(body);

        /* Çözüm paneli */
        const solution = el('div', 'q-solution');
        solution.id = solId;
        const clip = el('div', 'sol-clip');
        const inner = el('div', 'sol-inner');

        const title = el('div', 'sol-title');
        title.innerHTML = ICONS.check;
        title.appendChild(el('span', '', 'Çözüm'));
        inner.appendChild(title);

        if (q.answer) {
            const ansLine = el('div', 'sol-answer');
            ansLine.appendChild(el('span', 'answer-letter', q.answer));
            const correct = (q.options || []).map(optionParts).find(o => o.letter === q.answer);
            ansLine.appendChild(document.createTextNode('Doğru Cevap: ' + q.answer + (correct ? ' — ' + correct.text.split('\n')[0] : '')));
            inner.appendChild(ansLine);
        }
        if (q.answerNote) {
            inner.appendChild(el('p', 'sol-explain', q.answerNote));
        }
        if (q.explanation) {
            inner.appendChild(el('p', 'sol-explain', q.explanation));
        }
        if (!q.answer && !q.explanation) {
            inner.appendChild(el('p', 'sol-explain', 'Bu soru için çözüm kaydı bulunmuyor.'));
        }

        clip.appendChild(inner);
        solution.appendChild(clip);
        card.appendChild(solution);

        return card;
    }

    /* ---------- Liste render ---------- */
    function renderList() {
        const items = filteredItems();
        const visible = items.slice(0, state.shown);

        els.container.innerHTML = '';

        if (!currentCourse()) {
            els.emptyMsg.textContent = 'Veri dosyası (data.js) yüklenemedi.';
            els.empty.hidden = false;
            els.counter.textContent = '';
            return;
        }

        if (!items.length) {
            els.empty.hidden = false;
            els.emptyMsg.textContent = state.query
                ? '"' + state.query + '" aramasıyla eşleşen soru yok. Farklı bir kelime deneyin.'
                : 'Bu kategoride henüz soru yok.';
        } else {
            els.empty.hidden = true;
            const frag = document.createDocumentFragment();
            visible.forEach((it, i) => frag.appendChild(buildCard(it, i)));
            els.container.appendChild(frag);
            highlightCode(els.container);
        }

        const total = items.length;
        els.counter.textContent = visible.length
            ? visible.length + ' / ' + total + ' soru gösteriliyor'
            : '0 soru';
        els.loadWrap.hidden = visible.length >= total;
        els.courseDesc.textContent = currentCourse().description || '';
    }

    function highlightCode(scope) {
        if (window.Prism && typeof window.Prism.highlightAllUnder === 'function') {
            try { window.Prism.highlightAllUnder(scope); } catch (e) { /* Prism yüklenmediyse düz metin kalır */ }
        }
    }

    /* ---------- Etkileşimler ---------- */
    function toggleCard(card, force) {
        const willOpen = (force !== undefined) ? force : !card.classList.contains('open');
        card.classList.toggle('open', willOpen);
        const head = card.querySelector('.q-toggle');
        if (head) head.setAttribute('aria-expanded', String(willOpen));

        const id = card.dataset.id;
        if (willOpen) state.openIds.add(id); else state.openIds.delete(id);

        // Açıkken doğru şığı vurgula
        const course = currentCourse();
        if (course) {
            const entry = courseQuestions(course, 'all').find(it => it.q.id === id);
            if (entry && entry.q.answer) {
                card.querySelectorAll('.opt').forEach(li => {
                    const letterEl = li.querySelector('.opt-letter');
                    const letter = letterEl ? letterEl.textContent.trim() : '';
                    li.classList.toggle('is-correct', willOpen && letter === entry.q.answer);
                });
            }
        }
    }

    function bindEvents() {
        // Akordeon (olay delegation)
        els.container.addEventListener('click', (ev) => {
            const copyBtn = ev.target.closest('.copy-btn');
            if (copyBtn) {
                ev.stopPropagation();
                copyCode(copyBtn);
                return;
            }
            const head = ev.target.closest('.q-toggle');
            if (head) toggleCard(head.closest('.q-card'));
        });

        // Filtre sekmeleri
        els.filterTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                state.filter = tab.dataset.filter;
                state.shown = PAGE_SIZE;
                els.filterTabs.forEach(t => t.classList.toggle('is-active', t === tab));
                renderList();
            });
        });

        // Arama (debounce)
        let searchTimer = null;
        els.search.addEventListener('input', () => {
            els.searchClear.hidden = !els.search.value;
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => {
                state.query = els.search.value;
                state.shown = PAGE_SIZE;
                renderList();
            }, 200);
        });

        els.searchClear.addEventListener('click', () => {
            els.search.value = '';
            els.searchClear.hidden = true;
            state.query = '';
            state.shown = PAGE_SIZE;
            renderList();
            els.search.focus();
        });

        // Tümünü aç / kapat
        els.openAll.addEventListener('click', () => {
            els.container.querySelectorAll('.q-card').forEach(c => toggleCard(c, true));
        });
        els.closeAll.addEventListener('click', () => {
            els.container.querySelectorAll('.q-card').forEach(c => toggleCard(c, false));
        });

        // Daha fazla
        els.loadMore.addEventListener('click', () => {
            state.shown += PAGE_SIZE;
            renderList();
        });

        // Tema
        els.themeBtn.addEventListener('click', () => {
            applyTheme(state.theme === 'dark' ? 'light' : 'dark');
        });
    }

    /* ---------- Kod kopyalama ---------- */
    function copyCode(btn) {
        const id = btn.dataset.codeId;
        const course = currentCourse();
        if (!course) return;
        const entry = courseQuestions(course, 'all').find(it => it.q.id === id);
        if (!entry || !entry.q.code) return;
        const content = entry.q.code.content;

        const done = () => {
            const label = btn.querySelector('span');
            const old = label ? label.textContent : '';
            btn.classList.add('copied');
            if (label) label.textContent = 'Kopyalandı ✓';
            setTimeout(() => {
                btn.classList.remove('copied');
                if (label) label.textContent = old;
            }, 1800);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(content).then(done).catch(() => legacyCopy(content, done));
        } else {
            legacyCopy(content, done);
        }
    }

    function legacyCopy(text, done) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* sessiz */ }
        document.body.removeChild(ta);
    }

    /* ---------- Başlat ---------- */
    function init() {
        initTheme();
        bindEvents();

        if (!courses.length) {
            els.container.innerHTML = '';
            els.empty.hidden = false;
            els.emptyMsg.textContent = 'data.js yüklenemedi. Dosyanın index.html ile aynı klasörde olduğundan emin olun.';
            return;
        }

        selectCourse(courses[0].id);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
