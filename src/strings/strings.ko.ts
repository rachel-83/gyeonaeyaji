/**
 * UI 문자열 단일 소스. PRD §5.5 원칙 — 라벨 오염 방지를 위해 모든 화면 문자열은 이 파일을 통해서만 사용한다.
 * 기능(F1, F2, ...)이 추가될 때마다 해당 기능의 키 그룹을 이 객체에 추가한다.
 */
export const strings = {
  app: {
    name: '이겨내야지',
    tagline: '나의 건강 증상 일지',
  },
  common: {
    medicalDisclaimer: '이 정보는 의학적 진단이나 치료를 대신하지 않습니다.',
  },
} as const
