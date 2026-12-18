# 컬처포이즈 앱

컬처포이즈(대표 박향미)의 활동 분야를 소개하고 문의로 연결하는 반응형 웹앱입니다.

## 문서

- [PRD.md](PRD.md): 무엇을 만드는지 (서비스 기획서)
- [PLAN.md](PLAN.md): 어떤 순서로 만드는지 (작업 계획)
- [CLAUDE.md](CLAUDE.md): 작업 규칙
- [BACKUP.md](BACKUP.md): 백업·복구와 관리자 계정 만들기

## 실행

```
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다. 관리자 화면은 http://localhost:3000/admin 입니다.

## 명령어

| 명령어 | 하는 일 |
|---|---|
| `npm run lint` | 코드 규칙 검사 |
| `npm run build` | 배포용으로 만들어 보기 |
| `npm test` | 핵심 동작 테스트 |
| `npm run check:public` | 방문자에게 관리자 전용 자료가 보이지 않는지 점검 (시험 자료를 넣었다가 지움) |
| `npm run admin:create -- 이메일` | 관리자 계정 만들기 (처음 한 번) |
| `npm run backup:restore -- 파일` | 백업 파일로 되돌리기 (BACKUP.md 참고) |

## 폴더 구조

- `app/(site)`: 방문자 화면 (첫 화면, 분야 4개, 개인정보 안내)
- `app/admin`: 관리자 화면
- `components`: 화면 부품
- `lib`: 자료 읽기, 로그인 확인, 입력 검사
- `supabase/migrations`: 자료 창고 구조와 처음 자료
- `scripts`: 점검·관리 명령

## 비밀 값 파일

두 파일 모두 커밋하지 않습니다(`.gitignore`의 `.env*`). 값은 채팅이나 문서에 적지 않습니다.

- `.env`: 대표가 직접 넣는 서비스 토큰 (`SUPABASE_ACCESS_TOKEN`, `VERCEL_TOKEN`, `OPENAI_API_KEY` 등)
- `.env.local`: Supabase 프로젝트를 만들 때 받은 접속 정보 (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` 등)

Next.js는 두 파일을 모두 자동으로 읽습니다.
