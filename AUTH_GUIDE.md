# Google OAuth 로그인 가이드

BookLog API의 Google OAuth 로그인 구현 가이드입니다.

## 📋 목차

1. [환경 설정](#환경-설정)
2. [인증 플로우](#인증-플로우)
3. [API 엔드포인트](#api-엔드포인트)
4. [프론트엔드 통합](#프론트엔드-통합)
5. [JWT 토큰 사용](#jwt-토큰-사용)

---

## 🔧 환경 설정

### 1. Google Cloud Console 설정

1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. 프로젝트 생성 또는 선택
3. "API 및 서비스" > "사용자 인증 정보" 이동
4. "사용자 인증 정보 만들기" > "OAuth 2.0 클라이언트 ID" 선택
5. 애플리케이션 유형: "웹 애플리케이션"
6. 승인된 리디렉션 URI 추가:
   - 개발: `http://localhost:3000/api/auth/google/callback`
   - 프로덕션: `https://yourdomain.com/api/auth/google/callback`

### 2. 환경 변수 설정

`.env` 파일에 다음 환경 변수를 추가하세요:

```bash
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# JWT
JWT_SECRET=your_secure_jwt_secret_key_here
JWT_EXPIRES_IN=7d

# Frontend URL
FRONTEND_URL=http://localhost:8000
```

**보안 주의사항:**
- `JWT_SECRET`은 최소 32자 이상의 랜덤 문자열을 사용하세요
- 프로덕션 환경에서는 환경 변수를 안전하게 관리하세요
- `.env` 파일은 절대 Git에 커밋하지 마세요

---

## 🔐 인증 플로우

### 전체 흐름

```
1. 사용자가 "Google로 로그인" 버튼 클릭
   ↓
2. 프론트엔드: /api/auth/google 호출
   ↓
3. 백엔드: Google OAuth 페이지로 리다이렉트
   ↓
4. 사용자: Google 계정으로 로그인 및 권한 승인
   ↓
5. Google: /api/auth/google/callback으로 리다이렉트
   ↓
6. 백엔드: 
   - Google에서 사용자 정보 받기
   - DB에서 사용자 조회/생성
   - JWT 토큰 생성
   ↓
7. 백엔드: 프론트엔드 콜백 페이지로 리다이렉트 (토큰 포함)
   ↓
8. 프론트엔드: 
   - URL에서 토큰 추출
   - localStorage에 토큰 저장
   - 메인 페이지로 이동
```

### 사용자 데이터 처리

- **신규 사용자**: Google 정보로 자동 회원가입
- **기존 사용자**: 기존 계정으로 로그인
- **이메일 중복**: providerId로 식별하여 같은 계정으로 처리

---

## 🌐 API 엔드포인트

### 1. Google 로그인 시작

```http
GET /api/auth/google
```

**설명**: Google OAuth 로그인 페이지로 리다이렉트합니다.

**사용 예시**:
```typescript
// 프론트엔드에서 호출
window.location.href = 'http://localhost:3000/api/auth/google';
```

---

### 2. Google OAuth 콜백

```http
GET /api/auth/google/callback
```

**설명**: Google OAuth 인증 후 자동으로 호출됩니다. 사용자를 프론트엔드로 리다이렉트하며 JWT 토큰을 전달합니다.

**리다이렉트 URL**:
```
http://localhost:8000/auth/callback?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**참고**: 이 엔드포인트는 직접 호출하지 않고 Google이 자동으로 호출합니다.

---

### 3. 현재 사용자 정보 조회

```http
GET /api/auth/me
```

**설명**: 현재 로그인한 사용자의 정보를 조회합니다.

**헤더**:
```
Authorization: Bearer <JWT_TOKEN>
```

**응답 예시**:
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "email": "user@example.com",
  "nickname": "John Doe",
  "avatar": "https://lh3.googleusercontent.com/a/...",
  "provider": "google",
  "createdAt": "2025-12-13T10:30:00.000Z"
}
```

**에러 응답**:
```json
{
  "statusCode": 401,
  "message": "사용자를 찾을 수 없습니다.",
  "error": "Unauthorized"
}
```

---

## 💻 프론트엔드 통합

### 1. 로그인 페이지 구현

```tsx
// app/login/page.tsx
'use client';

export default function LoginPage() {
  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:3000/api/auth/google';
  };

  return (
    <button onClick={handleGoogleLogin}>
      Google로 로그인
    </button>
  );
}
```

### 2. OAuth 콜백 페이지 구현

```tsx
// app/auth/callback/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');

    if (token) {
      // JWT 토큰을 로컬 스토리지에 저장
      localStorage.setItem('accessToken', token);
      // 메인 페이지로 리다이렉트
      router.push('/');
    }
  }, [searchParams, router]);

  return <div>로그인 처리 중...</div>;
}
```

### 3. API 클라이언트 설정

```typescript
// lib/api-client.ts
function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
}

export const apiClient = {
  get: async <T>(endpoint: string): Promise<T> => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return response.json();
  },
  // ... 다른 메서드들
};
```

### 4. useUser 훅 사용

```tsx
'use client';

import { useUser } from '@/src/lib/hooks/useUser';

export default function ProfilePage() {
  const { user, loading, isAuthenticated, logout } = useUser();

  if (loading) return <div>로딩 중...</div>;
  
  if (!isAuthenticated) {
    return <div>로그인이 필요합니다.</div>;
  }

  return (
    <div>
      <h1>환영합니다, {user?.nickname}님!</h1>
      <img src={user?.avatar || ''} alt="avatar" />
      <button onClick={logout}>로그아웃</button>
    </div>
  );
}
```

---

## 🔑 JWT 토큰 사용

### 토큰 구조

JWT 토큰은 다음과 같은 payload를 포함합니다:

```json
{
  "sub": "user-id-uuid",
  "iat": 1702464000,
  "exp": 1703068800
}
```

- `sub`: 사용자 ID (UUID)
- `iat`: 발급 시간 (Unix timestamp)
- `exp`: 만료 시간 (Unix timestamp)

### 토큰 저장 위치

**localStorage 사용 (현재 구현)**
- ✅ 간단한 구현
- ✅ SPA에 적합
- ⚠️ XSS 공격에 주의 필요

**대안: httpOnly 쿠키**
- ✅ XSS 공격 방어
- ⚠️ CSRF 공격 대응 필요
- ⚠️ 구현 복잡도 증가

### 토큰 갱신

현재 구현은 토큰 만료 시 재로그인이 필요합니다. 추후 Refresh Token을 추가하여 자동 갱신을 구현할 수 있습니다.

---

## 🔒 보안 고려사항

### 1. HTTPS 사용
프로덕션 환경에서는 반드시 HTTPS를 사용하세요.

### 2. 환경 변수 보안
- `.env` 파일을 Git에 커밋하지 마세요
- CI/CD에서 환경 변수를 안전하게 주입하세요

### 3. JWT Secret
- 충분히 긴 랜덤 문자열 사용 (최소 32자)
- 정기적으로 변경 (프로덕션)

### 4. 토큰 만료 시간
- 짧을수록 안전하지만 사용자 경험 저하
- 기본값: 7일 (개발 편의성)
- 프로덕션: 1-24시간 권장 (Refresh Token과 함께)

### 5. CORS 설정
```typescript
// main.ts
app.enableCors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
});
```

---

## 🧪 테스트

### 수동 테스트 절차

1. **서버 시작**
   ```bash
   cd booklog-api
   npm run start:dev
   ```

2. **프론트엔드 시작**
   ```bash
   cd booklog-web
   npm run dev
   ```

3. **로그인 테스트**
   - http://localhost:8000/login 접속
   - "Google로 로그인" 클릭
   - Google 계정으로 로그인
   - 메인 페이지로 리다이렉트 확인

4. **토큰 확인**
   - 브라우저 개발자 도구 > Application > Local Storage
   - `accessToken` 키 확인

5. **인증 API 테스트**
   ```bash
   curl -H "Authorization: Bearer YOUR_TOKEN" \
        http://localhost:3000/api/auth/me
   ```

---

## 🐛 문제 해결

### 1. "Unauthorized" 에러
- 토큰이 localStorage에 제대로 저장되었는지 확인
- 토큰이 만료되지 않았는지 확인
- Authorization 헤더 형식 확인: `Bearer <token>`

### 2. Google OAuth 리다이렉트 실패
- Google Cloud Console에서 리다이렉트 URI 확인
- `GOOGLE_CALLBACK_URL` 환경 변수 확인

### 3. CORS 에러
- `FRONTEND_URL` 환경 변수 확인
- main.ts의 CORS 설정 확인

### 4. 데이터베이스 에러
- Prisma 마이그레이션 실행 확인
- User 테이블에 `provider`, `providerId` 컬럼 존재 확인

---

## 📚 추가 개선 사항

### 단기
- [ ] Refresh Token 구현
- [ ] 로그아웃 엔드포인트 추가
- [ ] 프로필 업데이트 API

### 중기
- [ ] Kakao, Naver OAuth 추가
- [ ] 이메일/비밀번호 로그인 추가
- [ ] 2FA (이중 인증)

### 장기
- [ ] Session 기반 인증 옵션
- [ ] OAuth 스코프 세분화
- [ ] 계정 연동 (여러 OAuth provider)

---

## 📖 참고 자료

- [NestJS Authentication](https://docs.nestjs.com/security/authentication)
- [Passport.js](http://www.passportjs.org/)
- [JWT.io](https://jwt.io/)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
