# Digital SAT Mock Test Platform (Bluebook Simulator)

Rasmiy College Board **Bluebook** dasturiga 100% o'xshatilgan, to'liq Digital SAT mock test va mashq qilish platformasi.

Ushbu loyiha brauzerda to'liq ishlaydi (hech qanday murakkab server yoki baza o'rnatish shart emas), savollar bazasi (300+ dan ortiq rasmiy College Board savollari) loyihaning o'ziga joylashtirilgan bo'lib, **Vercel, Netlify, GitHub Pages yoki istalgan hostingga 1 daqiqada joylashtirish (deploy qilish) uchun to'liq tayyorlangan**.

---

## 🌟 Asosiy Imkoniyatlar (Features)

* **Bluebook Interfeysi**: Rasmiy College Board Bluebook imtihon dasturining to'liq nusxasi.
* **Moslashuvchan (Adaptive) Modullar**: 1-modul natijasiga qarab 2-modul avtomatik tarzda qiyinroq (harder) yoki osonroq (easier) modulga yo'naltiriladi (xuddi haqiqiy SAT kabi).
* **O'rnatilgan Desmos Grafikli Kalkulyator**: Math bo'limida rasmiy SAT Desmos kalkulyatori to'liq ishlaydi.
* **SAT Formula Varaqasi (Math Reference Sheet)**: Geometriya va trigonometriya formulalari bilan rasmiy ma'lumotnoma oynasi.
* **Vaqt Boshqaruvi (Timer)**: 32 daqiqalik (Reading & Writing) va 35 daqiqalik (Math) taymer, yashirish/ko'rsatish funksiyasi va oxirgi 5 daqiqalik ogohlantirish.
* **Matn belgilash (Highlighter) va Variantlarni o'chirish (Option eliminator / Cross-out)**.
* **Savollar Navigatsiyasi (Question Navigator) va Qayta ko'rish (Review Screen)**: Belgilangan, javob berilgan va qolib ketgan savollarni bitta oynada ko'rish.
* **10 daqiqalik Rasmiy Tanaffus (Official Break)**: Reading & Writing va Math bo'limlari orasida 10 daqiqalik hisoblagichli tanaffus ekrani.
* **Haqiqiy SAT Ball Hisoblash (IRT Scoring)**: 200–800 ball har bir bo'lim uchun, jami 400–1600 ball (College Board IRT formulasiga asoslangan).
* **Batafsil Hisobot va Tahlil (Score Report & Analytics)**: Har bir mahorat (skill) bo'yicha kuchli va zaif tomonlar tahlili, har bir savolga sarflangan vaqt grafigi va tushuntirishlar.
* **Tayyor Savollar Bazasi**: Sayt ochilishi bilan 308 ta rasmiy savol tayyor yuklanadi, 20 daqiqa kutish shart emas!

---

## 🚀 Saytni Joylashtirish (Hosting / Deploy) Qo'llanmasi

Ushbu sayt sof HTML5, CSS va ES modullarida yozilgan bo'lib, har qanday statik hostingda bepul va darhol ishlaydi.

### 1-usul: Vercel orqali joylashtirish (Tavsiya etiladi - Eng tez va oson)

1. Ushbu papkani o'zingizning **GitHub** akkauntingizga yangi repository sifatida yuklang:
   ```bash
   git init
   git add .
   git commit -m "Initial SAT mock platform"
   git branch -M main
   git remote add origin https://github.com/SIZNING_USERNAME/sat-mock.git
   git push -u origin main
   ```
2. [vercel.com](https://vercel.com) saytiga kiring va GitHub akkauntingiz orqali ro'yxatdan o'ting / kiring.
3. **"Add New..."** -> **"Project"** tugmasini bosing va yaratgan `sat-mock` reponi tanlang.
4. **"Deploy"** tugmasini bosing (sozlamalarni o'zgartirish shart emas, `vercel.json` fayli allaqachon sozlangan).
5. 30 soniyada saytingiz `https://sat-mock-xxx.vercel.app` manzilida ishga tushadi!

---

### 2-usul: Netlify orqali joylashtirish (Brauzerdan tortib tashlash)

1. [app.netlify.com/drop](https://app.netlify.com/drop) manziliga kiring.
2. Kompyuteringizdagi ushbu `sat` papkasini to'g'ridan-to'g'ri brauzerdagi maydonga sudrab tashlang (Drag and Drop).
3. Netlify 10 soniyada saytingizni bepul domen bilan ishga tushiradi!
*(Yoki Vercel kabi GitHub reponi ulab qo'ysangiz ham bo'ladi, `netlify.toml` tayyor).*

---

### 3-usul: GitHub Pages orqali joylashtirish

Loyihada `.github/workflows/deploy.yml` avtomatlashtirilgan fayli tayyorlangan:
1. Reponi GitHub-ga push qiling.
2. GitHub-da reponing **Settings** -> **Pages** bo'limiga o'ting.
3. **Source** bandidan **"GitHub Actions"** ni tanlang.
4. Har safar kod push qilinganda sayt avtomatik tarzda `https://USERNAME.github.io/sat/` manziliga deploy bo'ladi!

---

### 4-usul: Docker / VPS orqali ishga tushirish

O'z serveringizda (Ubuntu, Debian, CentOS) ishlatmoqchi bo'lsangiz:
```bash
docker compose up -d
```
Sayt `http://server_ip:3000` portida ishga tushadi.

---

### 5-usul: Kompyuterda mahalliy (Local) tekshirib ko'rish

Saytni o'z kompyuteringizda hoziroq ochib ko'rish uchun:
```bash
python3 server.py
```
yoki:
```bash
python3 -m http.server 8000
```
Brauzerda [http://localhost:8000](http://localhost:8000) manzilini oching.

---

## 📁 Loyiha Strukturasi

```
sat/
├── app/                  # Ilova mantig'i (ES modullar)
│   ├── main.js           # Asosiy controller va yuklovchi
│   ├── tests.js          # Mock testlarni boshqarish
│   ├── digital.js        # Bluebook imtihon formati va interfeysi
│   ├── question.js       # Savol render qilish va javob tekshirish
│   ├── tools.js          # Desmos kalkulyator, taymer, formula varaqasi
│   ├── scoring.js        # Rasmiy IRT ball hisoblash modeli
│   ├── data.js           # Savollar xotirasi va holat boshqaruvi
│   └── style.css         # Bluebook dizayni va moslashuvchan CSS
├── data/
│   └── questions.json    # 308 ta rasmiy savollar bazasi (RW va Math)
├── cache/
│   └── questions.json    # Mahalliy server kesh fayli
├── tools/                # Rasmiy testlar va kalibrlash utilitalari
├── vercel.json           # Vercel konfiguratsiyasi
├── netlify.toml          # Netlify konfiguratsiyasi
├── .github/workflows/    # GitHub Pages avtomatik deploy fayli
├── Dockerfile            # Nginx konteyner fayli
├── docker-compose.yml    # Docker Compose sozlamasi
├── server.py             # Python mahalliy server (progress saqlovchi)
├── index.html            # Asosiy sahifa
└── README.md             # Qo'llanma
```

---

## ⚖️ Mualliflik Huquqlari

* SAT va Bluebook — College Board'ning ro'yxatdan o'tgan savdo belgilaridir.
* Dastur kodi MIT litsenziyasi ostida taqdim etiladi.
