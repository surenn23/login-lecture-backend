# Login Lecture Backend

Next.js App Router + TypeScript + PostgreSQL дээр суурилсан API-only backend.
Сервисүүд: Time, sendResponse, DB Check, Register, Login, Logout.

## Шаардлага
- Node.js 20.9+ (22 LTS зөвлөж байна)
- PostgreSQL 14+
- Postman эсвэл curl

## Ажиллуулах

```bash
npm install
```

PostgreSQL дээр database үүсгэнэ:

```sql
CREATE DATABASE login_lecture;
```

`.env.example`-ийг `.env.local` болгон хуулж, `YOUR_PASSWORD` болон `JWT_SECRET`-ээ солино:

```bash
cp .env.example .env.local
```

JWT_SECRET үүсгэх жишээ:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Хүснэгт үүсгээд серверээ асаана:

```bash
npm run db:init
npm run dev
```

http://localhost:3000 хаягийг нээнэ.

## Тест (curl)

Cookie хадгалахын тулд `-c` / `-b` ашиглана.

```bash
# 1. Time
curl -X POST http://localhost:3000/api/time \
  -H "Content-Type: application/json" -d '{"action":"time"}'

# 2. DB check
curl http://localhost:3000/api/db-check

# 3. Register  (201)
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"test@example.com","password":"Password123"}'

# 4. Login  (200 + Set-Cookie)
curl -i -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123"}'

# 5. Logout  (cookie expired)
curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:3000/api/auth/logout
```

Дахин ижил имэйлээр register хийвэл `409` буцна.

## Postman тестийн дараалал

| № | Method | Endpoint | Хүлээгдэх үр дүн |
|---|--------|----------|------------------|
| 1 | POST | /api/time | Монголын цаг |
| 2 | GET | /api/db-check | connected=true |
| 3 | POST | /api/auth/register | 201, user data |
| 4 | POST | /api/auth/login | 200, Set-Cookie |
| 5 | POST | /api/auth/logout | cookie expired |

## Response бүтэц

```json
{
  "action": "time",
  "resultCode": 0,
  "resultMessage": "...",
  "data": [],
  "len": 0,
  "date": "YYYY-MM-DD HH:mm:ss"
}
```

HTTP status: 400 validation, 401 login алдаа, 409 давхардсан имэйл, 500 серверийн алдаа.

## Лекцээс өөр зүйлс
- `bcryptjs` ашигласан (`bcrypt`-тэй ижил API, native compile шаардахгүй).
- Login дээр имэйлийг lowercase болгосон (register-тэй тааруулах).
- Login дээр хэрэглэгч олдохгүй үед dummy hash-тай харьцуулж, хугацааны зөрүүгээр имэйл мэдэхээс сэргийлсэн.
- `pool`-г dev горимд hot reload хийхэд давхар үүсэхгүй байхаар `globalThis`-д хадгалсан.
- `getMongoliaTime()` нь `sendResponse`-тэй хамт `src/lib/response.ts`-д байна.

## Production
HTTPS + `COOKIE_SECURE=true`, CSRF/Origin хамгаалалт, login rate limiting, token revocation,
JWT_SECRET-ийг secret manager-д хадгалах, audit log болон monitoring нэмэх.
