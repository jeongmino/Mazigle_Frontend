"use client";

import { useMemo, useState } from "react";
import ResultLoading from "@/components/result/result-loading";

const tableGridClassName = "grid grid-cols-[minmax(0,1fr)_110px_100px_140px]";

function SummaryCard({ title, value, tone }) {
  const toneClassName = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-green-50 text-green-700",
    slate: "bg-slate-100 text-slate-700",
    amber: "bg-amber-50 text-amber-700",
  }[tone];

  return (
    <div
      className={[
        "rounded-xl px-4 py-4",
        toneClassName ?? "bg-slate-100 text-slate-700",
      ].join(" ")}
    >
      <div className="text-sm font-medium text-gray-500">{title}</div>
      <div className="mt-1 text-[18px] font-bold md:text-[20px]">{value}</div>
    </div>
  );
}

function FpDetailModal({ row, onClose }) {
  if (!row) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 px-4 py-8">
      <div className="max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xl font-semibold text-gray-900">{row.name}</h4>
              {row.badgeLabel ? (
                <span
                  className={[
                    "inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium",
                    row.badgeTone === "amber"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-100 text-slate-600",
                  ].join(" ")}
                >
                  {row.badgeLabel}
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-sm text-gray-500">{row.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            닫기
          </button>
        </div>

        <div className="grid gap-3 border-b border-gray-100 px-6 py-4 md:grid-cols-3">
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <div className="text-xs font-medium text-gray-500">투입량</div>
            <div className="mt-1 text-lg font-semibold text-gray-900">{row.effort}</div>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <div className="text-xs font-medium text-gray-500">모듈 FP</div>
            <div className="mt-1 text-lg font-semibold text-gray-900">{row.fp}</div>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <div className="text-xs font-medium text-gray-500">예상 비용</div>
            <div className="mt-1 text-lg font-semibold text-gray-900">{row.cost}</div>
          </div>
        </div>

        <div className="max-h-[52vh] overflow-y-auto px-6 py-5">
          <div className="mb-4 flex items-center justify-between">
            <h5 className="text-base font-semibold text-gray-900">FP 세부 항목</h5>
            <span className="text-xs text-gray-400">
              총 {row.fpDetails.length}개 기능
            </span>
          </div>

          <div className="space-y-3">
            {row.fpDetails.map((item) => (
              <div key={item.id} className="rounded-xl border border-gray-100 px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="font-medium text-gray-900">{item.name}</div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                      {item.fpType}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                      {item.complexity}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
                      {item.fpValue} FP
                    </span>
                  </div>
                </div>
                {item.description ? (
                  <p className="mt-2 text-sm text-gray-500">{item.description}</p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ModulesPanel({ loading, summaryCards, columnLabels, rows }) {
  const [selectedModuleId, setSelectedModuleId] = useState(null);

  const selectedRow = useMemo(
    () => rows.find((row) => row.moduleId === selectedModuleId) ?? null,
    [rows, selectedModuleId]
  );

  if (loading) {
    return (
      <ResultLoading
        title="AI 견적 생성 중"
        description="프로젝트 정보를 분석하여 견적을 생성하고 있습니다..."
      />
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <SummaryCard key={card.title} title={card.title} value={card.value} tone={card.tone} />
          ))}
        </div>

        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <h3 className="text-2xl font-semibold text-gray-900">모듈별 상세</h3>
            <p className="text-sm text-gray-400">행을 클릭하면 FP 세부 항목을 보실 수 있습니다.</p>
          </div>
          <div className="overflow-hidden rounded-xl border border-gray-100">
            <div className={`${tableGridClassName} items-center gap-4 bg-gray-50 px-5 py-4 text-sm font-medium text-gray-400`}>
              <div className="pr-4 text-left">모듈명</div>
              <div className="justify-self-end text-right">{columnLabels.secondary}</div>
              <div className="justify-self-end text-right">{columnLabels.tertiary}</div>
              <div className="justify-self-end text-right">{columnLabels.quaternary}</div>
            </div>

            <div className="divide-y divide-gray-100 bg-white">
              {rows.map((row) => {
                const isClickable = Boolean(row.fpDetails?.length);
                return (
                  <button
                    key={row.moduleId ?? row.name}
                    type="button"
                    onClick={() => {
                      if (isClickable) {
                        setSelectedModuleId(row.moduleId);
                      }
                    }}
                    className={[
                      tableGridClassName,
                      "w-full gap-4 px-5 py-5 text-left",
                      isClickable ? "transition hover:bg-slate-50" : "cursor-default",
                    ].join(" ")}
                  >
                    <div className="pr-4 text-left">
                      <div className="flex items-center gap-2">
                        <div className="font-semibold text-gray-800">{row.name}</div>
                        {row.badgeLabel ? (
                          <span
                            className={[
                              "inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium",
                              row.badgeTone === "amber"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-600",
                            ].join(" ")}
                          >
                            {row.badgeLabel}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-1 text-sm text-gray-500">{row.description}</div>
                    </div>
                    <div className="justify-self-end text-right font-medium text-gray-700">
                      {row.effort}
                    </div>
                    <div className="justify-self-end text-right font-medium text-gray-700">
                      {row.fp}
                    </div>
                    <div className="justify-self-end text-right font-medium text-gray-700">
                      {row.cost}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <FpDetailModal row={selectedRow} onClose={() => setSelectedModuleId(null)} />
    </>
  );
}
