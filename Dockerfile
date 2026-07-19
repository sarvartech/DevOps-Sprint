# ==========================================
# Stage 1: Verify & Build (Infratuzilmani tekshirish va yig'ish)
# ==========================================
FROM alpine:3.18 AS builder
WORKDIR /app
COPY . .

# Loyalilik testi: Asosiy fayllar mavjudligini tasdiqlash
RUN test -f index.html && test -d js && test -f style.css

# ==========================================
# Stage 2: Production Serving (Nginx orqali serve qilish)
# ==========================================
FROM nginx:1.25-alpine

# Custom Nginx konfiguratsiyasini yuklash
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Standart Nginx fayllarini tozalash
RUN rm -rf /usr/share/nginx/html/*

# Fayllarni builder stage-dan Nginx HTML papkasiga ko'chirish
COPY --from=builder /app/index.html /usr/share/nginx/html/
COPY --from=builder /app/style.css /usr/share/nginx/html/
COPY --from=builder /app/js /usr/share/nginx/html/js

# Ruxsatlarni (permissions) to'g'rilash (Xavfsizlik uchun)
RUN chmod -R 755 /usr/share/nginx/html

# Portni ochish (Nginx uchun standart port 80)
EXPOSE 80

# Nginx-ni oldingi planda ishga tushirish (Foreground mode)
CMD ["nginx", "-g", "daemon off;"]
