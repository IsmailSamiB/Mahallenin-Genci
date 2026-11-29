# Mahallenin Genci

**Mahallenin genci, kapınızda.** Yalnız yaşayan büyüklerin günlük dış işlerini, aynı mahallede yaşayan doğrulanmış üniversitelilerle buluşturan tıklanabilir bir prototip. Fountain Hackathon 2026 için geliştirildi.

## Üç rol

| Rol | Ne yapar |
|---|---|
| **Yaşlı** | Sesle ya da tek dokunuşla ister: ilaç, pazar, ağır poşet, telefon yardımı, refakat. Kapıda gencin yüzünü görür, kodu sorar. |
| **Mahalle genci** | Yürüme mesafesindeki işleri tek turda alır, teslim eder, kazanır. |
| **Uzaktaki aile** | Canlı haritada izler, fişi görür, rutin görev kurar, adına talep açar. |

## Çalıştırma

Node.js gerekir.

```bash
npm install
```

```bash
npm run dev
```

Tarayıcıda `http://localhost:5173` adresi açılır. Derleme için `npm run build`.

## Demo sayfası

`/#/demo` üç telefonu yan yana gösterir ve 12 adımlık hikâyeyi klavyeyle ilerletir. Yerel bir simülasyondur, sunucu kullanmaz.

| Tuş | İşlev |
|---|---|
| → / boşluk | İleri |
| ← | Geri |
| Home | Başa dön |
| 1 / 2 / 3 | Pilot mahalle seçimi |
| F | Sunum seçeneklerini göster ya da gizle |

## Güven ve gizlilik

- Genç kaydı: kimlik, selfie, yerleşim yeri ve adli sicil adımları.
- Üç güven seviyesi: **Kapı Komşusu → Mahalle Eli → Evin Torunu**. Yeni genç eve girmez.
- Kapıda "Gelen kişi bu mu?" sorusu; farklı biri gelirse hesap kapanır.
- Açık adres ve reçete yalnızca görev sırasında görünür, teslimatta silinir.
- Nakit yok.

## Ücretler (pilot önerisi)

- Görev başı ₺150–300. Turun ilk işinde gence %85, aynı turdaki ek işlerde %70.
- Aile paketleri: Komşu (3 görev, ₺550), Aile Bakım (5 görev, ₺900), Gözün Arkada Kalmasın (8 görev, ₺1.400).

## Gerçek olan, simülasyon olan

| Gerçekten çalışan | Simülasyon / henüz yok |
|---|---|
| Üç rolün akışı ve canlı güncellenmesi | Kimlik çipi okuma, yüz eşleştirme, e-Devlet doğrulaması |
| Sesle talep ve kategori anlama (kural tabanlı) | Ödeme ve sanal kart |
| Harita, tur sıralama, güven seviyeleri | Gerçek konum takibi ve bildirimler |
| Cihazlar arası senkron (Firebase Firestore, tek demo odası) | Giriş ve kullanıcı yetkilendirme |

**Ses tanıma:** Chrome ve Edge tarayıcının kendi servisini kullanır (ses sağlayıcının sunucusuna gider). Brave'de cihaz içinde Whisper çalışır.

**Senkron:** Asıl uygulama Firestore'daki tek demo odasına yazar; kural 31 Aralık 2026'da kapanır. Giriş olmadığı için **gerçek kişisel veri girmeyin**.

## Teknolojiler

React, TypeScript, Vite, Tailwind CSS, Zustand, Leaflet, Firebase Firestore, Transformers.js (Whisper).

## Klasörler

| Klasör | İçerik |
|---|---|
| `src/roles/` | Yaşlı, genç ve aile ekranları |
| `src/pages/` | Açılış, demo, profil ve diğer sayfalar |
| `src/store/` | Uygulama durumu |
| `src/lib/` | Ses, güven seviyeleri, rota, senkron |
| `sunum/` | Jüri sunumu |
| `tanitim/` | 30 saniyelik tanıtım videosu |
| `firebase/` | Veritabanı erişim kuralı |

## Kaynaklar

- Harita ve mahalle sınırları: © OpenStreetMap katkıcıları (ODbL).
- Sunumdaki nüfus verileri: TÜİK, İstatistiklerle Yaşlılar 2025 ve Türkiye Yaşlı Profili Araştırması 2023.
