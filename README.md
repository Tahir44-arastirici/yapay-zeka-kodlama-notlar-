# 📚 Ders Soru & Çözüm Bankası

1. Yarı Yıl derslerine ait **1.627 soru ve açıklamalı çözüm** içeren, tamamen istemci taraflı (sunucusuz) bir soru bankası web uygulaması.

> Teknoloji: **HTML5 + CSS3 + Vanilla JavaScript** — kurulum, derleme veya framework gerekmez.

## ✨ Özellikler

- 📖 **5 ders**: Python İle Programlama · Algoritmalar · Veri Yapıları · Yapay Zeka İçin Matematik · Yapay Zekaya Giriş
- 🗂️ Her derste iki kategori: **Örnek Sorular** ve **Çalışma Soruları** (sayaçlı filtrelerle ayrı ayrı listelenir)
- 🔍 Türkçe uyumlu **canlı arama** (soru metni, şıklar, açıklamalar ve kod bloklarında)
- 🪗 Akordeon çözümler: açtığınızda **doğru şık yeşille vurgulanır** + açıklamalı çözüm gösterilir
- 🧩 Kod bloklarında **sözdizimi renklendirme** (Prism.js) ve tek tıkla **"Kodu Kopyala"**
- 🌙 Açık / koyu tema (tercih `localStorage`'da saklanır)
- 📱 Tam responsive, erişilebilir (klavye + ARIA) ve sayfalı liste (performanslı)

## 🚀 Kullanım

`index.html` dosyasını tarayıcıda açmanız yeterlidir — sunucu gerekmez.

GitHub Pages üzerinde yayınlandığında site adresi şu biçimde olur:
`https://<kullanici-adi>.github.io/<repo-adi>/`

> Not: İnternet bağlantısı yalnızca kod renklendirme (Prism.js CDN) için gereklidir; bağlantı yoksa site yine çalışır, kodlar düz metin görünür.

## 📁 Dosya Yapısı

| Dosya | Görevi |
|---|---|
| `index.html` | Sayfa yapısı |
| `styles.css` | Temalar ve tüm stiller (bağımlılıksız saf CSS) |
| `app.js` | Uygulama mantığı (sekmeler, filtre, arama, akordeon, tema, kopyalama) |
| `data.js` | **Tüm sorular** (`window.coursesData`) — 1.627 soru |
| `gen_data.py` | Soruları Word belgelerinden üreten betik (aşağıya bakın) |

## 📝 Soru Verisini Güncelleme

Sorular `1.Yarı Yıl` klasöründeki Word belgelerinden (`*.docx`) otomatik çıkarılır:

```bash
python -X utf8 gen_data.py
```

Betik, `1.Yarı Yıl` klasörünü önce kendi klasöründe, bulamazsa **bir üst klasörde** arar.
Yeni soru eklemenin iki yolu vardır:

1. Word belgesine soru ekleyip betiği yeniden çalıştırın (önerilen), veya
2. `data.js` içindeki ilgili dersin `ornek` / `calisma` dizisine aynı formatta elle ekleyin:

```js
{
  id: "ders-kategori-siraNo",
  text: "Soru metni",
  options: ["A) şık", "B) şık", "C) şık", "D) şık", "E) şık"],
  answer: "A",
  explanation: "Açıklamalı çözüm",
  code: { language: "python", content: "print('merhaba')" }, // istege bağlı
  tags: ["Ünite", "Konu"]
}
```

## 📊 İçerik Özeti

| Ders | Örnek Sorular | Çalışma Soruları |
|---|---:|---:|
| Python İle Programlama | 170 | 160 |
| Algoritmalar | 179 | 160 |
| Veri Yapıları | 160 | 160 |
| Yapay Zeka İçin Matematik | 159 | 159 |
| Yapay Zekaya Giriş | 160 | 160 |
| **Toplam** | **828** | **799** |
