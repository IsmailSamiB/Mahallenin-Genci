/**
 * Animasyonlu İstanbul mahalle sahnesi:
 * Cumbalı ahşap ev, sardunyalı apartman, tenteli mahalle manavı, rüzgarda salınan çınar,
 * kanat çırpıp süzülen gerçekçi İstanbul martıları, kuyruk sallayan sarman kedi
 * ve bastonlu yaşlı komşusuna pazar/ilaç çantasını uzatan sırt çantalı üniversiteli genç.
 */
export function StreetArt({ className }: { className?: string }) {
  const ink = "#1B1D22";

  return (
    <svg
      viewBox="0 0 400 206"
      className={className}
      role="img"
      aria-label="İstanbul sokağında sırt çantalı bir genç, bastonlu yaşlı komşusuna pazar ve ilaç çantasını uzatıyor; gökyüzünde martılar kanat çırparak süzülüyor"
    >
      <defs>
        <linearGradient id="mg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E4EFE9" stopOpacity="0.9" />
          <stop offset="68%" stopColor="#F6F5F1" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F6F5F1" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="mg-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FCE4D2" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#FCE4D2" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FCE4D2" stopOpacity="0" />
        </radialGradient>

        <clipPath id="mg-frame">
          <rect x="0" y="0" width="400" height="206" rx="16" />
        </clipPath>

        {/* Gerçekçi 3/4 perspektif martı şablonu (sağa doğru uçuş: arka kanat + gövde + ön kanat) */}
        <g id="mg-gull-body">
          {/* Kuyruk ve aerodinamik gövde */}
          <path
            d="M-8.5 1.4 L-5.2 0.2 C-1.8 -0.9, 2.8 -0.9, 5.8 0.2 C6.9 0.6, 6.6 1.9, 4.8 2.2 C1.4 2.7, -3.2 2.4, -8.5 1.4 Z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          {/* Gaga ve göz */}
          <path d="M5.8 0.5 L8.6 1.1 L5.7 1.6 Z" fill="#D9622B" />
          <circle cx="4.3" cy="0.7" r="0.55" fill={ink} />
        </g>
      </defs>

      <g clipPath="url(#mg-frame)">
        {/* 1. GÖKYÜZÜ VE GÜNEŞ */}
        <rect x="0" y="0" width="400" height="180" fill="url(#mg-sky)" />
        <g className="mg-sun">
          <circle cx="340" cy="36" r="34" fill="url(#mg-sun)" />
          <circle cx="340" cy="36" r="13.5" fill="#FAD8BE" />
        </g>

        {/* Arka plan uzak mahalle ufku (açık ve ferah — insan başlarının arkası temiz bırakıldı) */}
        <path
          d="M0 178 V138 H18 V124 H44 V142 H94 V128 L112 116 L130 128 V152 H164 V158 H274 V134 H316 V120 L334 108 L352 120 V138 H400 V178 Z"
          fill="#E7E3D8"
          opacity="0.6"
        />

        {/* Süzülen bulutlar */}
        <g className="mg-cloud-slow" opacity="0.9">
          <path
            d="M36 39 C36 32 42 27 49 28 C53 21 65 20 70 28 C77 27 83 33 82 39 Z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </g>
        <g className="mg-cloud-fast" opacity="0.75">
          <path
            d="M224 25 C224 20 229 16 235 17 C238 12 247 12 251 17 C256 16 260 20 259 25 Z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
        </g>

        {/* 2. KANAT ÇIRPIP SÜZÜLEN İSTANBUL MARTILARI */}
        {/* Martı 1: Ön plan, büyük */}
        <g className="mg-bird-1">
          <g className="mg-bird-glide-1">
            <g transform="scale(1.05)">
              <path
                className="mg-wing-far-1"
                d="M0.5 0.2 C-1.5 -5.5, -5.5 -9.5, -11.5 -10.5 C-9.5 -6, -6.5 -2.2, -2.5 0.6 Z"
                fill="#E4E9EC"
                stroke={ink}
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              <use href="#mg-gull-body" />
              <path
                className="mg-wing-near-1"
                d="M1.2 0.8 C-0.8 -6.5, -5.2 -11.5, -12.8 -12.5 C-11.2 -7.2, -7.8 -2.2, -3.2 1.3 Z"
                fill="#FFFFFF"
                stroke={ink}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* Martı 2: Orta plan */}
        <g className="mg-bird-2">
          <g className="mg-bird-glide-2">
            <g transform="scale(0.78)">
              <path
                className="mg-wing-far-2"
                d="M0.5 0.2 C-1.5 -5.5, -5.5 -9.5, -11.5 -10.5 C-9.5 -6, -6.5 -2.2, -2.5 0.6 Z"
                fill="#E4E9EC"
                stroke={ink}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <use href="#mg-gull-body" />
              <path
                className="mg-wing-near-2"
                d="M1.2 0.8 C-0.8 -6.5, -5.2 -11.5, -12.8 -12.5 C-11.2 -7.2, -7.8 -2.2, -3.2 1.3 Z"
                fill="#FFFFFF"
                stroke={ink}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* Martı 3: Uzak plan, yüksekte süzülen */}
        <g className="mg-bird-3">
          <g className="mg-bird-glide-3">
            <g transform="scale(0.58)">
              <path
                className="mg-wing-far-3"
                d="M0.5 0.2 C-1.5 -5.5, -5.5 -9.5, -11.5 -10.5 C-9.5 -6, -6.5 -2.2, -2.5 0.6 Z"
                fill="#E4E9EC"
                stroke={ink}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <use href="#mg-gull-body" />
              <path
                className="mg-wing-near-3"
                d="M1.2 0.8 C-0.8 -6.5, -5.2 -11.5, -12.8 -12.5 C-11.2 -7.2, -7.8 -2.2, -3.2 1.3 Z"
                fill="#FFFFFF"
                stroke={ink}
                strokeWidth="1.45"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* 3. MİMARİ KATMAN: Apartman, Cumbalı Ev, Çınar ve Esnaf */}
        {/* Sol: Moda Apartmanı + Sardunyalı Balkon */}
        <g>
          <rect x="12" y="56" width="64" height="122" rx="2" fill="#EAE5DA" stroke={ink} strokeWidth="1.5" />
          <rect x="8" y="52" width="72" height="4.5" rx="1.5" fill="#D5CEC0" stroke={ink} strokeWidth="1.4" />
          {[67, 96, 125].map((wy, idx) => (
            <g key={wy}>
              <rect x="21" y={wy} width="17" height="20" rx="1.5" fill={idx === 1 ? "#FFF5DB" : "#FFFFFF"} stroke={ink} strokeWidth="1.3" />
              <line x1="29.5" y1={wy} x2="29.5" y2={wy + 20} stroke={ink} strokeWidth="1" />
              <rect x="49" y={wy} width="17" height="20" rx="1.5" fill={idx === 0 ? "#FFF5DB" : "#FFFFFF"} stroke={ink} strokeWidth="1.3" />
              <line x1="57.5" y1={wy} x2="57.5" y2={wy + 20} stroke={ink} strokeWidth="1" />
            </g>
          ))}
          {/* Ferforje balkon + sardunya saksısı */}
          <path d="M47 109 H68 M47 116 H68 M51 109 V116 M57.5 109 V116 M64 109 V116" stroke={ink} strokeWidth="1.2" />
          <rect x="20" y="85" width="19" height="4" rx="1" fill="#C86D44" stroke={ink} strokeWidth="1.1" />
          <circle cx="25" cy="83.5" r="2.2" fill="#D9622B" />
          <circle cx="30" cy="83" r="2.4" fill="#1F7A4D" />
          <circle cx="34.5" cy="83.5" r="2.1" fill="#D9622B" />
          {/* Apartman kapısı */}
          <rect x="34" y="153" width="20" height="25" rx="1.5" fill="#CFC7B8" stroke={ink} strokeWidth="1.4" />
          <rect x="38" y="157" width="12" height="16" fill="#FFF8E8" stroke={ink} strokeWidth="1.1" />
        </g>

        {/* Orta-Sol: Tarihi Cumbalı Ahşap Ev */}
        <g>
          <path d="M84 178 V86 L124 57 L164 86 V178 Z" fill="#EFE2D3" stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M79 89 L124 55 L169 89" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="115" y="70" width="18" height="13" rx="1.5" fill="#FFFFFF" stroke={ink} strokeWidth="1.3" />
          {/* Cumba çıkması ve payandalar */}
          <rect x="92" y="96" width="64" height="32" rx="2" fill="#FAF5EE" stroke={ink} strokeWidth="1.45" />
          <path d="M92 128 L99 135 H149 L156 128" fill="#DECFC0" stroke={ink} strokeWidth="1.35" strokeLinejoin="round" />
          <rect x="98" y="101" width="14" height="22" fill="#FFFFFF" stroke={ink} strokeWidth="1.2" />
          <rect x="117" y="101" width="14" height="22" fill="#FFF6DF" stroke={ink} strokeWidth="1.2" />
          <rect x="136" y="101" width="14" height="22" fill="#FFFFFF" stroke={ink} strokeWidth="1.2" />
          {/* Ahşap ev kapısı */}
          <rect x="111" y="146" width="26" height="32" rx="2" fill="#8B5A3C" stroke={ink} strokeWidth="1.5" />
          <rect x="116" y="151" width="16" height="11" rx="1" fill="#FFF6DF" stroke={ink} strokeWidth="1.15" />
          <circle cx="132.5" cy="164" r="1.3" fill="#FAF5EE" />
          <rect x="107" y="175" width="34" height="3" fill="#D5CEC0" stroke={ink} strokeWidth="1.2" />
        </g>

        {/* Sağ-Orta: Rüzgarda salınan Mahalle Çınarı (insan silüetlerinin arkasını kapatmayacak konumda) */}
        <g>
          <path
            d="M276 178 C276 155 277 134 275 114 M276 132 L263 118 M276 125 L289 113"
            fill="none"
            stroke="#5D4234"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g className="mg-tree-canopy">
            <path
              d="M242 103 C235 88 246 70 262 72 C268 57 292 56 299 71 C314 70 322 89 313 103 C317 114 305 123 292 119 C283 126 265 126 258 118 C245 121 236 113 242 103 Z"
              fill="#CCE6D6"
              stroke={ink}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M254 91 C260 83 271 82 278 88 M286 84 C293 80 302 85 304 92"
              fill="none"
              stroke="#1F7A4D"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.65"
            />
          </g>
        </g>

        {/* Sağ: Tenteli Mahalle Esnafı (Manav & Fırın) */}
        <g>
          <rect x="304" y="108" width="84" height="70" rx="2" fill="#F3EFE6" stroke={ink} strokeWidth="1.5" />
          <path d="M299 110 L346 82 L393 110 Z" fill="#E2D8C8" stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
          {/* Yeşil-beyaz esnaf tentesi */}
          <path d="M300 123 H392 L396 135 H296 Z" fill="#1F7A4D" stroke={ink} strokeWidth="1.45" strokeLinejoin="round" />
          <path d="M316 123 L314 135 M331 123 L331 135 M346 123 L346 135 M361 123 L361 135 M376 123 L378 135" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.88" />
          <rect x="312" y="142" width="38" height="21" rx="1.5" fill="#FFF7E2" stroke={ink} strokeWidth="1.35" />
          <rect x="358" y="142" width="20" height="36" rx="1.5" fill="#DAE8E0" stroke={ink} strokeWidth="1.35" />
          {/* Taze meyve kasası */}
          <circle cx="319" cy="168" r="3.8" fill="#D9622B" stroke={ink} strokeWidth="1.15" />
          <circle cx="326.5" cy="168" r="3.8" fill="#D9622B" stroke={ink} strokeWidth="1.15" />
          <circle cx="334" cy="168" r="3.8" fill="#1F7A4D" stroke={ink} strokeWidth="1.15" />
          <path d="M313 169 H340 L337.5 178 H315.5 Z" fill="#C9A27B" stroke={ink} strokeWidth="1.25" strokeLinejoin="round" />
        </g>

        {/* 4. ÖN PLAN ODAK: Doğal Oranlı, Anlaşılır İnsan Silüetleri (Açık avlu önünde tam netlik) */}
        {/* Zemin gölgeleri */}
        <ellipse cx="187" cy="178.5" rx="17" ry="2.6" fill={ink} opacity="0.12" />
        <ellipse cx="242" cy="178.5" rx="19" ry="2.8" fill={ink} opacity="0.12" />

        {/* SOL FİGÜR: Yaşlı Teyze (topuzlu gümüş saç, yüz profili, gözlük, şal/hırka, maksi etek, yürüyüş bastonu ve uzanan el) */}
        <g className="mg-elder">
          {/* Ayakkabılar ve bilekler */}
          <path d="M180 168 L179 175 H187 C187 172.5 184.5 171 182 170.5 L182.5 168 Z" fill="#2A2E35" stroke={ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M189 168 L188.5 175 H197 C197 172.5 194.5 171 191.5 170.5 L191.5 168 Z" fill="#1B1D22" stroke={ink} strokeWidth="1.2" strokeLinejoin="round" />

          {/* Pileli uzun etek */}
          <path
            d="M176 140 C175 151 173.5 161 173 170 H198 C197.5 160 196 150 194 140 Z"
            fill="#3E5060"
            stroke={ink}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M181 146 L179.5 169 M188 146 L188.5 169" stroke={ink} strokeWidth="1" opacity="0.45" strokeLinecap="round" />

          {/* Boyun ve gerçekçi yüz profili (alın, burun, çene) */}
          <path
            d="M183 108 C188.5 108 192.5 111.2 193 115.2 L194.8 117.6 C195.2 118.2 194.6 118.8 193.6 119 C193.5 121.6 191.6 123.4 188.6 123.6 L187.5 127.5 H181.5 L181.8 122.5 C179.2 120.8 178.5 117.2 179.5 113.5 C180.2 110.2 181.5 108 183 108 Z"
            fill="#F4D3BC"
            stroke={ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Gümüş saç ve ense topuzu */}
          <circle cx="176.2" cy="115.5" r="4.8" fill="#DCD9D0" stroke={ink} strokeWidth="1.4" />
          <path
            d="M178 117 C177 110.5 181.5 106.2 187.5 106.8 C191.5 107.2 193.8 109.6 193.5 112.2 C190.2 110.8 186.2 111.5 183.8 114.5 C182 116.8 180.2 118.2 178 117 Z"
            fill="#E5E2DA"
            stroke={ink}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          {/* Gözlük ve tebessüm */}
          <circle cx="190.8" cy="116.2" r="1.8" fill="none" stroke={ink} strokeWidth="1.05" />
          <line x1="186.5" y1="115.8" x2="189" y2="116" stroke={ink} strokeWidth="1" />
          <path d="M190.8 120.6 Q192.2 121.2 193 120.4" fill="none" stroke={ink} strokeWidth="1" strokeLinecap="round" />

          {/* Hırka gövdesi ve omuz şalı */}
          <path
            d="M177.5 125.5 C181 123.5 188.5 123.8 191.5 127 C194.2 131 195.2 137.5 195.5 144 H174.5 C174.5 137 175.2 129.5 177.5 125.5 Z"
            fill="#D9622B"
            stroke={ink}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          {/* Omuz şalı kıvrımı */}
          <path
            d="M176.5 126 C181.5 124.2 188.5 125 192.2 129.2 C188.8 133.8 181.5 134.8 175.5 132.2 Z"
            fill="#F7E8DA"
            stroke={ink}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />

          {/* Sağ kol: Gence doğru sıcak karşılama hareketi */}
          <path
            d="M187 130.5 C191.5 134.5 196.5 136.5 203.5 134.8"
            fill="none"
            stroke={ink}
            strokeWidth="6.4"
            strokeLinecap="round"
          />
          <path
            d="M187 130.5 C191.5 134.5 196.5 136.5 203.5 134.8"
            fill="none"
            stroke="#D9622B"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path
            d="M203.5 134.8 C205.8 133.8 208 134.2 208.4 135.6 C208.6 136.9 206.5 137.6 204 136.8 Z"
            fill="#F4D3BC"
            stroke={ink}
            strokeWidth="1.2"
          />

          {/* Sol kol ve kıvrımlı ahşap baston */}
          <path d="M181 131.5 L186.5 144.5" fill="none" stroke={ink} strokeWidth="5.8" strokeLinecap="round" />
          <path d="M181 131.5 L186.5 144.5" fill="none" stroke="#C55420" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="187.2" cy="146" r="2.2" fill="#F4D3BC" stroke={ink} strokeWidth="1.2" />
          <path
            d="M185 146.2 C185 143.4 189.4 143.4 189.4 146.6 L191.8 178"
            fill="none"
            stroke="#633D1E"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </g>

        {/* SAĞ FİGÜR: Üniversiteli Genç (doğal yürüyüş duruşu, sırt çantası, ceket, pantolon, sneaker ve uzatılan pazar/eczane çantası) */}
        <g>
          {/* Sırt çantası */}
          <path
            d="M245 113 H253.5 C257.2 113 259.5 115.6 259.5 119.2 V135.5 C259.5 138.8 257.2 141 253.8 141 H245 Z"
            fill="#D9622B"
            stroke={ink}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <rect x="251" y="121" width="6" height="11.5" rx="1.5" fill="#FBE8DE" stroke={ink} strokeWidth="1.15" />

          {/* Arka bacak ve ön bacak (anatomik diz/bilek daralması) */}
          <path
            d="M242 142 L246.5 158 L249.5 173 H244 L239.5 158 L236.5 142 Z"
            fill="#1D2832"
            stroke={ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M234.5 142 L231 158 L228.5 173 H234.2 L237.5 158 L241 142 Z"
            fill="#2B3B48"
            stroke={ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Beyaz tabanlı spor ayakkabılar */}
          <path
            d="M222.5 176.8 C222.5 174 226 172.8 229.5 172.8 H234.8 V177.5 H222.5 Z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M240.5 176.8 C240.5 174.2 243.8 173 247 173 H251.2 V177.5 H240.5 Z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />

          {/* Boyun ve sola dönük genç yüz profili */}
          <path
            d="M239 95.5 C234 95.5 230.5 98.8 230 102.8 L228.2 105.2 C227.8 105.9 228.4 106.5 229.4 106.7 C229.6 109.5 231.5 111.3 234.5 111.5 L235.5 115.8 H241.5 L241.2 110.2 C243.8 108.5 244.6 104.8 243.8 101 C243 97.6 241.2 95.5 239 95.5 Z"
            fill="#F2CBB2"
            stroke={ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Doğal dalgalı saç kesimi */}
          <path
            d="M230.2 101.2 C230 95.5 235 92.2 241.2 93.2 C245.5 94 247.5 97.8 246.2 102.8 C245.2 105.8 243.5 107.8 241.8 108.5 C242.2 104.5 240.8 101.5 237.8 100.5 C235 99.6 232.5 100.2 230.2 101.2 Z"
            fill="#20242A"
            stroke={ink}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <circle cx="232.5" cy="103.5" r="0.85" fill={ink} />
          <path d="M232.2 108.2 Q230.8 108.8 230.2 108" fill="none" stroke={ink} strokeWidth="1" strokeLinecap="round" />

          {/* Genç ceketi, iç tişört yakası ve sırt çantası askısı */}
          <path
            d="M232.5 114.5 C235.8 112.5 243.5 112.5 246.5 116 C248.2 122.5 248.5 134 248 143.5 H231.5 C231 134.5 231.2 121.5 232.5 114.5 Z"
            fill="#1F7A4D"
            stroke={ink}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M234.5 114.5 L236.8 121 L239.5 114.8" fill="#FAF6EE" stroke={ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M242.5 114.5 C244.8 123 244.8 131.5 242.8 139.5" fill="none" stroke={ink} strokeWidth="1.7" strokeLinecap="round" />

          {/* Uzatılan kol ve Pazar/Eczane Bez Çantası (canlı teslimat hareketi) */}
          <g className="mg-handoff">
            <path
              d="M237.5 120.5 L226.5 129.5 L216.5 129.5"
              fill="none"
              stroke={ink}
              strokeWidth="6.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M237.5 120.5 L226.5 129.5 L216.5 129.5"
              fill="none"
              stroke="#1F7A4D"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Gencin eli */}
            <path
              d="M216.8 128.2 C214.2 128 212.5 129 212.6 130.5 C212.8 131.8 214.8 132.2 217 131.2 Z"
              fill="#F2CBB2"
              stroke={ink}
              strokeWidth="1.2"
            />

            {/* Bez pazar & eczane çantası */}
            <g transform="translate(205.5, 130)">
              {/* Taze baget ekmek */}
              <path d="M3.2 6.5 L1.5 -2.8 C1.2 -4.8 5.2 -5.2 5.6 -3 L6.8 6.5" fill="#E3A44E" stroke={ink} strokeWidth="1.2" />
              {/* Yeşillik */}
              <path d="M9.8 6.5 C8.8 0.5 12.8 -2.8 14.8 1 C16.8 -1.8 19.6 2 16.8 6.5" fill="#1F7A4D" stroke={ink} strokeWidth="1.2" strokeLinejoin="round" />
              {/* Reçeteli ilaç kutusu */}
              <rect x="5.6" y="1" width="6.8" height="6" rx="1" fill="#FFFFFF" stroke={ink} strokeWidth="1.15" />
              <path d="M9 2.4 V5.6 M7.4 4 H10.6" stroke="#D9622B" strokeWidth="1.15" strokeLinecap="round" />
              {/* Çanta askısı ve gövdesi */}
              <path d="M5.2 6.5 C5.2 1.2 12.8 1.2 12.8 6.5" fill="none" stroke={ink} strokeWidth="1.4" />
              <path d="M1.2 6.5 H17.2 L15.6 23.5 H2.8 Z" fill="#F9F2E6" stroke={ink} strokeWidth="1.45" strokeLinejoin="round" />
              <line x1="3.2" y1="11.5" x2="15.2" y2="11.5" stroke="#1F7A4D" strokeWidth="1.6" />
            </g>
          </g>
        </g>

        {/* 5. SAĞ ÖN PLAN: Kuyruk sallayan İstanbul kedisi */}
        <g transform="translate(352, 160)">
          <path className="mg-cat-tail" d="M16.5 14.5 C23.5 14.5 26.5 8.5 23.5 3.5" fill="none" stroke={ink} strokeWidth="3.8" strokeLinecap="round" />
          <path className="mg-cat-tail" d="M16.5 14.5 C23.5 14.5 26.5 8.5 23.5 3.5" fill="none" stroke="#D9622B" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M2 18 C2 10.5 5.8 6.2 10.2 6.2 C14.6 6.2 17.8 10.5 17.8 18 Z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <ellipse cx="12" cy="12" rx="3" ry="2.2" fill="#F4C7A5" />
          <circle cx="9.8" cy="4" r="4.2" fill="#FFFFFF" stroke={ink} strokeWidth="1.4" />
          <path d="M6.3 1.4 L7.4 -2.6 L9.8 0.4 M13.3 1.4 L12.2 -2.6 L9.8 0.4" fill="#D9622B" stroke={ink} strokeWidth="1.25" strokeLinejoin="round" />
        </g>

        {/* 6. KALDIRIM VE TAŞ DOKU */}
        <rect x="0" y="178" width="400" height="28" fill="#E8E3D8" />
        <line x1="6" y1="178" x2="394" y2="178" stroke={ink} strokeWidth="1.75" strokeLinecap="round" />
        <path d="M22 186 H88 M146 186 H254 M308 186 H378" stroke={ink} strokeWidth="1.1" strokeLinecap="round" opacity="0.26" />
      </g>
    </svg>
  );
}
