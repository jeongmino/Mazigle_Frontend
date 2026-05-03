import "./globals.css";

export const metadata = {
  title: "Mazigle Auto Quotation",
  description: "대기업을 대상으로 한 IT 프로젝트 견적 자동 생성 시스템",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
