# -*- coding: utf-8 -*-
"""
Word belgelerindeki tüm soruları çıkarıp data.js dosyasını üretir.
Bu betik, elle yazılan data.js'teki sözdizimi hatalarını tamamen ortadan kaldırır:
veri her zaman json.dumps ile üretildiği için çıktı daima geçerli JS olur.

Çalıştırma:  python -X utf8 gen_data.py
"""
import docx
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(HERE, '1.Yarı Yıl')
if not os.path.isdir(BASE):
    # Betik ayrı bir klasöre (ör. GitHub'a yüklenecek alt klasöre) kopyalandığında
    # Word belgeleri bir üst klasörde aranır.
    BASE = os.path.join(HERE, '..', '1.Yarı Yıl')

COURSES = [
    {
        'id': 'python-programlama',
        'name': 'Python İle Programlama',
        'code': 'PY101',
        'icon': 'python',
        'description': 'Python diline giriş: değişkenler, veri tipleri, kontrol yapıları, döngüler, fonksiyonlar ve dosya işlemleri.',
        'default_lang': 'python',
        'files': [
            (r'Python İle Programlama\ornek_sorular.docx', 'ornek'),
            (r'Python İle Programlama\Python-Unite-1-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Python İle Programlama\Python-Unite-2-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Python İle Programlama\Python-Unite-3-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Python İle Programlama\Python-Unite-4-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Python İle Programlama\Python-Calisma-Sorulari.docx', 'calisma'),
            (r'Python İle Programlama\Python_calisma_soruları-1.docx', 'calisma'),
        ],
    },
    {
        'id': 'algoritmalar',
        'name': 'Algoritmalar',
        'code': 'ALG101',
        'icon': 'tree',
        'description': 'Algoritma kavramı ve özellikleri, algoritma türleri, tasarım ilkeleri, akış şemaları, karar ve döngü yapıları.',
        'default_lang': 'csharp',
        'files': [
            (r'Algoritmalar\orneksorular1_2_unite.docx', 'ornek'),
            (r'Algoritmalar\Unite-1-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Algoritmalar\Unite-2-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Algoritmalar\Unite-3-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Algoritmalar\Unite-4-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Algoritmalar\Algoritmalar-Calisma-Sorulari.docx', 'calisma'),
        ],
    },
    {
        'id': 'veri-yapilari',
        'name': 'Veri Yapıları',
        'code': 'VY201',
        'icon': 'database',
        'description': 'Diziler, sözlükler, kümeler ve listeler; yığın (Stack), kuyruk (Queue), büyük O notasyonu ve sıralama algoritmaları.',
        'default_lang': 'csharp',
        'files': [
            (r'Veri Yapıları\VeriYapilari-Unite-1-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Veri Yapıları\VeriYapilari-Unite-2-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Veri Yapıları\VeriYapilari-Unite-3-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Veri Yapıları\VeriYapilari-Unite-4-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Veri Yapıları\VeriYapilari-Calisma-Sorulari.docx', 'calisma'),
        ],
    },
    {
        'id': 'matematik',
        'name': 'Yapay Zeka İçin Matematik',
        'code': 'MAT101',
        'icon': 'calculator',
        'description': 'Temel matematiksel kavramlar, sayılar ve işlemler, mantık-kümeler-bağıntılar, fonksiyonlar ve vektörler.',
        'default_lang': 'python',
        'files': [
            (r'Yapay Zeka İçin Matematik\ornek-sorular-unite-1-2.docx', 'ornek'),
            (r'Yapay Zeka İçin Matematik\Matematik-Unite-1-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Yapay Zeka İçin Matematik\Matematik-Unite-2-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Yapay Zeka İçin Matematik\Matematik-Unite-3-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Yapay Zeka İçin Matematik\Matematik-Unite-4-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Yapay Zeka İçin Matematik\Matematik-Calisma-Sorulari.docx', 'calisma'),
        ],
    },
    {
        'id': 'yapay-zeka-giris',
        'name': 'Yapay Zekaya Giriş',
        'code': 'AI101',
        'icon': 'brain',
        'description': 'Yapay zekânın temelleri, tarihsel gelişimi, zihin felsefesi, veri kavramı ve DIKW piramidi.',
        'default_lang': 'python',
        'files': [
            (r'Yapay Zekaya Giriş\ornek_sorular-1.docx', 'ornek'),
            (r'Yapay Zekaya Giriş\ornek_sorular_2.docx', 'ornek'),
            (r'Yapay Zekaya Giriş\YapayZekaGiris-Unite-1-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Yapay Zekaya Giriş\YapayZekaGiris-Unite-2-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Yapay Zekaya Giriş\YapayZekaGiris-Unite-3-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Yapay Zekaya Giriş\YapayZekaGiris-Unite-4-Ozet-ve-Sorular.docx', 'ornek'),
            (r'Yapay Zekaya Giriş\YapayZekaGiris-Calisma-Sorulari.docx', 'calisma'),
        ],
    },
]

RE_OPTION = re.compile(r'^\s*([A-E])\s*[\).\]:]\s*(.*)$', re.DOTALL)
RE_Q_B = re.compile(r'^(\d{1,3})\s*\.\s*Soru\b[:\.\s]*(.*)$', re.DOTALL)      # "63. Soru: ..."
RE_Q_A = re.compile(r'^Soru\s+(\d{1,3})\b\s*[–\-:]?\s*(.*)$', re.DOTALL)      # "Soru 1 – Kavram" / "Soru 1: ..."
RE_ANSWER = re.compile(r'^Doğru\s+Cevap\s*[:=]\s*\(?([A-E])\)?\s*(.*)$', re.IGNORECASE)
RE_EXPL = re.compile(r'^(?:Açıklama|Açiklama)\s*[:=]\s*(.*)$', re.DOTALL)
RE_UNIT_HDR = re.compile(r'^(\d{1,2})\s*\.\s*Ünite\b(.{0,70})$')
RE_TEMPLATE = re.compile(r'^(?:\d{1,3}\s*\.\s*Cevap\b|Soru\s*\(\d+\)|Cevap\s*\(\d+\)).*$')
RE_CODE_FONT = re.compile(r'consolas|courier|mono', re.IGNORECASE)


def load_paras(path):
    """[(metin, kod_mu)] listesini döndürür; boş paragraflar atlanır."""
    doc = docx.Document(path)
    paras = []
    for p in doc.paragraphs:
        t = p.text.strip()
        if not t:
            continue
        is_code = False
        for r in p.runs:
            if r.font.name and RE_CODE_FONT.search(r.font.name):
                is_code = True
                break
        if p.style.name in ('Code', 'Preformatted Text'):
            is_code = True
        paras.append((t, is_code))
    return doc, paras


def detect_lang(text, default_lang):
    low = text.lower()
    if '#include' in low or 'cout' in low or 'std::' in low:
        return 'cpp'
    if 'using system' in low or 'console.' in low or 'new stack<' in low or 'list<' in low or 'arraylist' in low:
        return 'csharp'
    if 'def ' in low or 'print(' in low or low.startswith('import '):
        return 'python'
    if low.startswith('select ') or ' from ' in low and ' where ' in low:
        return 'sql'
    return default_lang


def new_q(text='', label=None, unit=None):
    return {'text': text, 'label': label, 'unit': unit, 'options': [], 'code': [],
            'answer': None, 'answer_note': '', 'expl': []}


def finalize(q, out, default_lang):
    if not q:
        return
    text = q['text'].strip()
    # Şablon / boş soruları ayıkla
    if not text or RE_TEMPLATE.match(text):
        return
    if not q['options'] and not q['answer'] and not q['expl']:
        return
    entry = {
        'text': text,
        'options': [o.strip() for o in q['options'] if o.strip()],
        'answer': q['answer'],
        'explanation': '\n'.join(q['expl']).strip(),
        'code': None,
        'tags': [t for t in (q['unit'], q['label']) if t],
    }
    if q['code']:
        code_text = '\n'.join(q['code'])
        entry['code'] = {'language': detect_lang(code_text, default_lang), 'content': code_text}
    if q['answer_note']:
        entry['answerNote'] = q['answer_note'].strip()
    out.append(entry)


def parse_inline(path, default_lang):
    """İçinde 'Doğru Cevap' satırı bulunan dosyalar (örnek sorular & çalışma soruları)."""
    _, paras = load_paras(path)
    out, cur, state, unit = [], None, None, None
    for t, is_code in paras:
        um = RE_UNIT_HDR.match(t)
        if um and len(t) < 80:
            finalize(cur, out, default_lang)
            cur, state = None, None
            unit = t.strip()
            continue
        if RE_TEMPLATE.match(t) and cur is not None:
            continue  # boş şablon satırlarını yut
        mb, ma = RE_Q_B.match(t), RE_Q_A.match(t)
        if mb or ma:
            finalize(cur, out, default_lang)
            if mb:
                rest = mb.group(2).strip()
                cur = new_q(text=rest, label=None, unit=unit)
            else:
                rest = ma.group(2).strip()
                # Kısa ek (örn. "Kavram", "PEP 8", "Kod çıktısı") etiket, uzun metin sorunun kendisidir
                if rest and len(rest) <= 25 and not re.search(r'[??:;]', rest):
                    cur = new_q(text='', label=rest, unit=unit)
                else:
                    cur = new_q(text=rest, label=None, unit=unit)
            state = 'text'
            continue
        if cur is None:
            continue
        mo = RE_OPTION.match(t)
        man = RE_ANSWER.match(t)
        mex = RE_EXPL.match(t)
        if is_code and state in ('text', 'opt'):
            cur['code'].append(t)
        elif mo and state in ('text', 'opt'):
            cur['options'].append(f"{mo.group(1)}) {mo.group(2)}".strip())
            state = 'opt'
        elif man:
            cur['answer'] = man.group(1).upper()
            cur['answer_note'] = man.group(2)
            state = 'ans'
        elif mex:
            if mex.group(1).strip():
                cur['expl'].append(mex.group(1).strip())
            state = 'expl'
        elif state == 'text':
            cur['text'] = (cur['text'] + '\n' + t).strip()
        elif state == 'opt':
            if cur['options']:
                cur['options'][-1] += '\n' + t
        elif state == 'expl':
            cur['expl'].append(t)
    finalize(cur, out, default_lang)
    return out


def parse_unit(path, default_lang):
    doc, paras = load_paras(path)
    unit = None
    for t, _ in paras[:8]:
        m = re.search(r'Ünite\s*(\d)', t)
        if m:
            unit = f"{m.group(1)}. Ünite"
            break
    if not unit:
        m = re.search(r'Unite-(\d)', os.path.basename(path))
        if m:
            unit = f"{m.group(1)}. Ünite"

    hdr_idxs = [i for i, (t, _) in enumerate(paras) if t.startswith('Çoktan Seçmeli Sorular')]
    if not hdr_idxs:
        return []

    answers = {}
    for table in doc.tables:
        if not table.rows:
            continue
        hdr = [c.text.strip() for c in table.rows[0].cells]
        if hdr and hdr[0] == 'Soru' and 'Cevap' in hdr:
            for row in table.rows[1:]:
                cells = [c.text.strip() for c in row.cells]
                for j in range(0, len(cells) - 1, 2):
                    if cells[j].isdigit():
                        answers[int(cells[j])] = cells[j + 1].strip().upper()[:1]

    start = hdr_idxs[-1] + 1
    end = len(paras)
    for i in range(start, len(paras)):
        t = paras[i][0]
        if t.startswith('CEVAP ANAHTARI') or t.startswith('Not:'):
            end = i
            break

    out, cur, state, expect = [], None, None, 1

    def close(qobj):
        if qobj is None:
            return
        num = qobj.get('qnum')
        if num is not None and answers.get(num):
            qobj['answer'] = answers[num]
        finalize(qobj, out, default_lang)

    for t, is_code in paras[start:end]:
        mq = re.match(r'^(\d{1,3})[\.\)]\s+(.+)$', t, re.DOTALL)
        if mq and int(mq.group(1)) == expect and not RE_OPTION.match(t):
            close(cur)
            cur = new_q(text=mq.group(2).strip(), unit=unit)
            cur['qnum'] = int(mq.group(1))
            expect += 1
            state = 'text'
            continue
        if cur is None:
            continue
        mo = RE_OPTION.match(t)
        if is_code:
            cur['code'].append(t)
        elif mo and state in ('text', 'opt'):
            cur['options'].append(f"{mo.group(1)}) {mo.group(2)}".strip())
            state = 'opt'
        elif state == 'text':
            cur['text'] += '\n' + t
        elif state == 'opt':
            if cur['options']:
                cur['options'][-1] += '\n' + t
    close(cur)
    return out


def normalize_key(text):
    t = text.lower().replace('ı', 'i').replace('İ', 'i')
    return re.sub(r'\W+', '', t)[:160]


def main():
    all_courses = []
    total = 0
    for course in COURSES:
        cats = {'ornek': [], 'calisma': []}
        # Kategoriler KAYNAK dosyaya göre doldurulur; kullanıcı "ayrı ayrı" istediği için
        # ayıklama (dedup) yalnızca AYNI kategori içinde yapılır.
        seen = {'ornek': set(), 'calisma': set()}
        for rel_path, cat in course['files']:
            path = os.path.join(BASE, rel_path)
            if not os.path.exists(path):
                # Türkçe karakter varyantlarını dene
                alt = [f for f in os.listdir(os.path.dirname(path))
                       if f.lower().replace('ı', 'i').replace('ş', 's').replace('ğ', 'g')
                       .replace('ü', 'u').replace('ö', 'o').replace('ç', 'c')
                       == os.path.basename(rel_path).lower().replace('i', 'i')]
                if alt:
                    path = os.path.join(os.path.dirname(path), alt[0])
                else:
                    print(f'  !! Eksik dosya: {rel_path}')
                    continue
            fname = os.path.basename(path)
            try:
                if 'Unite' in fname and 'Ozet-ve-Sorular' in fname:
                    q_list = parse_unit(path, course['default_lang'])
                else:
                    q_list = parse_inline(path, course['default_lang'])
            except Exception as e:
                print(f'  !! Hata ({fname}): {e}')
                continue
            kept = 0
            for q in q_list:
                key = normalize_key(q['text'])
                if key in seen[cat]:
                    continue
                seen[cat].add(key)
                cats[cat].append(q)
                kept += 1
            total += kept
            print(f"  {course['name'][:22]:<24} {fname[:44]:<46} -> {kept} soru ({cat})")

        # Karşılıklı zenginleştirme: aynı soru iki kategoride de varsa (calisma kitapçığı
        # ünite sorularını açıklamalı biçimde tekrar eder), eksik açıklama/cevap/kod aktarılır.
        idx = {}
        for cat in ('ornek', 'calisma'):
            for q in cats[cat]:
                idx.setdefault(normalize_key(q['text']), []).append((cat, q))
        for holders in idx.values():
            if len(holders) < 2:
                continue
            rich = max(holders, key=lambda h: (len(h[1].get('explanation') or ''),
                                               1 if h[1].get('code') else 0))[1]
            for _, q in holders:
                if not q.get('explanation') and rich.get('explanation'):
                    q['explanation'] = rich['explanation']
                if not q.get('answer') and rich.get('answer'):
                    q['answer'] = rich['answer']
                if not q.get('code') and rich.get('code'):
                    q['code'] = rich['code']

        # Kalıcı ID'ler
        for cat in ('ornek', 'calisma'):
            for i, q in enumerate(cats[cat], 1):
                q['id'] = f"{course['id']}-{cat}-{i}"

        all_courses.append({
            'id': course['id'],
            'name': course['name'],
            'code': course['code'],
            'icon': course['icon'],
            'description': course['description'],
            'categories': {c: [{k: v for k, v in q.items() if k not in ('label', 'unit', 'qnum')}
                               for q in cats[c]] for c in ('ornek', 'calisma')},
        })

    out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data.js')
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write('/**\n * Ders Soru & Çözüm Bankası — Veri Dosyası\n')
        f.write(' * Bu dosya gen_data.py ile Word belgelerinden OTOMATİK üretilmiştir.\n')
        f.write(' * Yeni soru eklemek için Word dosyalarını güncelleyip betiği yeniden çalıştırın\n')
        f.write(' * ya da bu dosyadaki dizilere elle aynı formatta soru ekleyin.\n */\n\n')
        f.write('window.coursesData = ')
        f.write(json.dumps(all_courses, ensure_ascii=False, indent=1))
        f.write(';\n')

    print(f'\nTOPLAM {total} soru -> data.js')
    for c in all_courses:
        o, w = len(c['categories']['ornek']), len(c['categories']['calisma'])
        print(f"  {c['name']:<30} Örnek: {o:>4}   Çalışma: {w:>4}")


if __name__ == '__main__':
    main()
