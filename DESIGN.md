---
name: Mahallenin Genci
description: İstanbul sokak tabelası, metro hattı kodlaması ve yüksek erişilebilirlikli mahalle dayanışması tasarım sistemi
colors:
  mahalle-green: "#1f7a4d"
  mahalle-green-dark: "#165c3a"
  mahalle-green-soft: "#e2f1e7"
  terracotta-accent: "#b84a18"
  terracotta-ink: "#9a4318"
  terracotta-soft: "#fbe8de"
  enamel-plate: "#1d4a96"
  metro-red: "#a61c14"
  metro-red-wash: "#fde4e1"
  metro-green: "#0b6e3f"
  metro-green-wash: "#dff3e8"
  metro-amber: "#6e4b00"
  metro-amber-wash: "#fef2cc"
  metro-sky: "#214b75"
  metro-sky-wash: "#e3eff9"
  metro-clay: "#5c3d2a"
  metro-clay-wash: "#ece2d8"
  limestone-paper: "#f6f5f1"
  enamel-white: "#ffffff"
  courtyard-stone: "#eeece6"
  mortar-line: "#dedad0"
  graphite-ink: "#1b1d22"
  slate-muted: "#595750"
typography:
  display:
    fontFamily: "Lora Variable, Georgia, serif"
    fontSize: "2.125rem"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Archivo Variable, Segoe UI, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Archivo Variable, Segoe UI, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Archivo Variable, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  elder-body:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.375
  label:
    fontFamily: "Archivo Variable, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.02em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  2xl: "16px"
  3xl: "20px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "20px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.mahalle-green}"
    textColor: "{colors.enamel-white}"
    rounded: "{rounded.xl}"
    padding: "0px 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.mahalle-green-dark}"
  button-accent:
    backgroundColor: "{colors.terracotta-accent}"
    textColor: "{colors.enamel-white}"
    rounded: "{rounded.xl}"
    padding: "0px 20px"
    height: "48px"
  button-tint:
    backgroundColor: "{colors.mahalle-green-soft}"
    textColor: "{colors.mahalle-green-dark}"
    rounded: "{rounded.xl}"
    padding: "0px 20px"
    height: "48px"
  button-outline:
    backgroundColor: "{colors.enamel-white}"
    textColor: "{colors.graphite-ink}"
    rounded: "{rounded.xl}"
    padding: "0px 20px"
    height: "48px"
  card-surface:
    backgroundColor: "{colors.enamel-white}"
    textColor: "{colors.graphite-ink}"
    rounded: "{rounded.2xl}"
    padding: "16px"
---

# Design System: Mahallenin Genci

## Overview

**Creative North Star: "İstanbul Emaye Kapı Tabelası ve Mahalle Defteri"**

Mahallenin Genci'nin görsel sistemi, İstanbul'un apartman girişlerindeki mavi emaye kapı numarası plakalarından, metro ve vapur hatlarının renkli yönlendirme dilinden, bakkal/manav yazar kasa fişlerinden ve koçanlı esnaf kuponlarından beslenir. Tasarım ne soğuk bir hızlı-kurye uygulaması gibi davranır ne de jenerik krem-bej yapay zeka şablonlarına sığınır; kamusal güven ile mahalle sıcaklığını net, okunaklı ve dokunsal yüzeylerde birleştirir.

Üç farklı kullanıcı grubunun fiziksel sahnesi yoğunluğu belirler: 70+ yaş bireyin ekranı geniş boşluklu, dev dokunma hedefli ve yüksek kontrastlıdır; gencin saha ekranı harita odaklı ve tek elle taranabilir yoğunluktadır; uzaktaki ailenin ekranı ise zaman çizelgesi, canlı rota ve kasa fişi kanıtlarıyla yapılandırılmıştır. Mor-mavi neon geçişler, dekoratif cam bulanıklığı (glassmorphism) ve başlık üstü gereksiz küçük etiketler (eyebrow/kicker) kesin olarak reddedilir.

**Key Characteristics:**
- Kamusal güven veren emaye kapı mavisi ana aksiyon dili ve çift çerçeveli kapı kodu plakası (`Plate`)
- Beş hizmet kategorisini (İlaç, Pazar, Poşet, Dijital, Refakat) tek bakışta ayıran İstanbul metro hattı renk kodlaması
- Teslimat kanıtı için tırtıklı yazar kasa fişi (`.receipt`) ve esnaf ödülleri için çentikli bilet koçanı (`.ticket`)
- 65+ yaş ekranlarında `Atkinson Hyperlegible` ve en az 72px–208px dokunma hedefleri

## Colors

Palet, gün ışığında okunabilen sıcak kireçtaşı kağıt zeminler üzerine kurulu mahalle yeşili (`#1f7a4d`), yüksek kontrastlı sıcak kiremit vurgusu (`#b84a18`), yalnızca kapı plakasında kullanılan emaye mavisi (`#1d4a96`) ve beşli metro hattı semantiğinden oluşur.

### Primary
- **Mahalle Green (`#1f7a4d`)**: Ana eylem butonlarında, doğrulanmış e-Devlet rozetlerinde, aktif sekme göstergelerinde, harita esnaf pinlerinde ve genç kupon gövdesinde kullanılır.
- **Mahalle Green Dark (`#165c3a`)**: Birincil butonların üzerine gelindiğinde (hover/active) ve açık yeşil yüzeyler üzerindeki yüksek kontrastlı metinlerde kullanılır.
- **Mahalle Green Soft (`#e2f1e7`)**: İkincil vurgulu butonlarda (`tint`), KVKK bilgi şeritlerinde ve aktif navigasyon haplarında zemin olarak kullanılır.

### Secondary
- **Terracotta Accent (`#b84a18`)**: Hediye Görev çağrılarında, canlı bildirim noktalarında, klavye odak halkalarında ve haritadaki genç pininde kullanılır; beyaz metinle WCAG AA (>5.0:1) kontrastını doğrudan sağlar.
- **Terracotta Ink & Soft (`#9a4318` / `#fbe8de`)**: Hediye Görev ve kurumsal sosyal sorumluluk kartlarının sıcak kiremit-kağıt yüzeyini ve üzerindeki yüksek kontrastlı mürekkep metnini oluşturur.
- **Enamel Door Plate Blue (`#1d4a96`)**: Yalnızca İstanbul apartman kapı numarası tabelasını yansıtan `Plate` bileşeninde kullanılır.

### Tertiary
- **Metro Category Coding**: Her görev kategorisi kendi sabit hattına sahiptir — İlaç için **Metro Red**, Semt Pazarı ve Esnaf onayı için **Metro Green**, Refakat için **Metro Amber**, Ağır Poşet/Kargo için **Metro Clay** ve Dijital Destek için **Enamel Blue**.

### Neutral
- **Limestone Paper**: Tüm mobil ekranların göz yormayan ana zemin rengidir.
- **Enamel White**: Kartların, gruplu listelerin ve yazar kasa fişinin temiz yüzeyidir.
- **Courtyard Stone**: Masaüstü telefon çerçevesi dış zemini, form alanları ve ikincil çukur yüzeylerdir.
- **Mortar Line & Graphite Ink & Slate Muted**: İnce yapısal sınırları, birincil koyu mürekkep metni (>14:1 kontrast) ve ikincil açıklama metinlerini (>6:1 kontrast) taşır.

### Named Rules
**The Enamel Authority Rule.** Emaye mavisi bir ekranda yalnızca birincil eylemi, doğrulanmış güven işaretini veya resmi kapı plakasını temsil eder; dekoratif arka plan dolgusu olarak harcanmaz.

**The Metro Wayfinding Rule.** Görev kategorisi ikonları asla tek tip renge boyanmaz; her kategori her rolde aynı hat rengini, ikonu ve Türkçe etiketi birlikte taşır.

## Typography

**Display Font:** Lora Variable (Georgia serif yedekli)
**Body Font:** Archivo Variable (Segoe UI, Roboto yedekli; `wdth` değişken eksen destekli)
**Label/Mono Font:** Atkinson Hyperlegible (65+ yaş arayüzü ve kapı plakaları için) ve sistem `ui-monospace` (barkod ve kasa fişi için)

**Character:** Karşılama başlığındaki editoryal serif sıcaklığı, uygulama içindeki net grotesk (`Archivo`) işlevselliğiyle dengelenir; yaşlı ekranında ise harf ayrımları özel olarak tasarlanmış `Atkinson Hyperlegible` devreye girer.

### Hierarchy
- **Display** (600, 34px, 1.12 satır yüksekliği): Karşılama ekranı ana değer önerisinde kullanılır.
- **Headline** (700, 24px–32px, 1.15–1.2 satır yüksekliği, `-0.02em`): Ekran başlıklarında ve yaşlı onay sorularında kullanılır (`text-wrap: balance`).
- **Title** (700, 18px–22px, 1.25 satır yüksekliği): Bölüm başlıklarında (`SectionTitle`) ve mahalle turu özetlerinde kullanılır.
- **Body** (400–600, 15px–16px; yaşlı arayüzünde 20px–23px, 1.4–1.5 satır yüksekliği): Görev açıklamaları, esnaf ödülleri ve bilgilendirme metinlerinde kullanılır (`text-wrap: pretty`, `tabular-nums`).
- **Label** (600–700, 12px–13px): Durum rozetleri, mesafe/süre bilgileri ve alt sekme etiketlerinde kullanılır.

### Named Rules
**The Elder Legibility Rule.** `/yasli` rotasındaki hiçbir metin 16px altına inmez; kapı kodu ve konuşma durumu gibi kritik bilgiler `Atkinson Hyperlegible` ile yüksek kontrastta sunulur.

**The No-Kicker Rule.** Başlıkların üstüne küçük büyük-harf süs etiketleri (eyebrow/kicker) konulmaz; başlık kendi ağırlığıyla konuşur.

## Layout

Uygulama, mobil öncelikli `440px` maksimum genişlikli telefon sütunu (`Phone`) üzerine kuruludur. İç kenar boşlukları standart ekranlarda `16px–20px` (`px-4` / `px-5`), dikey bölüm aralıkları `20px–28px` (`gap-5` / `gap-7`) ritmindedir. Başlıkların üst boşluğu alt boşluğundan her zaman daha geniştir.

Jüri demosu (`/demo`), masaüstü ve projeksiyon ekranlarında (`1280px+`) 3 telefon çerçevesini (`Yaşlı`, `Genç`, `Aile`) kaydırma veya alt satıra düşme olmadan yan yana sığdıran esnek 3 sütunlu sahne düzeni kullanır. Defter tipi sayısal özetlerde etiket ile değer arasına noktalı kılavuz çizgi (`.leader`) yerleşir.

## Elevation & Depth

Yüzeyler varsayılan olarak düzdür ve derinlik öncelikle ton katmanlarıyla (`Limestone Paper` zemin üzerinde `Enamel White` kart ve `Courtyard Stone` iç kutu) sağlanır. Gölgeler yalnızca kart sınırını hafifçe ayırmak veya harita üzerinde yüzen kontrolleri yükseltmek için düşük opaklıklı ve dikey ofsetli olarak kullanılır.

### Shadow Vocabulary
- **Card Rest** (`box-shadow: 0 1px 2px rgb(27 29 34 / 0.05)`): Beyaz kartların ve gruplu listelerin kağıt zemin üzerindeki dingin duruşu.
- **Floating Control** (`box-shadow: 0 4px 16px -6px rgb(27 29 34 / 0.25)`): Harita üstü profil/tabela çubuğu, yaşlı ses düğmesi ve alttan açılan `Sheet` çekmeceleri.

### Named Rules
**The Tactile Press Rule.** Etkileşimli her buton ve kart basılma anında `1px` aşağı iner (`.press:active`); sahte kabartma veya sıfır bulanıklıklı karikatür gölgeler kullanılmaz.

## Shapes

Köşe dili kamusal tabela netliği ile elde tutulan telefon ergonomisi arasında dengelenmiştir: rozetler `6px`, emaye kapı plakası `7px` (iç çerçeve `5px`), standart butonlar `12px`, kartlar ve gruplu listeler `16px` yuvarlaklığa sahiptir.

İki özel fiziksel kesim imzası yalnızca gerçek işlev taşıdığı yerde kullanılır:
1. **Tırtıklı Fiş (`.receipt`):** Alt kenarı konik maskeyle testere dişli kesilmiş nakitsiz alışveriş ve teslimat kanıtı.
2. **Çentikli Kupon (`.ticket`):** Sağ koçan çizgisinde yarım daire zımba çentikleri taşıyan esnaf ödül bileti.

## Components

### Buttons
- **Shape:** Dengeli yuvarlatılmış dikdörtgen (`12px` radius; yaşlı `xl` butonlarında `16px`, küçük yardımcı aksiyonlarda tam hap).
- **Primary:** Mahalle yeşili (`#1f7a4d`) zemin, beyaz `600` ağırlıklı metin, `48px` (`md`) veya `56px` (`lg`) yükseklik.
- **Hover / Focus:** Üzerine gelindiğinde koyu mahalle yeşiline (`#165c3a`) geçer; klavye odağında `3px` kiremit dış halka (`outline-offset: 2px`) görünür.
- **Secondary / Ghost / Tertiary:** `tint` (açık yeşil zemin + koyu yeşil metin), `accent` (kiremit `#b84a18` zemin + beyaz metin), `soft` (taş grisi zemin) ve `outline` (beyaz zemin + harç çizgisi kenarlık).

### Chips
- **Style:** `6px` köşeli kompakt durum etiketleri (`Badge`), `12px` yarı-kalın yazı.
- **State:** `green` (esnaf/teslim onayı), `orange` (Hediye Görev), `rose` (uyarı/ilaç), `sky` (bilgi/dijital), `neutral` (ikincil bilgi).

### Cards / Containers
- **Corner Style:** `16px` (`rounded-2xl`) kart ve gruplu liste (`List`) kapsayıcıları.
- **Background:** `Enamel White` yüzey, `1px` `Mortar Line` kenarlık ve iç satırlarda ince yatay ayraç.
- **Shadow Strategy:** Yalnızca `Card Rest` mikro gölgesi; kart içinde ikinci bir gölgeli kart (nested card) kullanılmaz.
- **Internal Padding:** `16px` (`p-4`) standart, önemli çağrı kutularında `20px` (`p-5`).

### Inputs / Fields
- **Style:** `48px` yükseklik, kenarlıksız `Courtyard Stone` (`bg-sunken`) zemin, `12px–16px` köşe; barkod girişlerinde `monospace` takip aralığı.
- **Focus:** `2px` `Enamel Doorplate Blue` halka (`ring-primary`).

### Navigation
- **AppBar:** `56px` sabit üst çubuk, solda `44px` geri düğmesi, ortada tek satır başlık, hafif bulanık yarı saydam kağıt zemin.
- **Bottom Tab Bar (`YouthApp`):** 3 bölmeli sabit alt çubuk (`Keşfet`, `Turum`, `Cüzdan`), aktif sekmede açık emaye hap vurgusu ve aktif tur varken sinyal noktası.

### Enamel Door Plate (`Plate`)
İstanbul sokak ve kapı numarası tabelasını birebir yansıtan imza bileşendir: dışta `7px` köşeli emaye mavi gövde, içte `2px` beyaz çerçeve ve `Atkinson Hyperlegible` ile yazılmış geniş aralıklı kapı güvenlik kodu (`46px` yaşlı/teslim görünümü) veya mahalle tabelası (`12px` harita üstü görünümü).

## Do's and Don'ts

### Do:
- **Do** tüm etkileşimli hedefleri mobil kullanımda en az `44px`, yaşlı ekranında en az `72px` yüksekliğinde tut.
- **Do** sayısal verilerde, saatlerde, fiyatlarda ve kapı kodlarında `tabular-nums` ve `tr-TR` yerel biçimlendirmesini kullan.
- **Do** renkli zeminlerin (`accent-soft`, `primary-soft`) üzerindeki ikincil metinleri gri yerine o yüzeyin mürekkep tonundan (`accent-ink`, `primary-dark`) türet.
- **Do** `/havuz` ve `/esnaf` gibi gelir ve dayanışma ekranlarını hem karşılama sayfasından hem jüri demosundan tek tıkla erişilebilir kıl.

### Don't:
- **Don't** kart içine kart (`Card` içinde gölgeli `Card`) yerleştirme; iç gruplamayı `bg-sunken` kutular veya ince ayraç çizgileriyle çöz.
- **Don't** başlıkların üstüne dekoratif küçük etiket (kicker/eyebrow) veya anlamsız bölüm numaraları (`01 / 02`) ekleme.
- **Don't** ikon sistemi yerine emoji kullanma; tüm ikonları `lucide-react` veya tutarlı kontur kalınlığına sahip özel SVG olarak çiz.
- **Don't** işlevsiz (tıklandığında hiçbir geri bildirim vermeyen) buton bırakma.
