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
    save: '저장',
    cancel: '취소',
  },
  auth: {
    loginTitle: '로그인',
    signupTitle: '회원가입',
    email: '이메일',
    password: '비밀번호',
    loginButton: '로그인',
    signupButton: '회원가입',
    switchToSignup: '계정이 없으신가요? 회원가입',
    switchToLogin: '이미 계정이 있으신가요? 로그인',
    signupSuccessNeedsConfirm: '가입 확인 메일을 보냈어요. 메일함을 확인해주세요.',
    logout: '로그아웃',
  },
  symptom: {
    newTitle: '증상 기록',
    bodyPartLabel: '어디가 아프세요?',
    symptomTypeLabel: '어떤 증상인가요?',
    severityLabel: '얼마나 심한가요?',
    startedAtLabel: '시작일',
    otherTypeLabel: '증상을 직접 입력해주세요 (선택)',
    saveButton: '저장',
  },
  medication: {
    newTitle: '약/연고/영양제 등록',
    categoryLabel: '어떤 종류인가요?',
    categoryOral: '복용약',
    categoryTopical: '외용제',
    categorySupplement: '영양제',
    nameLabel: '이름',
    namePlaceholder: '예) 타이레놀',
    appliedBodyPartLabel: '바른 부위',
    appliedBodyPartPlaceholder: '예) 오른쪽 팔',
    saveButton: '저장',
  },
  home: {
    title: '오늘',
    ongoingSymptoms: '진행 중 증상',
    todayMedications: '오늘 복용약',
    emptyState: '아직 기록이 없어요. 아래에서 첫 기록을 시작해보세요.',
    dayCount: (n: number) => `${n}일째 지속 중`,
    endSymptom: '종료',
    addSymptom: '+ 증상 기록',
    addMedication: '+ 약 등록',
    noMedications: '등록된 약이 없어요.',
    doseDone: '복용 완료',
    doseTaken: '복용함',
  },
} as const
