# Antigravity'ye yapıştırılacak istem: "Askıda Destek & Destekçi Esnaf" sayfası

Aşağıdaki metnin tamamını Antigravity'ye yapıştırın. Çıkan dosyayı Claude'a gösterin, Claude projeye bağlar.

---

`mahallenin-genci` adlı React 19 + Vite + TypeScript + Tailwind CSS v4 projesine **tek bir yeni dosya** ekle: `src/pages/Pool.tsx`. Başka hiçbir dosyayı değiştirme, yeni paket kurma.

**Amaç:** Jüriye gelir modelini gösteren bir sayfa. Askıda Destek Havuzu (bireysel ve kurumsal bağışçılar, ihtiyaç sahibi yaşlı ödeme yapmaz) ile mahalle esnafının gençlere verdiği ödüller.

**Kullanılabilecek kodlar (bunları import et, yeniden yazma):**
- `import { useApp } from "@/store/useApp";` → `useApp((s) => s.pool)` şunu döner: `{ balance: number; served: number; donors: number }`. `useApp((s) => s.donate)` ise `(tasks: number) => void` döner. `useApp((s) => s.neighborhoodId)` aktif mahalle id'sidir.
- `import { MERCHANTS, NEIGHBORHOODS } from "@/data/seed";` → Merchant alanları: `{ id, neighborhoodId, name, kind, offer, supporter }`.
- `import { Button } from "@/components/ui/button";` → variant değerleri: `brick | tea | ink | outline | mustard`. size değerleri: `sm | md | lg`.
- `import { Card, Badge } from "@/components/ui/card";` → Badge tone değerleri: `ink | tea | brick | mustard`.
- `import { Logo } from "@/components/Logo";`
- İkonlar için yalnızca `lucide-react`. Emoji kullanma.

**Tasarım kuralları ("Sıcak mahalle" kimliği):**
- Renk olarak sadece şu Tailwind sınıfları: `bg-paper`, `bg-paper-2`, `bg-card`, `border-line`, `text-ink`, `text-ink-soft`, `bg-brick`, `text-brick`, `bg-tea`, `bg-tea-soft`, `text-tea-dark`, `bg-mustard`, `bg-mustard-soft`.
- Başlıklarda `font-display` (Fraunces serif), metinde varsayılan font.
- Mobil genişlik: kök kapsayıcıda `mx-auto max-w-[440px] min-h-dvh px-5 py-6`.
- Mor/mavi gradient, glassmorphism ve gölgeli neon efekt kullanma. Düz renk ve ince çizgilerle çalış.
- En az 44px dokunma alanı. Metin kontrastı en az 4.5:1.

**Sayfa içeriği (yukarıdan aşağı):**
1. `Logo` ve "Askıda Destek" başlığı. Altında tek cümle: "Bir görev askıya bırakın, mahallenizdeki bir yaşlı ücretsiz destek alsın."
2. Üç sayı kartı: havuzdaki görev sayısı (`pool.balance`), verilen destek (`pool.served`), destekçi sayısı (`pool.donors`). Sayıları `toLocaleString("tr-TR")` ile yaz.
3. Bağış butonları: 1 görev (₺100), 5 görev (₺450), 20 görev (kurumsal, ₺1.600). Her biri `donate(n)` çağırsın.
4. "Nasıl çalışır?" bölümü, 3 adım: Bağışçı öder → Genç işi yapar ve havuzdan ücretini eksiksiz alır → Yaşlı ödeme yapmaz.
5. "Destekçi esnaf" listesi: aktif mahallenin `MERCHANTS` kayıtlarından `supporter` olanlar. Her kartta isim, tür ve gence verilen ödül (`offer`, boşsa "Görünürlük ortağı") yazsın.
6. Kurumsal CSR kutusu: "Şirketiniz için ön ödemeli görev paketleri" ve "İletişime geç" butonu (sadece görsel, işlevsiz).

Dosya `export default function Pool()` bileşenini dışa aktarsın. Tüm metinler Türkçe olsun.
