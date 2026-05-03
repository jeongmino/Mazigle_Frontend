import { Calendar, ChartColumn, GitBranch } from "lucide-react";

const iconMap = {
  ChartColumn,
  GitBranch,
  Calendar,
};

export default function ResultTabs({ tabs, activeTab, onChange, readiness = {} }) {
  return (
    <nav className="flex space-x-8 px-6">
      {tabs.map((tab) => {
        const Icon = iconMap[tab.icon];
        const isActive = activeTab === tab.id;
        const isReady = readiness[tab.id] ?? true;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              if (isReady) {
                onChange(tab.id);
              }
            }}
            disabled={!isReady}
            className={[
              "flex items-center gap-2 border-b-2 px-1 py-4 text-sm font-medium transition-colors",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500",
              !isReady ? "cursor-not-allowed opacity-50" : "",
              isActive
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700",
            ].join(" ")}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
            {!isReady ? (
              <span className="inline-flex rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                준비중
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}
