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

1. **DB 스키마 적용**: [`supabase/migrations/0001_init_schema.sql`](./supabase/migrations/0001_init_schema.sql) 내용을 Supabase 대시보드 → SQL Editor에 붙여넣고 실행하세요. (테이블 생성 + RLS 정책까지 한 번에 적용됩니다.)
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

## 다음 스프린트 (S1)
F1 증상 기록 + F3 약/연고/영양제 + F12 홈 대시보드. (PRD §8 로드맵 참고)
