# DevOps Amaliyotlari Qo'llanmasi (DevOps Sprint Guide)

Ushbu qo'llanma saytimizga joriy qilingan DevOps infratuzilmasi, konteynerlashtirish (Docker) va avtomatlashtirilgan CI/CD (GitHub Actions) tizimlarining qanday ishlashini va ulardan qanday foydalanishni tushuntiradi.

---

## 🚀 1. DevOps Madaniyati O'zi Nima?
**DevOps (Development & Operations)** - bu dasturni ishlab chiqish (Development) va uni boshqarish / serverda yuritish (Operations) jamoalarini birlashtiruvchi, dasturiy ta'minotni tezroq, xavfsizroq va avtomatlashtirilgan holda foydalanuvchiga yetkazishni ta'minlovchi madaniyat va prinsiplar to'plamidir.

Biz loyihamizda DevOps madaniyatining quyidagi asosiy ustunlaridan foydalandik:
1. **Konteynerlashtirish (Containerization):** Dastur o'zining barcha muhit va sozlamalari bilan birga har qanday serverda bir xil ishlashini ta'minlash.
2. **Infratuzilma kod ko'rinishida (Infrastructure as Code - IaC):** Docker Compose orqali server sozlamalarini kodda yozish.
3. **CI/CD (Uzluksiz integratsiya va yetkazib berish):** Kod sifatini avtomatik tekshirish va serverga avtomatik yuklash.

---

## 🐳 2. Konteynerlashtirish (Docker & Docker Compose)

### Dockerfile
Loyihada **Multi-stage Dockerfile** yozilgan:
- **1-Stage (Builder):** Bu qismda loyiha fayllari ko'chiriladi va asosiylari (HTML, CSS, JS) mavjudligi tekshiriladi. Real yirik loyihalarda bu yerda testlar ishga tushiriladi va kod minifikatsiya (minify) qilinadi.
- **2-Stage (Production):** Tayyor fayllar eng minimal va xavfsiz **Nginx:alpine** (hajmi ~20MB) imijiga ko'chiriladi. Bu orqali production imiji hajmi juda kichik va tez yuklanadigan bo'ladi.

### Nginx Konfiguratsiyasi (`nginx.conf`)
Statik veb-saytni professional serve qilish uchun Nginx sozlandi:
- **Gzip siqish:** Barcha HTML, CSS va JS fayllar siqilgan (compressed) holda foydalanuvchiga yuboriladi, bu sayt tezligini 3-4 barobar oshiradi.
- **Kesh siyosati (Caching):** Rasm, CSS, JS fayllari brauzer keshida 30 kunga saqlanadigan qilib sozlandi.
- **Xavfsizlik sarlavhalari (Security Headers):** Clickjacking, XSS va boshqa hujumlardan himoya qilish uchun sarlavhalar qo'shildi (`X-Frame-Options`, `Content-Security-Policy`).

### Docker Compose
Ko'p konteynerli tizimlarni va portlarni osongina boshqarish uchun `docker-compose.yml` yozildi. Siz endi bitta buyruq orqali loyihani ishga tushirishingiz mumkin.

---

## 🛠️ 3. Mahalliy Kompyuterda Ishga Tushirish (Local Testing Guide)

Agar kompyuteringizda Docker o'rnatilgan bo'lsa, quyidagi buyruqlar orqali DevOps jarayonini sinab ko'rishingiz mumkin:

### 1. Loyihani yig'ish (Build)
Docker imijini yaratish uchun:
```bash
docker build -t devops-sprint:latest .
```

### 2. Oddiy Docker orqali ishga tushirish (Run Container)
Konteynerni 8080 portda ishga tushirish:
```bash
docker run -d -p 8080:80 --name devops-sprint-container devops-sprint:latest
```

### 3. Docker Compose orqali ishga tushirish (Tavsiya etiladi)
Infratuzilmani ishga tushirish uchun (portlar va sozlamalar docker-compose.yml dan olinadi):
```bash
docker-compose up -d
```
*Bu buyruqdan keyin sayt brauzerda `http://localhost:8080/` manzilida ochiladi.*

### 4. Holatni tekshirish (Monitoring)
Konteynerlar ishlayotganini ko'rish:
```bash
docker ps
```
Konteyner loglarini o'qish (Muammolarni debug qilish uchun):
```bash
docker logs devops-sprint-app
```

### 5. Konteynerlarni o'chirish (Cleanup)
Tizimni to'xtatish va tozalash:
```bash
docker-compose down
```

---

## 🔄 4. CI/CD Pipeline (GitHub Actions)

Kodingizni GitHub repozitoriyasiga yuklaganingizdan so'ng, `.github/workflows/ci-cd.yml` fayli orqali GitHub avtomatik ravishda quyidagi jarayonlarni bajaradi:

```mermaid
graph TD
    A[Code Push / PR] --> B(GitHub Actions Triggered)
    B --> C{CI: Lint & Verify}
    C -->|Muvaffaqiyatli| D[Docker Build Test]
    C -->|Xato| E[Pipeline Failed - Alert Developer]
    D --> F[Smoke Test: Run Container & Curl check]
    F -->|Muvaffaqiyatli| G{Branch main/master ?}
    F -->|Xato| E
    G -->|Ha| H[CD: Push Image to Registry]
    G -->|Yo'q| I[PR check successful!]
    H --> J[SSH to Production Server]
    J --> K[docker-compose pull && up -d]
    K --> L[Deploy Success!]
```

1. **Continuous Integration (CI):**
   - JavaScript kodlar sintaksisini (`node -c`) tekshiradi.
   - HTML va CSS fayllar mavjudligini tasdiqlaydi.
   - Docker build qiladi.
   - Konteynerni virtual serverda 3 soniyaga yoqib, `curl` orqali sayt statusi `200 OK` ekanligini (Smoke test) tekshiradi.
2. **Continuous Deployment (CD) (Andoza):**
   - Agar barcha testlar muvaffaqiyatli o'tsa va kod `main` branchga push qilingan bo'lsa, imij Docker Hubga yuklanadi.
   - Keyin real production serverga SSH orqali bog'lanib, loyihani avtomatik ravishda yangilaydi (deploy qiladi).
