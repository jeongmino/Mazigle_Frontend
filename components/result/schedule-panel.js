"use client";

import { useMemo, useState } from "react";
import ResultLoading from "@/components/result/result-loading";

function StageCard({ row, index }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wide text-indigo-500">
            단계 {index + 1}
          </div>
          <h4 className="mt-1 text-lg font-semibold text-slate-900">{row.name}</h4>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {row.startWeek}주차 시작 · {row.durationWeeks}주 진행
          </p>
        </div>
        <div className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
          {row.startWeek}~{row.startWeek + row.durationWeeks - 1}주
        </div>
      </div>

      {row.isDelta ? (
        <div className="mt-2 inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
          Delta
        </div>
      ) : null}

      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={row.isDelta ? "h-full rounded-full bg-amber-400" : "h-full rounded-full bg-indigo-400"}
          style={{
            marginLeft: `${row.startPercent}%`,
            width: `${row.widthPercent}%`,
          }}
        />
      </div>
    </div>
  );
}

function GanttRow({ row }) {
  const left = `${row.startPercent}%`;
  const width = `${row.widthPercent}%`;
  const barLabel = `${row.name} (${row.startWeek}W / ${row.durationWeeks}주)`;
  const showOutsideLabel = row.widthPercent < 18;
  const placeLabelOnLeft = row.startPercent + row.widthPercent > 82;

  return (
    <div key={row.name} className="grid grid-cols-[190px_1fr] items-center">
      <div className="pr-3 text-[11px] text-gray-500">{row.name}</div>
      <div className="relative h-7 rounded-sm border border-indigo-100/60 bg-white/50">
        <div
          className={`absolute top-1/2 h-4 -translate-y-1/2 rounded shadow-sm ${
            row.isDelta ? "bg-amber-400" : "bg-indigo-400"
          }`}
          style={{ left, width }}
          title={barLabel}
        />

        {showOutsideLabel ? (
          <div
            className="absolute top-1/2 max-w-[220px] -translate-y-1/2 whitespace-nowrap rounded bg-white/90 px-2 py-0.5 text-[9px] font-medium leading-4 text-slate-600 shadow-sm ring-1 ring-slate-200"
            style={
              placeLabelOnLeft
                ? { right: `calc(${100 - row.startPercent}% + 8px)` }
                : { left: `calc(${left} + ${width} + 8px)` }
            }
            title={barLabel}
          >
            <span className="block truncate">{barLabel}</span>
          </div>
        ) : (
          <div
            className="absolute top-1/2 -translate-y-1/2 rounded px-2 text-[9px] font-medium leading-4 text-indigo-900"
            style={{ left, width }}
            title={barLabel}
          >
            <span className="block truncate">{barLabel}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SchedulePanel({ loading, loaded, schedule }) {
  const [showDetailedTimeline, setShowDetailedTimeline] = useState(false);

  const scheduleMeta = useMemo(() => {
    if (!schedule) {
      return null;
    }

    return {
      totalWeeks: schedule.summary.calendarDurationWeeks,
      totalMonths: schedule.summary.calendarDurationMonthsApprox,
      totalStages: schedule.rows.length,
      deltaWeeks: schedule.summary.deltaAddedWeeks ?? 0,
    };
  }, [schedule]);

  if (loading || !loaded) {
    return (
      <section className="space-y-5">
        <h3 className="text-2xl font-semibold text-gray-900">프로젝트 일정</h3>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <ResultLoading
            title="프로젝트 일정을 생성하고 있습니다"
            description="AI가 일정 산출을 마무리하는 중입니다..."
            variant="placeholder"
          />
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <h3 className="text-2xl font-semibold text-gray-900">프로젝트 일정</h3>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-5 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-4 text-sm text-slate-600 xl:grid-cols-5">
          <div>
            <div className="text-xs text-slate-400">전통 PM</div>
            <div className="font-semibold">{schedule.summary.baselinePersonMonthsTraditional} PM</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">AI 보정 PM</div>
            <div className="font-semibold">{schedule.summary.aiAssistedPersonMonths} PM</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">달력상 기간</div>
            <div className="font-semibold">
              {schedule.summary.calendarDurationWeeks}주 / {schedule.summary.calendarDurationMonthsApprox}개월
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">추가 주차</div>
            <div className="font-semibold">+{schedule.summary.deltaAddedWeeks ?? 0}주</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">단계 수</div>
            <div className="font-semibold">{scheduleMeta.totalStages}단계</div>
          </div>
        </div>

        <div className="mb-5 rounded-xl border border-indigo-100 bg-indigo-50 px-5 py-4">
          <div className="text-sm font-medium text-indigo-700">일정 요약</div>
          <div className="mt-1 text-lg font-semibold text-slate-900">
            총 {scheduleMeta.totalWeeks}주 / {scheduleMeta.totalStages}단계로 진행합니다.
          </div>
          <div className="mt-2 text-sm leading-6 text-slate-600">
            단계별 시작 시점과 진행 기간을 먼저 보고, 필요할 때만 상세 타임라인을 확인하는 구조입니다.
          </div>
        </div>

        <div className="space-y-3">
          {schedule.rows.map((row, index) => (
            <StageCard key={row.name} row={row} index={index} />
          ))}
        </div>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={() => setShowDetailedTimeline((current) => !current)}
            className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            {showDetailedTimeline ? "상세 타임라인 숨기기" : "상세 타임라인 보기"}
          </button>

          {showDetailedTimeline ? (
            <div className="mt-4 rounded-md bg-indigo-50 p-4">
              <div className="relative min-h-[360px]">
                <div className="mb-4 grid grid-cols-[190px_1fr]">
                  <div />
                  <div
                    className="grid text-center text-[10px] text-gray-400"
                    style={{
                      gridTemplateColumns: `repeat(${schedule.totalWeeks}, minmax(0, 1fr))`,
                    }}
                  >
                    {schedule.labels.map((label) => (
                      <div key={label}>{label}</div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {schedule.rows.map((row) => (
                    <GanttRow key={row.name} row={row} />
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
