// DevOps Sprint - Mock Data

const lessonsData = [
  {
    id: "lesson-1",
    title: "Linux & Bash Asoslari",
    category: "Linux",
    duration: "45 minut",
    videoUrl: "https://www.youtube.com/embed/wbp-3F1ZsMc", // Example DevOps linux video/mock
    thumbnailUrl: "https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=500&auto=format&fit=crop",
    description: "DevOps muhandisi uchun Linux operatsion tizimi bilan ishlash asosiy ko'nikma hisoblanadi. Ushbu darsda fayllar tizimi, foydalanuvchilar bilan ishlash va Bash skript yozish asoslarini o'rganamiz.",
    homeworkId: "hw-1",
    resources: [
      { name: "Linux buyruqlar cheat-sheet", url: "#" },
      { name: "Bash skript namunalari", url: "#" }
    ]
  },
  {
    id: "lesson-2",
    title: "Git va GitHub bilan ishlash",
    category: "Git",
    duration: "35 minut",
    videoUrl: "https://www.youtube.com/embed/RGOj5yH7evk",
    thumbnailUrl: "https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=500&auto=format&fit=crop",
    description: "Kodlar versiyasini boshqarish tizimi (Git) va jamoaviy ishlash platformasi (GitHub). Branching strategiyalari (GitFlow) va Pull Request yuborish amaliyoti.",
    homeworkId: "hw-2",
    resources: [
      { name: "GitFlow diagrammasi", url: "#" },
      { name: "Sohalar bo'yicha qo'llanma", url: "#" }
    ]
  },
  {
    id: "lesson-3",
    title: "Docker - Konteynerlashtirish Asoslari",
    category: "Docker",
    duration: "50 minut",
    videoUrl: "https://www.youtube.com/embed/3c-iQqCXtOc",
    thumbnailUrl: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=500&auto=format&fit=crop",
    description: "Docker nima, virtual mashinalardan farqi, Dockerfile yozish qoidalari, multi-stage build yondashuvi va Docker-compose orqali ko'p konteynerli loyihalarni boshqarish.",
    homeworkId: "hw-3",
    resources: [
      { name: "Optimallashtirilgan Dockerfile namunasi", url: "#" },
      { name: "Docker Compose Cheat-sheet", url: "#" }
    ]
  },
  {
    id: "lesson-4",
    title: "CI/CD va GitHub Actions",
    category: "CI/CD",
    duration: "60 minut",
    videoUrl: "https://www.youtube.com/embed/R8_veQiYBjI",
    thumbnailUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500&auto=format&fit=crop",
    description: "Uzluksiz integratsiya va uzluksiz yetkazib berish (CI/CD) tushunchalari. GitHub Actions yordamida avtomatik testlash va Docker hubga imijlarni push qilish pipeline-ini sozlash.",
    homeworkId: "hw-4",
    resources: [
      { name: "GitHub Actions workflow YAML", url: "#" },
      { name: "CI/CD checklist", url: "#" }
    ]
  },
  {
    id: "lesson-5",
    title: "Kubernetes (K8s) Kirish",
    category: "Kubernetes",
    duration: "75 minut",
    videoUrl: "https://www.youtube.com/embed/X48VuDVv0do",
    thumbnailUrl: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=500&auto=format&fit=crop",
    description: "Konteynerlar orkestratsiyasi dunyosiga xush kelibsiz. Pods, ReplicaSets, Deployments, Services va ConfigMaps tushunchalari hamda oddiy ilovani K8s klasteriga deploy qilish.",
    homeworkId: "hw-5",
    resources: [
      { name: "K8s Manifest fayllari", url: "#" },
      { name: "Minikube cheat-sheet", url: "#" }
    ]
  },
  {
    id: "lesson-6",
    title: "Terraform - Infrastructure as Code",
    category: "IaC",
    duration: "55 minut",
    videoUrl: "https://www.youtube.com/embed/YcJ9Ieoncrk",
    thumbnailUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=500&auto=format&fit=crop",
    description: "Infratuzilmani kod ko'rinishida yozish. Terraform provayderlari, resurslar, o'zgaruvchilar va holat (state) fayllarini boshqarish. AWS provayderi bilan ishlash asoslari.",
    homeworkId: "hw-6",
    resources: [
      { name: "Terraform AWS template", url: "#" },
      { name: "IaC best practices", url: "#" }
    ]
  }
];

const articlesData = [
  {
    id: "art-1",
    title: "Docker imijlarini optimallashtirish sirlari",
    category: "Docker",
    date: "2026-06-20",
    readTime: "8 daqiqa",
    summary: "Production muhiti uchun Docker imijlari hajmini kamaytirish va xavfsizligini oshirish bo'yicha multi-stage builds va distroless imijlar haqida batafsil qo'llanma.",
    content: `
      <p>Docker konteynerlari zamonaviy DevOps olamida ajralmas vositaga aylandi. Biroq, ko'pincha ishlab chiquvchilar yaratgan Docker imijlar juda katta hajmga ega bo'ladi (masalan, oddiy Node.js ilovasi uchun 1GB+). Bu esa deploy vaqtini uzaytiradi, server xotirasini band qiladi va xavfsizlikka salbiy ta'sir ko'rsatadi.</p>
      
      <h3>1. Multi-stage Builds texnikasidan foydalanish</h3>
      <p>Multi-stage build Dockerfile faylida bir nechta <code>FROM</code> instruksiyalaridan foydalanish imkonini beradi. Bu orqali biz kodni build qilish uchun barcha kerakli vositalarni (masalan, SDK, npm va hokazo) ishlatib, tayyor natijani kichikroq runtime imijiga ko'chirib o'tkazamiz.</p>
      
      <pre><code># Build bosqichi
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Ishga tushirish bosqichi
FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
RUN npm install --only=production
EXPOSE 3000
CMD ["node", "dist/main.js"]</code></pre>

      <h3>2. Alpine Linux yoki Distroless imijlardan foydalanish</h3>
      <p>Standart Linux distributivlari (masalan, Ubuntu, Debian) juda ko'p kerak bo'lmagan paketlarni o'z ichiga oladi. Ularning o'rniga <strong>Alpine Linux</strong> (hajmi ~5MB) yoki umuman operatsion tizim vositalari bo'lmagan faqat runtime-ni o'z ichiga olgan <strong>Google Distroless</strong> imijlaridan foydalanish maqsadga muvofiqdir.</p>
      
      <h3>3. .dockerignore faylini unutmaslik</h3>
      <p>Docker build build-context tarkibidagi fayllarni demon-ga yuboradi. <code>.dockerignore</code> fayliga quyidagilarni kiritish lozim:</p>
      <ul>
        <li><code>node_modules/</code></li>
        <li><code>.git/</code></li>
        <li><code>dist/</code> yoki build papkalari</li>
        <li>Barcha maxfiy (env) fayllar</li>
      </ul>
      
      <p>Ushbu qoidalarga amal qilish orqali siz Docker imijlaringiz hajmini 10 barobargacha qisqartirishingiz mumkin.</p>
    `
  },
  {
    id: "art-2",
    title: "CI/CD Pipeline-ni loyihalashdagi eng ko'p tarqalgan 5 xato",
    category: "CI/CD",
    date: "2026-06-18",
    readTime: "6 daqiqa",
    summary: "GitHub Actions yoki GitLab CI/CD tizimlarini sozlashda muhandislar yo'l qo'yadigan odatiy xatolar va ularni oldini olish yo'llari.",
    content: `
      <p>Uzluksiz integratsiya va yetkazib berish (CI/CD) dasturiy ta'minotni tez va xavfsiz yetkazib berish imkonini beradi. Biroq noto'g'ri sozlangan pipeline-lar ishlab chiquvchilar tezligini pasaytirib yuborishi mumkin. Keling, 5 ta eng muhim xatoni ko'rib chiqaylik:</p>
      
      <h3>1. Keshdan foydalanmaslik</h3>
      <p>Har safar pipeline ishga tushganda <code>npm install</code>, <code>pip install</code> yoki Gradle dependencylarni noldan yuklab olish vaqtni va internet trafigini isrof qiladi. Har doim dependency papkalarini keshga saqlash (caching) mexanizmini ishlating.</p>
      
      <h3>2. CI va CD bosqichlarini aralashtirib yuborish</h3>
      <p>CI (Integratsiya) tezkor va tez-tez ishga tushadigan bo'lishi lozim (testlar, lint, static analysis). CD (Deploy) esa faqat ma'lum bir shartlar bajarilganda (masalan, main branchga push bo'lganda) yoki qo'lda tasdiqlangandan keyingina bajarilishi kerak. Ularni bir-biridan ajrating.</p>
      
      <h3>3. Hardcoded Secrets (Maxfiy kalitlar)</h3>
      <p>API kalitlar, parollar yoki deploy sertifikatlarini to'g'ridan-to'g'ri pipeline kodida yozish eng katta xavfsizlik xatolaridan biridir. Bular uchun har doim GitHub Secrets yoki maxsus Secret Manager (HashiCorp Vault, AWS Secrets Manager) vositalaridan foydalaning.</p>
      
      <pre><code># YOMON AMALIYOT:
RUN deploy --token=my-secret-token-12345

# YAXSHI AMALIYOT:
RUN deploy --token=\${{ secrets.DEPLOY_TOKEN }}</code></pre>

      <h3>4. Test natijalarini e'tiborsiz qoldirish</h3>
      <p>Agarda pipeline-da testlar o'tmagan taqdirda ham deploy bosqichi ishga tushsa yoki xatolar bostirilsa, CI/CD o'z ma'nosini yo'qotadi. Har bir stepning qaytargan xatolik kodini (exit code) tekshiring.</p>
      
      <h3>5. Parallel ishlashdan qochish</h3>
      <p>Agarda testlar, build va lint bosqichlari ketma-ket (sequential) ishlayotgan bo'lsa, bu pipeline vaqtini cho'zadi. Mustaqil ishlashi mumkin bo'lgan barcha job-larni parallel tarzda ishga tushiring.</p>
    `
  },
  {
    id: "art-3",
    title: "Kubernetes Pod Lifecycle va Probe-larni to'g'ri sozlash",
    category: "Kubernetes",
    date: "2026-06-15",
    readTime: "10 daqiqa",
    summary: "Liveness, Readiness va Startup probe-lar nima uchun kerak? Ular yordamida Zero-Downtime deployga erishish usullari.",
    content: `
      <p>Kubernetes sizning ilovalaringizni doimiy ishlab turishini ta'minlaydi. Ammo u ilovangiz ichida muammo yuzaga kelganini qanday biladi? Buning uchun Probe-lardan to'g'ri foydalanishimiz lozim.</p>
      
      <h3>1. Liveness Probe</h3>
      <p>K8s bu probe orqali konteyner tirikmi yoki yo'qligini aniqlaydi. Agar liveness probe xato qaytarsa (masalan, ilova o'lik holatga tushib qolsa - deadlock), Kubernetes konteynerni o'chirib, yangidan ishga tushiradi (restart).</p>
      
      <h3>2. Readiness Probe</h3>
      <p>Ushbu probe konteyner trafik qabul qilishga tayyormi yoki yo'qligini tekshiradi. Masalan, ilova ishga tushdi, lekin bazaga ulanish va ma'lumotlarni yuklash uchun 15 soniya kerak. Shu davrda readiness probe muvaffaqiyatsiz bo'ladi va K8s unga foydalanuvchilar trafigini yo'naltirmaydi.</p>
      
      <h3>3. Startup Probe</h3>
      <p>Eski yoki og'ir ilovalarning ishga tushishi bir necha daqiqa olishi mumkin. Liveness probe uni o'lik deb hisoblab o'chiravermasligi uchun Startup Probe ishlatiladi. U muvaffaqiyatli bo'lmaguncha boshqa probe-lar ishga tushmaydi.</p>
      
      <pre><code># Manifest faylida sozlanishi:
livenessProbe:
  httpGet:
    path: /healthz
    port: 8080
  initialDelaySeconds: 3
  periodSeconds: 3

readinessProbe:
  httpGet:
    path: /ready
    port: 8080
  initialDelaySeconds: 5
  periodSeconds: 5</code></pre>
      
      <p>Probe-larni to'g'ri sozlash zero-downtime (uzluksiz) deploymentlar uchun o'ta muhim ahamiyatga ega.</p>
    `
  }
];

const homeworksData = [
  {
    id: "hw-1",
    title: "Bash Skript yozish va avtomatlashtirish",
    difficulty: "Oson",
    description: `
      <p>Ushbu vazifada siz tizimni monitor qiluvchi oddiy Bash skript yozishingiz kerak. Skript quyidagi talablarga javob berishi lozim:</p>
      <ul>
        <li>Tizim xotirasi (RAM) ishlatilish foizini hisoblasin va terminalga chiqarsin.</li>
        <li>Diskda bo'sh joy 10% dan kam qolsa, ogohlantirish xabari bersin.</li>
        <li>Tizimning joriy vaqti va CPU yuklamasini <code>/tmp/sys_report.txt</code> fayliga yozib borsin.</li>
      </ul>
      <p><strong>Topshirish shakli:</strong> Skript kodini va uning ishlashidan olingan skrinshotni yuklang yoki Github repo havolasini qoldiring.</p>
    `,
    starterTemplate: `#!/bin/bash\n# Tizim monitoring skripti\n\n# 1. RAM foydalanishini hisoblash\n# ... sizning kodingiz ...\n\n# 2. Disk bo'sh joyini tekshirish\n# ... sizning kodingiz ...\n\n# 3. Hisobotni faylga yozish\n# ... sizning kodingiz ...`
  },
  {
    id: "hw-2",
    title: "GitFlow Branching Amaliyoti",
    difficulty: "Oson",
    description: `
      <p>Ushbu amaliy mashg'ulotda siz o'z kompyuteringizda yoki GitHub-da git-daraxt tuzasiz:</p>
      <ul>
        <li><code>main</code> va <code>develop</code> branchlarini yarating.</li>
        <li><code>develop</code> dan <code>feature/login</code> branchini oching va unga bir nechta commitlar qiling.</li>
        <li><code>feature/login</code>-ni <code>develop</code> branchiga Pull Request (yoki merge) orqali qo'shing.</li>
        <li><code>release/v1.0.0</code> branchini yarating, undagi xatolikni tuzatib (hotfix), ham <code>main</code>, ham <code>develop</code>-ga qo'shing (merge).</li>
      </ul>
      <p><strong>Topshirish shakli:</strong> GitHub repozitoriy havolasini yuboring. Unda barcha branchlar ko'rinib tursin.</p>
    `,
    starterTemplate: `# Bajaradigan buyruqlaringiz ketma-ketligi:\ngit init\ngit checkout -b develop\n# ...`
  },
  {
    id: "hw-3",
    title: "Node.js ilovasi uchun Dockerfile yozish",
    difficulty: "O'rta",
    description: `
      <p>Berilgan oddiy Express.js ilovasi uchun optimallashtirilgan Dockerfile yozing:</p>
      <ul>
        <li>Multi-stage build ishlating (hajmni kamaytirish uchun).</li>
        <li>Ilova non-root user (masalan, alpine-dagi <code>node</code> foydalanuvchisi) orqali ishga tushsin (xavfsizlik uchun).</li>
        <li>Ilova 3000-portda ishlaydi. Dockerfile-da portni expose qiling.</li>
        <li>Keshni optimallashtirish uchun package.json fayllarini alohida COPY qiling.</li>
      </ul>
      <p><strong>Topshirish shakli:</strong> Dockerfile kodini yuboring.</p>
    `,
    starterTemplate: `# Multi-stage Dockerfile\nFROM ... AS builder\n# ... build steps\n\nFROM ...\n# ... runtime steps`
  },
  {
    id: "hw-4",
    title: "GitHub Actions CI Pipeline tuzish",
    difficulty: "O'rta",
    description: `
      <p>Loyiha uchun avtomatik CI pipeline yaml faylini yarating:</p>
      <ul>
        <li>Pipeline har safar <code>main</code> va <code>develop</code> branchlariga PR yuborilganda yoki push qilinganda ishlasin.</li>
        <li>Ishlatiladigan operatsion tizim: <code>ubuntu-latest</code>.</li>
        <li>Bosqichlar: Node.js versiyasini o'rnatish, dependency yuklash (keshlash bilan), kodni linter orqali tekshirish (<code>npm run lint</code>) va testlarni ishga tushirish (<code>npm test</code>).</li>
      </ul>
      <p><strong>Topshirish shakli:</strong> <code>.github/workflows/ci.yml</code> fayli matnini va muvaffaqiyatli o'tgan run linkini yuboring.</p>
    `,
    starterTemplate: `name: Node.js CI\n\non:\n  push:\n    branches: [ main, develop ]\n  pull_request:\n    branches: [ main, develop ]\n\njobs:\n  build-and-test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v3\n      # ...`
  },
  {
    id: "hw-5",
    title: "Kubernetes Deployment va Service yaratish",
    difficulty: "Qiyin",
    description: `
      <p>Oddiy veb-ilovangizni Kubernetes klasteriga joylashtirish uchun manifest yozing:</p>
      <ul>
        <li><code>my-web-app</code> deb nomlangan Deployment yarating, unda 3 ta repika bo'lsin.</li>
        <li>Konteyner uchun Liveness va Readiness probe-larni belgilang (port 80).</li>
        <li>Ilovani tashqi olamga chiqarish uchun LoadBalancer tipidagi Service-ni sozlang.</li>
      </ul>
      <p><strong>Topshirish shakli:</strong> <code>deployment.yaml</code> va <code>service.yaml</code> manifestlarini yuboring.</p>
    `,
    starterTemplate: `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: my-web-app\nspec:\n  replicas: 3\n# ...`
  },
  {
    id: "hw-6",
    title: "Terraform orqali AWS resurslarini yaratish",
    difficulty: "Qiyin",
    description: `
      <p>AWS bulutli provayderida oddiy infratuzilmani yarating:</p>
      <ul>
        <li>AWS-da 1 ta VPC va uning ichida 1 ta Public Subnet yarating.</li>
        <li>Ushbu subnet ichida bitta <code>t2.micro</code> tipidagi EC2 instansiyasini ishga tushiring.</li>
        <li>SSH (22) va HTTP (80) portlarini ochuvchi Security Group qo'shing.</li>
        <li>Instance ID sini output sifatida chiqaring.</li>
      </ul>
      <p><strong>Topshirish shakli:</strong> Terraform kodini (<code>main.tf</code>, <code>variables.tf</code>, <code>outputs.tf</code>) yuboring.</p>
    `,
    starterTemplate: `provider "aws" {\n  region = "us-east-1"\n}\n\nresource "aws_vpc" "main" {\n# ...`
  }
];
