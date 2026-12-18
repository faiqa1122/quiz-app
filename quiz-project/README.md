# Quiz App

- `quiz-api`  : NestJS backend (signup, login, quizzes, results) + Prisma + Neon PostgreSQL
- `quiz-app`  : Next.js frontend (sirf pages)
- `deploy`    : AWS (EC2) ke liye nginx aur pm2 ki files

## Local par chalana

### 1. Backend (quiz-api)
```
cd quiz-api
copy .env.example .env      (phir .env mein apni Neon string aur SESSION_SECRET daalein)
npm install
npx prisma db push          (ek dafa: "ek student ek quiz ek hi dafa" wala rule database mein lagta hai)
npm run start:dev
```
API `http://127.0.0.1:4000/api` par chalegi.

### 2. Frontend (quiz-app)  (naye terminal mein)
```
cd quiz-app
npm install
npm run dev
```
Browser mein `http://localhost:3000` kholein. Frontend ko `.env` ki zarurat nahi.

### 3. Teacher banana
Signup se sab STUDENT bante hain. Neon ke SQL Editor mein:
```sql
UPDATE "User" SET role = 'TEACHER' WHERE email = 'tumhara-email@example.com';
```
Role database se roz check hota hai, to dobara login karne ki zarurat nahi, bas page refresh karein.

## Security jo lagi hui hai
- Password bcrypt se hash, signup mein role hamesha STUDENT
- Login cookie httpOnly + sameSite=lax (production mein secure)
- Har input ka validation (sirf allowed fields)
- Login/signup par rate limit (1 minute mein 5), baqi API par 100
- Har route par login check (secure by default), teacher routes par role check
- Student ko quiz ke sahi jawab kabhi nahi bheje jate, score server par banta hai
- Teacher sirf apne quizzes delete kar sakta aur apne quizzes ke results dekh sakta hai
- helmet security headers, backend sirf 127.0.0.1 par sunta hai
