# 이겨내야지 (gyeonaeyaji)

건강 증상 일지 앱. 상세 요구사항은 [`PRD_증상일지앱_v2.1.md`](./PRD_증상일지앱_v2.1.md) 참고.

## 스택
React + Vite + Tailwind CSS (PWA) · Supabase (Postgres, Auth, Storage) · Netlify

## 로컬 실행
```bash
npm install
npm run dev
```

`.env`에는 이미 개발용 Supabase 프로젝트 키가 채워져 있습니다 (`.env.example` 참고). 다른 Supabase 프로젝트를 쓰려면 `.env`의 값을 교체하세요.

## 이 저장소에서 아직 자동화되지 않은 수동 단계

Claude Code가 실행 중인 환경에 `gh`/`netlify` CLI가 없고 Supabase에 대한 쓰기 권한 키(service role)도 없어, 아래 3가지는 사용자가 직접 진행해야 합니다.

1. **DB 스키마 적용**: `supabase/migrations/` 아래 SQL 파일들을 번호 순서대로 Supabase 대시보드 → SQL Editor에 붙여넣고 실행하세요.
   - [`0001_init_schema.sql`](./supabase/migrations/0001_init_schema.sql): 전 테이블 + RLS 정책
   - [`0002_meal_photos_storage.sql`](./supabase/migrations/0002_meal_photos_storage.sql): 음식 사진용 Storage 버킷(`meal-photos`) + RLS (F9)
2. **GitHub 원격 저장소 연결**: GitHub에서 새 저장소를 만든 뒤,
   ```bash
   git remote add origin <저장소 URL>
   git push -u origin main
   ```
3. **Netlify 배포 연결**: Netlify 대시보드에서 "Import from Git"으로 위 GitHub 저장소를 선택하세요. 빌드 명령(`npm run build`)과 배포 디렉토리(`dist`)는 [`netlify.toml`](./netlify.toml)에 이미 설정되어 있어 별도 입력이 필요 없습니다.

## 개발 원칙 (PRD §5.5)
- 한 세션 = 한 기능. 여러 기능을 한 번에 요청하지 않는다.
- 기능이 인수 기준을 통과할 때마다 git 커밋한다. 문제가 생기면 직전 커밋으로 되돌린 뒤 더 작게 쪼개 재시도한다.
- UI 문자열은 `src/strings/strings.ko.ts`에서만 관리한다.
- 색상 등 디자인 값은 `src/styles/index.css`의 `@theme` 토큰만 사용한다. 임의 하드코딩 금지.

## 진행 상황
- S0 환경 구축, S1 인증+F1+F3+F12, S2 F6+F7, S3 F2+F9+F8 완료
- 이메일 회원가입/로그인은 제거했으며 현재는 비회원 미리보기로 모든 화면에 바로 접근 가능. 인증은 추후 SNS 간편가입으로 교체 예정
- F5 복약 알림(웹푸시)은 VAPID/Edge Function/pg_cron 배포가 필요해 별도 세션 예정
- F8 날씨는 Open-Meteo(API 키 불필요)로 구현. 개발 샌드박스 네트워크가 `api.open-meteo.com`(날씨 예보)을 막고 있어 기온/습도/기압은 이 환경에서 미확인 상태 — 실제 배포 환경/기기에서 확인 필요 (`air-quality-api.open-meteo.com`은 정상 확인됨)
