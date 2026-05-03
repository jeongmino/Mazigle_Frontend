export const resultTabLabels = [
  {
    id: "modules",
    label: "모듈",
    icon: "ChartColumn",
  },
  {
    id: "architecture",
    label: "아키텍처",
    icon: "GitBranch",
  },
  {
    id: "schedule",
    label: "일정",
    icon: "Calendar",
  },
];

export const defaultResultContext = {
  industryId: "education",
  customer: "교육업 대기업",
  industry: "교육업",
  projectTypeId: "crm",
  projectType: "CRM 시스템",
  additionalInstructions: "",
};

export const resultChatMessages = {
  requestItems: [
    "모듈별 견적",
    "시스템 아키텍처 다이어그램",
    "프로젝트 일정",
  ],
  requestTime: "오후 01:04",
  responseTime: "오후 01:04",
  responseSummary: [
    "코딩 학원 맞춤형 CRM + 학습 관리 시스템 분석을 제공해드리겠습니다.",
    "학생별 코딩 실력을 진단하고, AI 기반으로 문제를 자동 배분하며, 코드 자동 채점까지 연동되는 통합 플랫폼으로 설계했습니다. 대기업 교육사 규모에 맞게 다중 지점 관리 및 학부모 리포트 기능도 포함했습니다.",
  ],
};

export const modulesSummary = {
  totalManMonths: "18개월",
  totalEstimate: "₩180,000,000",
};

export const moduleRows = [
  {
    name: "학생 CRM 및 회원 관리",
    description:
      "학생 프로필, 수강 이력, 출결 관리, 학부모 연동, 다중 지점 관리 기능",
    manMonths: "2개월",
    unitPrice: "₩10,000,000",
  },
  {
    name: "실력 진단 및 레벨 평가 시스템",
    description:
      "초기 진단 테스트, 코딩 실력 레벨링(단계별 분류), 지속적 실력 추적 및 이력 관리",
    manMonths: "2개월",
    unitPrice: "₩10,000,000",
  },
  {
    name: "문제 은행 및 커리큘럼 관리",
    description:
      "문제 등록/분류(언어별·난이도별·유형별), 커리큘럼 설계 도구, 문제 태깅 및 검색",
    manMonths: "2.5개월",
    unitPrice: "₩10,000,000",
  },
  {
    name: "AI 기반 문제 자동 배분 엔진",
    description:
      "학생 레벨에 따른 맞춤 문제 자동 추천·배분, 적응형 학습 알고리즘, 오답 기반 재출제 로직",
    manMonths: "3개월",
    unitPrice: "₩10,000,000",
  },
  {
    name: "코드 자동 채점 시스템 (Auto Judge)",
    description:
      "다중 언어 지원(Python, Java, C++ 등) 코드 실행 및 채점, 테스트케이스 관리, 실행 시간·메모리 제한, 보안 샌드박스 환경",
    manMonths: "3.5개월",
    unitPrice: "₩10,000,000",
  },
  {
    name: "학습 현황 대시보드 및 리포트",
    description:
      "학생·강사·관리자별 대시보드, 학습 진도 시각화, 학부모용 주간/월간 리포트 자동 발송",
    manMonths: "2개월",
    unitPrice: "₩10,000,000",
  },
  {
    name: "강사 관리 및 수업 운영 도구",
    description:
      "강사별 학생 배정, 수업 일정 관리, 과제 출제 도구, 강사 평가 기능",
    manMonths: "1.5개월",
    unitPrice: "₩10,000,000",
  },
  {
    name: "통합 운영·권한·감사 로그",
    description:
      "관리자 권한 분리, 운영 이벤트 로그, 센터별 접근 정책 및 공지 관리",
    manMonths: "1.5개월",
    unitPrice: "₩10,000,000",
  },
];

export const architectureDiagram = {
  actors: [
    "학생 (웹/앱)",
    "강사 (관리 콘솔)",
    "학부모 (리포트 앱)",
    "관리자 (어드민)",
  ],
  topNodes: ["Web Frontend", "API Gateway"],
  serviceNodes: [
    {
      title: "레벨 평가 서비스",
      subtitle: "진단 테스트·레벨링",
    },
    {
      title: "CRM 서비스",
      subtitle: "학생·수업·수납 관리",
    },
    {
      title: "리포트 서비스",
      subtitle: "대시보드·통계",
    },
    {
      title: "Auto Judge 서비스",
      subtitle: "자동 채점 엔진",
    },
  ],
  lowerNodes: [
    "AI 문제 배분 엔진",
    "채점 결과 DB",
    "CRM DB",
    "Message Queue",
    "문제 은행 DB",
    "Redis Cache",
    "알림 서비스",
    "샌드박스 실행 환경",
  ],
};

export const scheduleMeta = {
  months: [
    "2026-05-01",
    "2026-06-01",
    "2026-07-01",
    "2026-08-01",
    "2026-09-01",
    "2026-10-01",
    "2026-11-01",
    "2026-12-01",
  ],
  baselinePositionPercent: 5.4,
};

export const scheduleRows = [
  {
    name: "요구사항 분석 및 설계",
    start: 0,
    end: 8,
    row: 0,
  },
  {
    name: "학생 CRM 모듈 개발",
    start: 6,
    end: 18,
    row: 1,
  },
  {
    name: "실력 진단 및 레벨 평가",
    start: 9,
    end: 33,
    row: 2,
  },
  {
    name: "AI 문제 배분 엔진",
    start: 22,
    end: 42,
    row: 3,
  },
  {
    name: "코드 자동 채점 시스템",
    start: 22,
    end: 62,
    row: 4,
  },
  {
    name: "리포트 및 대시보드",
    start: 33,
    end: 52,
    row: 5,
  },
  {
    name: "통합 테스트 및 QA",
    start: 57,
    end: 73,
    row: 6,
  },
  {
    name: "배포 및 운영 안정화",
    start: 69,
    end: 80,
    row: 7,
  },
  {
    name: "정식 오픈 및 운영 이관",
    start: 80,
    end: 89,
    row: 8,
  },
];
