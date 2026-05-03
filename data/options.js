export const industryOptions = [
  {
    id: "manufacturing",
    title: "제조업",
    description: "자동차, 전자, 화학, 철강 등 제조 산업",
    icon: "Factory",
  },
  {
    id: "finance",
    title: "금융업",
    description: "은행, 보험, 증권, 카드사 등 금융 산업",
    icon: "CreditCard",
  },
  {
    id: "automotive",
    title: "자동차업",
    description: "자동차 제조, 판매, 서비스 산업",
    icon: "Car",
  },
  {
    id: "retail",
    title: "유통업",
    description: "백화점, 마트, 온라인 쇼핑몰 등 유통 산업",
    icon: "ShoppingCart",
  },
  {
    id: "healthcare",
    title: "의료업",
    description: "병원, 제약, 의료기기 등 의료 산업",
    icon: "Heart",
  },
  {
    id: "education",
    title: "교육업",
    description: "학교, 학원, 온라인 교육 등 교육 산업",
    icon: "GraduationCap",
  },
  {
    id: "logistics",
    title: "물류업",
    description: "운송, 배송, 창고 관리 등 물류 산업",
    icon: "Plane",
  },
  {
    id: "construction",
    title: "건설업",
    description: "건축, 토목, 인프라 등 건설 산업",
    icon: "Building2",
  },
  {
    id: "it_software",
    title: "IT/소프트웨어",
    description: "소프트웨어 개발, IT 서비스 등 기술 산업",
    icon: "Settings",
  },
  {
    id: "media_entertainment",
    title: "미디어/엔터테인먼트",
    description: "방송, 게임, 콘텐츠 제작 등 미디어 산업",
    icon: "Globe",
  },
  {
    id: "energy",
    title: "에너지업",
    description: "전력, 가스, 석유 등 에너지 산업",
    icon: "Cloud",
  },
  {
    id: "other",
    title: "기타",
    description: "기타 산업 분야",
    icon: "Settings",
  },
];

export const projectTypeOptions = [
  {
    id: "erp",
    title: "ERP 시스템",
    description: "전사적 자원 관리 시스템",
    icon: "Settings",
  },
  {
    id: "crm",
    title: "CRM 시스템",
    description: "고객 관계 관리 시스템",
    icon: "Building2",
  },
  {
    id: "web_platform",
    title: "웹 플랫폼",
    description: "웹 기반 비즈니스 플랫폼",
    icon: "Globe",
  },
  {
    id: "mobile_app",
    title: "모바일 앱",
    description: "iOS/Android 모바일 애플리케이션",
    icon: "Smartphone",
  },
  {
    id: "data_platform",
    title: "데이터 플랫폼",
    description: "빅데이터 처리 및 분석 플랫폼",
    icon: "Database",
  },
  {
    id: "cloud_service",
    title: "클라우드 서비스",
    description: "클라우드 기반 SaaS 서비스",
    icon: "Cloud",
  },
  {
    id: "legacy_modernization",
    title: "레거시 현대화",
    description: "기존 시스템 현대화 및 마이그레이션",
    icon: "Settings",
  },
  {
    id: "security_system",
    title: "보안 시스템",
    description: "정보 보안 및 인증 시스템",
    icon: "Settings",
  },
  {
    id: "ecommerce_platform",
    title: "이커머스 플랫폼",
    description: "온라인 쇼핑몰 및 결제 시스템",
    icon: "ShoppingCart",
  },
  {
    id: "bi_analytics_system",
    title: "BI/분석 시스템",
    description: "비즈니스 인텔리전스 및 분석 도구",
    icon: "Database",
  },
  {
    id: "business_automation",
    title: "업무 자동화",
    description: "업무 프로세스 자동화 시스템",
    icon: "Settings",
  },
  {
    id: "other_system",
    title: "기타",
    description: "기타 IT 프로젝트 유형",
    icon: "Settings",
  },
];

export function findIndustryOptionById(id) {
  return industryOptions.find((option) => option.id === id) ?? null;
}

export function findProjectTypeOptionById(id) {
  return projectTypeOptions.find((option) => option.id === id) ?? null;
}

export function findIndustryOptionByTitle(title) {
  return industryOptions.find((option) => option.title === title) ?? null;
}

export function findProjectTypeOptionByTitle(title) {
  return projectTypeOptions.find((option) => option.title === title) ?? null;
}
