# 🔧 Google OAuth 연결 문제 해결

## ❌ 현재 문제
- `localhost:3000/api/auth/google` 접속 시 "사이트에 연결할 수 없음" 에러

## ✅ 해결 방법

### 1. Google Cloud Console 설정 수정

**현재 설정 (잘못됨):**
```
https://localhost:8000/login/oauth/google
```

**올바른 설정:**
```
http://localhost:3000/api/auth/google/callback
```

#### 변경 방법:
1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. 프로젝트 선택
3. **API 및 서비스** > **사용자 인증 정보** 클릭
4. OAuth 2.0 클라이언트 ID 선택
5. **승인된 리디렉션 URI** 섹션에서:
   - 기존 URI 삭제: `https://localhost:8000/login/oauth/google`
   - 새 URI 추가: `http://localhost:3000/api/auth/google/callback`
6. **저장** 클릭

### 2. 백엔드 서버 실행

```bash
cd booklog-api
npm run start:dev
```

서버가 정상 실행되면 다음과 같은 메시지가 표시됩니다:
```
🚀 Application is running on: http://localhost:3000/api
```

### 3. 프론트엔드 서버 실행 (다른 터미널)

```bash
cd booklog-web
npm run dev
```

### 4. 로그인 테스트

1. 브라우저에서 http://localhost:8000 접속
2. 로그인 버튼 클릭 또는 http://localhost:8000/login 직접 접속
3. "Google로 로그인" 버튼 클릭
4. Google 계정 선택 및 로그인
5. 권한 승인
6. 자동으로 메인 페이지로 리다이렉트

## 📊 전체 플로우

```
사용자 (포트 8000)
    ↓ 클릭
프론트엔드 로그인 버튼
    ↓ 리다이렉트
백엔드 (포트 3000) - /api/auth/google
    ↓ 리다이렉트
Google OAuth 페이지
    ↓ 로그인 후 리다이렉트
백엔드 (포트 3000) - /api/auth/google/callback ← Google이 여기로 리다이렉트!
    ↓ JWT 토큰 생성 후 리다이렉트
프론트엔드 (포트 8000) - /auth/callback?token=...
    ↓ 토큰 저장
프론트엔드 메인 페이지 (포트 8000)
```

## 🔑 핵심 포인트

### 포트 구분
- **프론트엔드:** 8000
- **백엔드:** 3000

### 중요한 URL들
- **백엔드 OAuth 시작:** `http://localhost:3000/api/auth/google`
- **백엔드 OAuth 콜백:** `http://localhost:3000/api/auth/google/callback` ← **Google Console에 등록**
- **프론트엔드 콜백 페이지:** `http://localhost:8000/auth/callback`

## 🐛 문제 해결

### "사이트에 연결할 수 없음" 에러
→ 백엔드 서버가 실행되지 않음
```bash
cd booklog-api
npm run start:dev
```

### "리다이렉트 URI 불일치" 에러
→ Google Cloud Console에서 정확한 URI 등록 확인
```
http://localhost:3000/api/auth/google/callback
```

### CORS 에러
→ `.env` 파일의 `FRONTEND_URL` 확인
```bash
FRONTEND_URL=http://localhost:8000
```

## ✅ 체크리스트

실행 전 확인:
- [ ] Google Cloud Console에 올바른 리다이렉트 URI 등록
- [ ] `.env` 파일에 `GOOGLE_CLIENT_ID` 설정
- [ ] `.env` 파일에 `GOOGLE_CLIENT_SECRET` 설정
- [ ] 백엔드 서버 실행 중 (포트 3000)
- [ ] 프론트엔드 서버 실행 중 (포트 8000)
