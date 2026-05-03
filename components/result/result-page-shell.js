"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { defaultResultContext, resultTabLabels } from "@/data/result-mock";
import {
  buildAssistantTurn,
  buildArchitectureView,
  buildEstimateApiUrl,
  buildModulesView,
  buildResultApiUrl,
  buildReviewView,
  buildScheduleView,
  buildSidebarMessages,
} from "@/data/result-transformers";
import ResultSidebar from "@/components/result/result-sidebar";
import ResultTabs from "@/components/result/result-tabs";
import ModulesPanel from "@/components/result/modules-panel";
import ArchitecturePanel from "@/components/result/architecture-panel";
import SchedulePanel from "@/components/result/schedule-panel";
import {
  findIndustryOptionById,
  findIndustryOptionByTitle,
  findProjectTypeOptionById,
  findProjectTypeOptionByTitle,
} from "@/data/options";

const RESULT_CONTEXT_STORAGE_KEY = "mazigle-result-context";

function resolveIndustryId(candidateId, candidateTitle, fallbackId) {
  return (
    findIndustryOptionById(candidateId)?.id ||
    findIndustryOptionByTitle(candidateTitle)?.id ||
    fallbackId
  );
}

function resolveProjectTypeId(candidateId, candidateTitle, fallbackId) {
  return (
    findProjectTypeOptionById(candidateId)?.id ||
    findProjectTypeOptionByTitle(candidateTitle)?.id ||
    fallbackId
  );
}

export default function ResultPageShell({ searchParams }) {
  const router = useRouter();
  const fallbackContext = useMemo(
    () => ({
      customer:
        searchParams?.customer?.trim() || defaultResultContext.customer,
      industryId:
        resolveIndustryId(
          searchParams?.industryId?.trim(),
          searchParams?.industry?.trim() || defaultResultContext.industry,
          defaultResultContext.industryId
        ),
      industry:
        searchParams?.industry?.trim() || defaultResultContext.industry,
      projectTypeId:
        resolveProjectTypeId(
          searchParams?.projectTypeId?.trim(),
          searchParams?.projectType?.trim() || defaultResultContext.projectType,
          defaultResultContext.projectTypeId
        ),
      projectType:
        searchParams?.projectType?.trim() || defaultResultContext.projectType,
      additionalInstructions:
        searchParams?.additionalInstructions?.trim() ||
        defaultResultContext.additionalInstructions,
    }),
    [searchParams]
  );
  const [context, setContext] = useState(fallbackContext);
  const [contextHydrated, setContextHydrated] = useState(false);
  const [resultPayload, setResultPayload] = useState(null);
  const [resultLoading, setResultLoading] = useState(true);
  const [resultError, setResultError] = useState("");
  const [followupInput, setFollowupInput] = useState("");
  const [pendingFollowup, setPendingFollowup] = useState(null);
  const [followupTurns, setFollowupTurns] = useState([]);
  const [initialContextSnapshot, setInitialContextSnapshot] = useState(null);
  const [initialAssistantTurn, setInitialAssistantTurn] = useState(null);
  const [panelReadiness, setPanelReadiness] = useState({
    modules: false,
    architecture: false,
    schedule: false,
  });
  const [panelLoading, setPanelLoading] = useState({
    modules: true,
    architecture: false,
    schedule: false,
  });

  const [activeResultTab, setActiveResultTab] = useState("modules");

  useEffect(() => {
    if (typeof window === "undefined") {
      setContextHydrated(true);
      return;
    }

    const storedValue = window.sessionStorage.getItem(RESULT_CONTEXT_STORAGE_KEY);

    if (!storedValue) {
      setContextHydrated(true);
      return;
    }

    try {
      const parsedValue = JSON.parse(storedValue);

      setContext({
        industryId: resolveIndustryId(
          parsedValue.industryId,
          parsedValue.industry,
          fallbackContext.industryId
        ),
        customer: parsedValue.customer || fallbackContext.customer,
        industry: parsedValue.industry || fallbackContext.industry,
        projectTypeId: resolveProjectTypeId(
          parsedValue.projectTypeId,
          parsedValue.projectType,
          fallbackContext.projectTypeId
        ),
        projectType: parsedValue.projectType || fallbackContext.projectType,
        additionalInstructions:
          parsedValue.additionalInstructions ||
          fallbackContext.additionalInstructions,
      });
    } catch {
      setContext(fallbackContext);
    }
    setContextHydrated(true);
  }, [fallbackContext]);

  useEffect(() => {
    if (!initialContextSnapshot && context.industryId && context.projectTypeId) {
      setInitialContextSnapshot(context);
    }
  }, [initialContextSnapshot, context]);

  useEffect(() => {
    if (!contextHydrated || !context.industryId || !context.projectTypeId) {
      return;
    }

    let cancelled = false;

    async function loadBaselineResult() {
      setResultLoading(true);
      setResultError("");
      setInitialAssistantTurn(null);
      setPanelReadiness({
        modules: false,
        architecture: false,
        schedule: false,
      });
      setPanelLoading({
        modules: true,
        architecture: false,
        schedule: false,
      });
      const requestExtraInfo = context.additionalInstructions?.trim() ?? "";

      try {
        const baselinePromise = fetch(
          buildResultApiUrl(context.industryId, context.projectTypeId)
        );
        const estimatePromise = requestExtraInfo
          ? fetch(buildEstimateApiUrl(), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                industryId: context.industryId,
                serviceTypeId: context.projectTypeId,
                extraInfo: requestExtraInfo,
                userRequestedItems: ["모듈별 견적", "아키텍처", "일정", "가격"],
              }),
            })
          : null;

        const baselineResponse = await baselinePromise;
        if (!baselineResponse.ok) {
          throw new Error("baseline result request failed");
        }
        const baselinePayload = await baselineResponse.json();

        let estimatePayload = null;
        if (estimatePromise) {
          const estimateResponse = await estimatePromise;
          if (!estimateResponse.ok) {
            const detail = await estimateResponse.text();
            throw new Error(
              `delta estimate request failed (${estimateResponse.status}): ${detail || "unknown error"}`
            );
          }
          estimatePayload = await estimateResponse.json();
        }

        if (!cancelled) {
          setResultPayload({
            baselineResult: baselinePayload,
            estimatePayload,
            architecturePayload: null,
            schedulePayload: null,
            requestExtraInfo,
          });
          setPanelReadiness({
            modules: true,
            architecture: true,
            schedule: true,
          });
          setPanelLoading({
            modules: false,
            architecture: false,
            schedule: false,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setResultPayload(null);
          setResultError(String(error?.message || "baseline 데이터를 불러오지 못했습니다."));
          setPanelLoading({
            modules: false,
            architecture: false,
            schedule: false,
          });
        }
      } finally {
        if (!cancelled) {
          setResultLoading(false);
        }
      }
    }

    loadBaselineResult();

    return () => {
      cancelled = true;
    };
  }, [contextHydrated, context.industryId, context.projectTypeId, context.additionalInstructions]);

  useEffect(() => {
    if (!pendingFollowup || !resultPayload) {
      return;
    }
    if (resultPayload.requestExtraInfo !== pendingFollowup.requestExtraInfo) {
      return;
    }

    const assistant = buildAssistantTurn(resultPayload, context);
    setFollowupTurns((current) => [
      ...current,
      {
        userText: pendingFollowup.text,
        assistant,
      },
    ]);
    setPendingFollowup(null);
  }, [pendingFollowup, resultPayload, context]);

  useEffect(() => {
    if (!pendingFollowup || resultLoading || !resultError) {
      return;
    }

    setFollowupTurns((current) => [
      ...current,
      {
        userText: pendingFollowup.text,
        assistant: {
          responseSummary: [resultError],
          followupGuide: [],
          review: {
            requiresHumanReview: true,
            warnings: [resultError],
            questions: [],
            runtime: null,
          },
        },
      },
    ]);
    setPendingFollowup(null);
  }, [pendingFollowup, resultLoading, resultError]);

  useEffect(() => {
    if (!resultPayload || initialAssistantTurn) {
      return;
    }

    setInitialAssistantTurn(buildAssistantTurn(resultPayload, context));
  }, [resultPayload, initialAssistantTurn, context]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.sessionStorage.setItem(RESULT_CONTEXT_STORAGE_KEY, JSON.stringify(context));
  }, [context]);

  useEffect(() => {
    if (typeof window === "undefined" || !contextHydrated) {
      return;
    }

    if (window.location.pathname !== "/result") {
      return;
    }

    if (!window.location.search) {
      return;
    }

    window.history.replaceState(window.history.state, "", "/result");
  }, [contextHydrated]);

  const handleTabChange = (nextTab) => {
    setActiveResultTab(nextTab);
  };

  useEffect(() => {
    if (activeResultTab === "architecture" && !panelReadiness.architecture) {
      setActiveResultTab("modules");
      return;
    }
    if (activeResultTab === "schedule" && !panelReadiness.schedule) {
      setActiveResultTab(panelReadiness.architecture ? "architecture" : "modules");
    }
  }, [activeResultTab, panelReadiness]);

  const handleNewProject = () => {
    router.push("/");
  };

  const handleSubmitFollowup = () => {
    const trimmed = followupInput.trim();
    if (!trimmed || resultLoading) {
      return;
    }

    const nextAdditionalInstructions = context.additionalInstructions?.trim()
      ? `${context.additionalInstructions.trim()}\n\n추가 요청:\n${trimmed}`
      : trimmed;
    setPendingFollowup({
      text: trimmed,
      requestExtraInfo: nextAdditionalInstructions,
    });
    setFollowupInput("");
    setContext((current) => ({
      ...current,
      additionalInstructions: nextAdditionalInstructions,
    }));
  };

  const sidebarMessages = useMemo(() => {
    if (!resultPayload) {
      return {
        requestItems: ["모듈 baseline", "시스템 아키텍처 그래프", "AI-assisted 일정 baseline"],
        requestTime: "방금",
        responseTime: "방금",
        responseSummary: resultError
          ? [resultError]
          : ["baseline 데이터를 불러오는 중입니다..."],
        followupGuide: [],
        followupTurns,
        pendingFollowupTurn: pendingFollowup
          ? {
              userText: pendingFollowup.text,
              assistant: {
                responseSummary: ["추가 요구사항을 분석하고 있습니다..."],
                followupGuide: [],
                review: null,
              },
            }
          : null,
      };
    }

    const liveMessages = buildSidebarMessages(resultPayload, context);
    return {
      ...liveMessages,
      responseSummary: initialAssistantTurn?.responseSummary ?? liveMessages.responseSummary,
      followupGuide: initialAssistantTurn?.followupGuide ?? liveMessages.followupGuide,
      review: initialAssistantTurn?.review ?? liveMessages.review,
      followupTurns,
      pendingFollowupTurn: pendingFollowup
        ? {
            userText: pendingFollowup.text,
            assistant: {
              responseSummary: ["추가 요구사항을 분석하고 있습니다..."],
              followupGuide: [],
              review: null,
            },
          }
        : null,
    };
  }, [resultPayload, resultError, context, followupTurns, initialAssistantTurn, pendingFollowup]);

  const modulesView = useMemo(() => {
    if (!resultPayload) {
      return {
        summaryCards: [],
        columnLabels: { secondary: "투입량", tertiary: "FP", quaternary: "예상 비용" },
        rows: [],
      };
    }
    return buildModulesView(resultPayload, context);
  }, [resultPayload, context]);

  const scheduleView = useMemo(() => {
    if (!resultPayload) {
      return null;
    }
    return buildScheduleView(resultPayload);
  }, [resultPayload]);

  const reviewView = useMemo(() => {
    if (!resultPayload) {
      return null;
    }
    return buildReviewView(resultPayload);
  }, [resultPayload]);

  const architectureView = useMemo(() => {
    if (!resultPayload) {
      return null;
    }
    return buildArchitectureView(resultPayload);
  }, [resultPayload]);

  return (
    <div className="flex h-screen min-w-[1280px] overflow-hidden bg-gray-50">
      <ResultSidebar
        context={initialContextSnapshot ?? context}
        messages={sidebarMessages}
        activeResultTab={activeResultTab}
        onNewProject={handleNewProject}
        followupValue={followupInput}
        onFollowupChange={setFollowupInput}
        onSubmitFollowup={handleSubmitFollowup}
        isSubmittingFollowup={resultLoading}
      />

      <section className="flex w-3/5 min-w-0 flex-col overflow-hidden bg-white">
        <header className="shrink-0 border-b border-gray-200">
          <div className="px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {context.customer} - {context.projectType}
            </h2>
          </div>
          <ResultTabs
            tabs={resultTabLabels}
            activeTab={activeResultTab}
            onChange={handleTabChange}
            readiness={panelReadiness}
          />
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          {activeResultTab === "modules" ? (
            <ModulesPanel
              loading={panelLoading.modules || !panelReadiness.modules}
              summaryCards={modulesView.summaryCards}
              columnLabels={modulesView.columnLabels}
              rows={modulesView.rows}
            />
          ) : null}

          {activeResultTab === "modules" && reviewView ? (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-amber-900">
                    {reviewView.requiresHumanReview ? "검토가 필요합니다" : "LLM 추가 요구사항 분석 결과"}
                  </h3>
                  <p className="mt-1 text-sm text-amber-800">
                    {reviewView.requiresHumanReview
                      ? "추가 요구사항이 반영되었지만, 일부 delta 범위는 검토 후 확정해 주셔야 합니다."
                      : "추가 요구사항이 자동으로 분석되었습니다."}
                  </p>
                </div>
                {reviewView.runtime ? (
                  <div className="rounded-md bg-white/70 px-3 py-2 text-xs text-amber-900">
                    {reviewView.runtime.provider} · {reviewView.runtime.model}
                  </div>
                ) : null}
              </div>
              {reviewView.warnings?.length ? (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-amber-800">
                  {reviewView.warnings.slice(0, 3).map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              ) : null}
              {reviewView.questions?.length ? (
                <div className="mt-3 rounded-lg bg-white/70 px-4 py-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                    확인 필요 질문
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                    {reviewView.questions.slice(0, 4).map((item) => (
                      <li key={item.questionId}>{item.question}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          {activeResultTab === "architecture" ? (

            <ArchitecturePanel
              loading={panelLoading.architecture || !panelReadiness.architecture}
              loaded={Boolean(architectureView) && panelReadiness.architecture}
              architecture={architectureView}
            />
          ) : null}

          {activeResultTab === "schedule" ? (
            <SchedulePanel
              loading={panelLoading.schedule || !panelReadiness.schedule}
              loaded={Boolean(scheduleView) && panelReadiness.schedule}
              schedule={scheduleView}
            />
          ) : null}
        </div>
      </section>
    </div>
  );
}
