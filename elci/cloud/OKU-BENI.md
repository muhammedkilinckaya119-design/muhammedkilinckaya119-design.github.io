# Elçi – Cloud Phone TEST sürümü

Bu klasördeki dosyalar Elçi'nin Nokia 235 4G (Cloud Phone) için test sürümüdür.
Gerçek sunucuya bağlanmaz: Ayşe, Mehmet ve Zeynep örnek sohbetleriyle sahte bir sunucuda çalışır.
Ayşe'ye mesaj atarsan birkaç saniyede otomatik cevap verir.

## Tuşlar
| Tuş | Görevi |
|---|---|
| Sol tuş | Seçenekler menüsü |
| Sağ tuş | Geri (ana ekranda: uygulamayı kapatır) |
| Orta tuş (OK) | Aç / Gönder / boşken sesli mesaj kaydı |
| Yukarı / Aşağı | Listede ve mesajlarda gezinme |
| `#` | Yeni sohbet (kişi ara: "zey" ya da 05321234567) |
| `*` | Seçenekler (sol tuş çalışmazsa yedek) |

## Gerçek sürüme geçerken
1. `index.html` içindeki `mock.js` satırını ve altındaki `<script>` satırını sil.
2. `config.js` dosyasına KaiOS sürümündeki `DB_URL` ve `API_KEY` değerlerini yaz.
