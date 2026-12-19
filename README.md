# MeowMemo Live

[**Buka MeowMemo Live**](https://meowmemo-live.ahmadfadli.chatgpt.site) · [Privasi](PRIVACY.md) · [Model, sumber dan lesen data](MODEL.md)

Aplikasi web Bahasa Melayu yang membandingkan bunyi kucing dengan tiga situasi dalam dataset CatMeows. Kamera memantau perubahan di sekitar mata dan mulut. Ayat yang muncul ialah tekaan kreatif berdasarkan bunyi.

## Pasang sebagai aplikasi telefon

Buka pautan awam dalam pelayar dan tekan **Pasang app**. Pada Android, buka menu Chrome → Add to Home screen → Install. Pada iPhone, pilih Safari → Share → Add to Home Screen → Open as Web App → Add.

Buka sekali dengan internet selepas pemasangan dan tunggu **Sedia untuk offline**. Jika storan pelayar dipadam, buka semula dengan internet. Bacaan suara mungkin memerlukan sambungan.

## Balas dalam Live

Gunakan Mula Live dengan mikrofon aktif. Pilih Nada meow untuk meniru intonasi dalam bentuk bunyi sintetik atau Suara sendiri untuk main balik. Tekan Cakap, kemudian Tamat & main atau tunggu empat saat. Gunakan kelantangan rendah. Untuk mesej pendek, taip dan tekan Bacakan. Sintesis suara bergantung pada sokongan peranti.

Pengelasan audio dijeda semasa giliran pengguna dan 550 ms selepas main balik. Aplikasi kemudian menandakan pemerhatian selama lapan saat dan terus mendengar. Empat catatan terbaru dipaparkan dalam sesi. Bunyi dan gerakan selepas panggilan tidak membuktikan niat atau kefahaman kucing. Mod kamera sahaja tidak memaparkan butang balas.

## Isyarat visual semasa Live

Tandakan **Kamera sahaja tanpa mikrofon** untuk memerhati kucing senyap. Pastikan muka dan dada kelihatan. Kotak hijau menunjukkan muka. Kotak jingga bermula di bawah muka. Sentuh dada atau sisi badan jika kotak tersasar. Jika kamera bergerak, stabilkan dan pilih semula.

Aplikasi membandingkan perubahan di sekitar kedua-dua mata dan mulut dengan gerakan kawasan badan dalam selang 1.1 saat. Isyarat dipaparkan selama kira-kira dua saat. Ini penjejakan kawasan imej, bukan pengesanan anatomi badan, kelipan atau niat yang disahkan. Mod rakaman kekal dengan analisis muka dan audio.

## Cuba dari telefon

1. Buka [laman awam](https://meowmemo-live.ahmadfadli.chatgpt.site) dalam Chrome dan tekan **Mula Live**.
2. Benarkan kamera dan mikrofon. Pastikan muka kucing tegak, di tengah gambar dan cukup terang.
3. Tunggu sehingga bunyi reda. Tekaan muncul secara automatik. Tandakan **Bacakan tekaan dalam BM** untuk mendengar ayat jika peranti menyokongnya.
4. Tekan **Hentikan Live** untuk melepaskan kamera dan mikrofon.

Untuk mencuba tanpa kamera, tekan salah satu daripada tiga butang contoh audio. Ini sampel latihan sebenar. Tiada latihan manual diperlukan.

| Mod | Cara ia berfungsi |
| --- | --- |
| Live | Menganalisis bunyi berterusan dalam memori. Model menilai selepas kira-kira 256 ms senyap atau apabila tetingkap 3.07 saat penuh. Masa pemprosesan bergantung pada peranti. |
| Rakam 6 saat | Rakam satu klip untuk analisis dan ulang tayang. Boleh berhenti lebih awal. |
| Pilih fail | Analisis video atau audio sehingga 15 saat dan 32 MB. Cuba WebM dengan Opus atau WAV jika format gagal dibaca. |

## Apa maksud keputusan?

Tiga situasi latihan ialah disikat, menunggu makanan dan bersendirian di tempat asing. Jika dua padanan terlalu hampir atau skor terlalu rendah, aplikasi memaparkan **Belum pasti**. Bunyi manusia atau latar juga boleh mencetuskan tekaan.

Dalam ujian yang mengasingkan setiap kucing daripada latihan secara bergilir, model memilih situasi yang betul dalam kira-kira **54%** kes sebelum tapisan. Sentiasa memilih situasi paling kerap memberi 50.3%. Lihat [pecahan ujian](MODEL.md).

Perubahan imej boleh berpunca daripada gerakan kepala atau cahaya. Bacaan visual dipaparkan berasingan dan tidak mempengaruhi ayat. Aplikasi tidak mengesahkan emosi, niat atau keadaan kesihatan kucing.

## Jika Live gagal

- Jika alamat bermula dengan `content://`, buka pautan HTTPS di atas dalam pelayar.
- Semak kebenaran kamera dan mikrofon untuk pelayar dan laman ini. Tutup aplikasi lain yang menggunakan kamera.
- Live berhenti apabila tab disembunyikan. Tekan **Mula Live** semula.
- Jika kamera tidak mengesan muka, cuba sudut hadapan. Analisis audio masih boleh berjalan.

## Untuk pembangun

Fail `index.html` mengandungi semua keperluan aplikasi. Tiada API key diperlukan. Untuk ujian tempatan pada komputer, jalankan arahan berikut dan buka [localhost](http://localhost:8000).

```sh
python3 -m http.server 8000
```

Edit `page` untuk paparan, `app.js` untuk Live dan rakaman, `features.js` untuk audio dan `face.js` untuk kamera. Jalankan `python3 build.py` selepas perubahan dan commit semula `index.html` dan `sw.js`. Untuk PWA, hoskan kedua-dua fail bersama `manifest.webmanifest` dan semua ikon PNG di direktori HTTPS yang sama. Lihat [panduan latihan](MODEL.md) untuk menjana semula model.

Untuk GitHub Pages, pilih Settings → Pages → Deploy from a branch → main → / (root). Laman awam yang dipautkan di atas dihoskan secara berasingan. Perubahan repo tidak mengemas kini laman tersebut secara automatik.
