# Görev: Yaşlı ekranının sesli yanıtlarını Ahenk TTS ile üretmek

**Kim yapacak:** Ekip (Colab'da). Süre ~30 dk.
**Model:** [ozgurguler/ahenk-tts-tr](https://huggingface.co/ozgurguler/ahenk-tts-tr). VoxCPM2 + Türkçe LoRA, CC BY 4.0, GPU gerektirir.

## Adımlar
1. Model sayfasındaki **Colab notebook** bağlantısını açın. Çalışma zamanı olarak **GPU (T4)** seçin.
2. Notebook'taki kurulum hücrelerini çalıştırın (voxcpm, trnorm, LoRA).
3. Aşağıdaki her cümleyi **sakin, sıcak ve yavaş** tonda üretin. Duygu talimatı: `calm, warm, slow, clear`.
4. Her WAV dosyasını MP3'e çevirip tablodaki **dosya adıyla** kaydedin:
   ```
   !ffmpeg -y -i girdi.wav -ac 1 -b:a 96k hosgeldin.mp3
   ```
5. Bütün MP3'leri `mahallenin-genci/public/audio/` klasörüne koyun. Kod değişikliği gerekmez: dosya varsa uygulama onu çalar, yoksa cihazın Türkçe sesini kullanır.

## Cümleler
| Dosya | Metin |
|---|---|
| `hosgeldin.mp3` | Hoş geldiniz. Neye ihtiyacınız var? Mikrofona dokunup söyleyin. |
| `dinliyorum.mp3` | Dinliyorum. |
| `anlamadim.mp3` | Kusura bakmayın, anlayamadım. Aşağıdaki büyük düğmelerden birini seçebilirsiniz. |
| `onay_ilac.mp3` | Eczaneden ilacınızı alalım mı? |
| `onay_pazar.mp3` | Pazardan alışverişinizi yapalım mı? |
| `onay_poset.mp3` | Ağır poşetinizi ya da kargonuzu getirelim mi? |
| `onay_dijital.mp3` | Telefonunuz için bir genç gelsin mi? |
| `onay_refakat.mp3` | Size eşlik edecek bir genç gelsin mi? |
| `alindi.mp3` | Talebiniz alındı. Mahallenizdeki gençlere haber verdik. |
| `kabul.mp3` | Mahallenin genci yola çıktı. Kapıyı açmadan önce yüzünü ve kodu kontrol edin. |
| `yolda.mp3` | Siparişiniz alındı, kapınıza geliyor. |
| `teslim.mp3` | Teslim edildi. Geçmiş olsun, iyi günler dileriz. |
| `askida.mp3` | Bu hizmet size hediye. Mahalleden bir destekçi karşıladı. |

## Dikkat
- Model kısaltma ve sayılarda zayıf. Metinlere rakam ya da kısaltma eklemeyin.
- Soru cümlelerinde "mı/mi" eki olsun, yoksa tonlama yükselmiyor.
- Kapı kodu ve isim gibi değişken kısımları uygulama cihaz sesiyle okur. Bunlar için dosya üretmeyin.
