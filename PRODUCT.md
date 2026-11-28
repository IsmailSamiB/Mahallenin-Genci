# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Yaşlı Birey (65+ yaş):** Yalnız yaşayan veya günlük dış işlerinde desteğe ihtiyaç duyan mahalle sakinleri. Karmaşık formlar yerine tek bir büyük sesli komut düğmesiyle veya dev kategori kartlarıyla ilaç, semt pazarı, ağır poşet/kargo, dijital yardım (MHRS, e-Devlet, telefon ayarı) ve kısa refakat talebi açar. Maddi durumu kısıtlı olanlar Askıda Destek Havuzu üzerinden ücretsiz hizmet alır; kapıda nakit para alışverişi yapmaz.
2. **Uzaktaki Aile / Çocuk:** Farklı ilde veya ülkede yaşayan yetişkin çocuklar. Ebeveynleri adına haftalık rutin görevler ve tek kullanımlık sanal kart harcama limitleri tanımlar, canlı harita üzerinden gencin durumunu izler, teslimat fotoğrafını ve kasa fişini görür, memnun kaldığı genci "Mahallemin Genci" olarak sabitler.
3. **Mahalle Genci (18–25 yaş):** Kampüs ve öğrenci yurtları çevresindeki mahallelerde yaşayan üniversite öğrencileri ve gençler. e-Devlet barkodlu yerleşim yeri ve adli sicil doğrulamasını tamamladıktan sonra ders/iş aralarında yürüme mesafesindeki birleştirilmiş mahalle turlarını kabul eder; nakit gelir, destekçi mahalle esnafından ürün/kupon ödülleri ve burs/sosyal sorumluluk puanı kazanır.

## Product Purpose

Mahallenin Genci, hızlı market kuryelerinin çözemediği reçeteli ilaç, semt pazarı, ağır yük, dijital destek ve kısa refakat ihtiyaçlarını aynı mahallede yaşayan doğrulanmış gençlerle planlı yürüyüş turları halinde çözen yerel yaşam desteği platformudur. Yaşlı bireyin yerinde bağımsız ve güvenli yaşam kalitesini korurken uzaktaki ailenin kaygısını giderir ve gençlere mahalle içinde esnek gelir sağlar.

## Positioning

Standart hızlı teslimat uygulamaları yalnızca depodan paketli market ürünü taşır; gönüllülük dernekleri ise süreklilik ve gelir modeli sunamaz. Mahallenin Genci, aynı mahalledeki 3–4 talebi tek yürüyüş turunda birleştiren operasyon modeli, e-Devlet barkodlu ikametgah + adli sicil doğrulaması, sıfır nakit (tek kullanımlık limitli sanal kart), teslimat anında otomatik KVKK veri silme mekanizması ve Gümüş Ekonomi odaklı çok kanallı gelir modeliyle (Aile Bakım aboneliği, Askıda Destek KSS havuzu, mahalle esnafı ödül ağı, hedefli marka kuponları) ayrışır.

## Operating Context

- **Pilot sahalar:** Üniversite kampüsü ve yurt yoğunluğu yüksek İstanbul mahalleleri — Kadıköy (Caferağa · Moda / Marmara Üni. Göztepe), Beşiktaş (Etiler / Boğaziçi Üni. Kuzey Kampüs), Esenler (Davutpaşa / YTÜ Davutpaşa Kampüsü).
- **Fiziksel kullanım sahnesi:** Yaşlı birey ev ortamında tek elle ve çoğu zaman gözlük/işitme kısıtıyla ekranı kullanır; kapıda 4 haneli güvenlik kodunu gence sorar. Genç ise sokakta, güneş ışığı altında yürürken harita, durak sırası, sanal kart ödemesi ve kapıdan teslimat fotoğrafı adımlarını tek elle yürütür.
- **Değerlendirme bağlamı:** Fountain Hackathon 2026 ("Fountain of Life" — Sağlık, Erişilebilirlik, Yaşam Kalitesi) kapsamında hem tekil mobil görünümde hem de 3 rolün aynı anda canlı senkron çalıştığı jüri ekranında (`/demo`) deneyimlenir.

## Capabilities and Constraints

- **Stack:** React 19, Vite, TypeScript, Tailwind CSS v4, Zustand (`localStorage` + sekmeler/iframe'ler arası canlı `storage` senkronizasyonu), React Router (`HashRouter`), React Leaflet (OpenStreetMap), Radix Dialog, Sonner.
- **Sesli etkileşim:** Web Speech API tabanlı konuşma tanıma, kural tabanlı kategori sınıflandırma ve Türkçe sesli geri bildirim (Ahenk TTS ses dosyaları + `speechSynthesis` yedeği); mikrofon izni olmayan ortamlarda otomatik örnek konuşma güvencesi.
- **KVKK ve güvenlik kuralı:** Açık adres ve reçete detayları yalnızca görev aktifken gencin ekranında görünür; teslimat tamamlandığı anda (`piiCleared: true`) gencin görünümünden silinir.
- **Dil:** Tüm kullanıcı arayüzü, sesli geri bildirimler ve para/tarih biçimlendirmeleri (`tr-TR`) Türkçedir.
- **Kapsam sınırı:** Demo verileri temsilidir; e-Devlet barkod kontrolü, tek kullanımlık sanal kart ve kurumsal CSR paket talepleri istemci tarafında simüle edilir.

## Brand Commitments

- **Marka adı:** Mahallenin Genci
- **Ses tonu:** Saygılı, net, komşuluk sıcaklığı taşıyan ama abartılı duygusallıktan ve bürokratik dilden uzak Türkçe ("Ayşe Hanım", "Kapıyı açmadan bu kodu sorun", "Sizin için ücretsiz").
- **Görsel kimlik çıpası:** İstanbul'un kamusal sokak hafızası — mavi emaye kapı ve sokak numarası plakaları (`Plate`), metro hattı renk kodları, tırtıklı yazar kasa fişi (`.receipt`) ve çentikli esnaf kupon koçanı (`.ticket`).

## Evidence on Hand

- 3 pilot mahalle, 7 yaşlı profili, 3 genç profili, 10 mahalle esnafı ve 5 sponsor/esnaf kuponu içeren gerçekçi İstanbul tohum verisi (`src/data/seed.ts`).
- Türkçe sesli onay ve durum kayıtları (`public/audio/`, Ahenk TTS CC BY 4.0).
- Yan yana 3 rolü (`#/yasli`, `#/genc`, `#/aile`) aynı `localStorage` üzerinden gerçek zamanlı senkron gösteren canlı jüri demosu (`src/pages/Demo.tsx`).
- Gerçek müşteri referansı, ticari anlaşma veya resmi belediye protokolü henüz yoktur; demo verisi açıkça temsili olarak etiketlenir.

## Product Principles

1. **Yaşlıya sıfır bilişsel ve finansal sürtünme:** Yaşlı birey form doldurmaz, fiyat hesaplamaz ve kapıda cüzdan çıkarmaz.
2. **Güven sözle değil mekanizmayla kurulur:** e-Devlet ikametgah + adli sicil kontrolü, 4 haneli kapı kodu, sanal kart limiti ve teslimatta silinen açık adres arayüzün görünür parçalarıdır.
3. **Hayır işi değil, adil yerel ekonomi:** İhtiyaç sahibi yaşlı ücretsiz destek alırken bile işi yapan genç ücretini Askıda Destek Havuzu'ndan eksiksiz alır; mahalle esnafı görünürlük karşılığında genci ödüllendirir.
4. **Tek yürüyüşte çoklu etki:** Dağınık tekil kurye çağrıları yerine aynı sokaktaki işler planlı mahalle turlarında birleştirilir.

## Accessibility & Inclusion

- **65+ yaş okunabilirlik standardı:** Yaşlı arayüzünde (`ElderApp`) `Atkinson Hyperlegible` yazı tipi, en az `20px` gövde metni, `72px–84px` ana aksiyon yüksekliği ve `208px` sesli komut hedefi zorunludur.
- **Kontrast ve çoklu ipucu:** Gövde metinlerinde ve butonlarda en az WCAG AA (`4.5:1`) kontrast sağlanır; kategori ve durum ayrımları hiçbir zaman yalnızca renkle iletilmez, her zaman ikon ve açık Türkçe etiketle desteklenir.
- **Hareket hassasiyeti:** `prefers-reduced-motion: reduce` açıkken dalga ve giriş animasyonları devre dışı bırakılır.
