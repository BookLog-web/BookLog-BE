# 🚀 Google OAuth 빠른 시작 가이드

## 📝 환경 변수 설정

`.env` 파일에서 다음 값들을 **반드시** 업데이트하세요:

```bash
# Google OAuth (필수!)
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID        # ← Google Cloud Console에서 받은 Client ID 입력
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET # ← Google Cloud Console에서 받은 Client Secret 입력

# JWT (보안 강화 권장)
JWT_SECRET=change-this-to-a-secure-random-string-at-least-32-characters-long
```

### JWT Secret 생성 방법

터미널에서 다음 명령어로 안전한 랜덤 문자열 생성:

```bash
# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# OpenSSL
openssl rand -hex 32
```

---

## 🔑 Google Cloud Console 설정

### 1. 리다이렉트 URI 등록

Google Cloud Console > API 및 서비스 > 사용자 인증 정보에서:

**개발 환경:**
```
http://localhost:3000/api/auth/google/callback
```

**프로덕션 환경:** (배포 시)
```
https://yourdomain.com/api/auth/google/callback
```

### 2. OAuth 동의 화면 설정

- 앱 이름: BookLog
- 사용자 지원 이메일: 본인 이메일
- 승인된 도메인: localhost (개발) / yourdomain.com (프로덕션)
- 범위: email, profile

---

## 🏃 실행 방법

### 1. 서버 시작

```bash
cd booklog-api
npm install
npm run start:dev
```

서버가 http://localhost:3000 에서 실행됩니다.

### 2. 프론트엔드 시작

```bash
cd booklog-web
npm install
npm run dev
```

프론트엔드가 http://localhost:8000 에서 실행됩니다.

### 3. 로그인 테스트

1. 브라우저에서 http://localhost:8000/login 접속
2. "Google로 로그인" 버튼 클릭
3. Google 계정으로 로그인
4. 메인 페이지로 자동 리다이렉트

---

## 📁 생성된 파일 구조

### Backend (booklog-api)

```
src/
└── auth/
    ├── auth.module.ts              # Auth 모듈 (JWT, Passport 설정)
    ├── auth.service.ts             # 인증 비즈니스 로직
    ├── auth.controller.ts          # 로그인/콜백 엔드포인트
    ├── strategies/
    │   ├── google.strategy.ts      # Google OAuth 전략
    │   └── jwt.strategy.ts         # JWT 인증 전략
    ├── guards/
    │   └── jwt-auth.guard.ts       # JWT 가드 (인증 필요한 API)
    └── decorators/
        ├── public.decorator.ts     # Public 라우트 데코레이터
        └── current-user.decorator.ts # 현재 사용자 정보 추출
```

### Frontend (booklog-web)

```
app/
├── login/
│   └── page.tsx                    # 로그인 페이지
└── auth/
    └── callback/
        └── page.tsx                # OAuth 콜백 핸들러

src/lib/
├── api/
│   └── auth.ts                     # 인증 API 함수들
├── api-client.ts                   # JWT 토큰 자동 포함
└── hooks/
    └── useUser.ts                  # 사용자 정보 훅
```

---

## 🔍 주요 API 엔드포인트

### 1. 로그인 시작
```
GET http://localhost:3000/api/auth/google
```
→ Google OAuth 페이지로 리다이렉트

### 2. 사용자 정보 조회
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     http://localhost:3000/api/auth/me
```

응답:
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "nickname": "사용자",
  "avatar": "https://...",
  "provider": "google"
}
```

---

## ✅ 체크리스트

설정이 완료되었는지 확인하세요:

- [ ] `.env` 파일에 `GOOGLE_CLIENT_ID` 설정
- [ ] `.env` 파일에 `GOOGLE_CLIENT_SECRET` 설정
- [ ] `.env` 파일에 `JWT_SECRET` 변경 (32자 이상)
- [ ] Google Cloud Console에 리다이렉트 URI 등록
- [ ] 데이터베이스 마이그레이션 실행 완료
- [ ] 서버 정상 실행 (http://localhost:3000)
- [ ] 프론트엔드 정상 실행 (http://localhost:8000)

---

## 🔐 보안 주의사항

### 개발 환경
- ✅ HTTP (localhost)에서 테스트 가능
- ⚠️ JWT_SECRET는 기본값에서 변경 권장

### 프로덕션 환경
- 🔒 반드시 HTTPS 사용
- 🔒 JWT_SECRET을 강력한 랜덤 문자열로 변경
- 🔒 환경 변수를 안전하게 관리 (AWS Secrets Manager 등)
- 🔒 `.env` 파일을 Git에 커밋하지 않기

---

## 🐛 문제 해결

### "Unauthorized" 에러
```bash
# 토큰 확인
# 브라우저 개발자 도구 > Application > Local Storage
# accessToken 키가 있는지 확인
```

### Google OAuth 에러
```bash
# 리다이렉트 URI 확인
echo $GOOGLE_CALLBACK_URL

# Google Cloud Console에서 설정한 URI와 일치하는지 확인
```

### CORS 에러
```bash
# Frontend URL 확인
echo $FRONTEND_URL

# main.ts에서 CORS 설정 확인
```

---

## 📚 상세 문서

더 자세한 정보는 다음 문서를 참고하세요:

- [AUTH_GUIDE.md](./AUTH_GUIDE.md) - 전체 인증 시스템 가이드
- [API_DOCS.md](./API_DOCS.md) - API 전체 문서

---

## 💡 다음 단계

로그인 구현이 완료되었습니다! 이제:

1. **다른 API에 인증 추가**
   ```typescript
   @UseGuards(AuthGuard('jwt'))
   @Get('books')
   getBooks(@CurrentUser() user: User) {
     // user 정보 사용 가능
   }
   ```

2. **프론트엔드에서 인증 상태 사용**
   ```tsx
   const { user, isAuthenticated, loading } = useUser();
   ```

3. **로그아웃 구현**
   ```typescript
   import { authApi } from '@/lib/api';
   
   authApi.logout();
   router.push('/login');
   ```

축하합니다! 🎉
