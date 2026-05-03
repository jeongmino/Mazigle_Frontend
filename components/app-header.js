import Link from "next/link";
import LogoMark from "@/components/logo-mark";

export default function AppHeader() {
  return (
    <>
      <div className="h-[7px] bg-mazigle-top" />
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex min-h-[136px] max-w-[1440px] items-center justify-between px-4 py-4 md:px-6">
          <div className="flex items-center space-x-4">
            <div className="flex items-center gap-2">
              <LogoMark className="h-[104px] w-[112px] shrink-0 object-contain" />
              <span className="text-lg font-semibold text-gray-800">Mazigle</span>
            </div>
          </div>

          <div className="flex space-x-3 pr-3">
            <Link
              href="/admin"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-200 hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              관리자
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
