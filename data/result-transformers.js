const FP_WEIGHTS = {
  EI: { LOW: 3, AVERAGE: 4, HIGH: 6 },
  EO: { LOW: 4, AVERAGE: 5, HIGH: 7 },
  EQ: { LOW: 3, AVERAGE: 4, HIGH: 6 },
  ILF: { LOW: 7, AVERAGE: 10, HIGH: 15 },
  EIF: { LOW: 5, AVERAGE: 7, HIGH: 10 },
};

export function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";
}

export function buildResultApiUrl(industryId, serviceTypeId) {
  return `${getApiBaseUrl()}/api/baseline-result/${serviceTypeId}/${industryId}`;
}

export function buildEstimateApiUrl() {
  return `${getApiBaseUrl()}/api/estimate/with-extra`;
}

export function buildEstimateModulesApiUrl() {
  return `${getApiBaseUrl()}/api/estimate/with-extra/modules`;
}

export function buildEstimateClassificationApiUrl() {
  return `${getApiBaseUrl()}/api/estimate/with-extra/classification`;
}

export function buildEstimateArchitectureApiUrl() {
  return `${getApiBaseUrl()}/api/estimate/with-extra/architecture`;
}

export function buildEstimateScheduleApiUrl() {
  return `${getApiBaseUrl()}/api/estimate/with-extra/schedule`;
}

export function splitParagraphs(text) {
  return String(text ?? "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function formatNumber(value) {
  return new Intl.NumberFormat("ko-KR", {
    maximumFractionDigits: value % 1 === 0 ? 0 : 1,
    minimumFractionDigits: value % 1 === 0 ? 0 : 1,
  }).format(value);
}

function formatKrw(value) {
  return new Intl.NumberFormat("ko-KR").format(value);
}

function truncateText(value, maxLength = 42) {
  const text = String(value ?? "").trim();
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength)}…`;
}

function filterPublicReviewWarnings(warnings) {
  const hiddenPatterns = [
    /openai/i,
    /mock/i,
    /fallback/i,
    /skeleton applied/i,
    /validation failed/i,
    /unsupported provider/i,
    /package missing/i,
    /modules-stage failed/i,
    /classification failed/i,
    /schedule-stage failed/i,
    /architecture-stage failed/i,
  ];

  return (warnings ?? []).filter((warning) => {
    const text = String(warning ?? "").trim();
    if (!text) {
      return false;
    }
    return !hiddenPatterns.some((pattern) => pattern.test(text));
  });
}

function getBaselineModuleFp(module) {
  return module.functions.reduce((total, functionItem) => {
    return total + FP_WEIGHTS[functionItem.fpType][functionItem.complexity];
  }, 0);
}

function buildFunctionFpDetails(functions = []) {
  return functions.map((functionItem, index) => {
    const fpType = functionItem.fpType;
    const complexity = functionItem.complexity;
    const fpValue =
      FP_WEIGHTS[fpType]?.[complexity] ??
      FP_WEIGHTS.EI.AVERAGE;

    return {
      id: functionItem.functionId ?? `function_${index + 1}`,
      name: functionItem.functionName ?? `기능 ${index + 1}`,
      description: functionItem.description ?? "",
      fpType,
      complexity,
      fpValue,
    };
  });
}

function buildBaselineModuleRows(profile, pricingModules) {
  const pricingByModuleId = new Map((pricingModules ?? []).map((module) => [module.moduleId, module]));
  return profile.baselineModules.map((module) => {
    const moduleFp = getBaselineModuleFp(module);
    const pricingRow = pricingByModuleId.get(module.moduleId);
    const effortPm = pricingRow?.aiAssistedPersonMonths ?? Math.round((moduleFp / 12) * 10) / 10;
    return {
      moduleId: module.moduleId,
      name: module.moduleName,
      description: module.description,
      effort: `${formatNumber(effortPm)} PM`,
      fp: `${moduleFp} FP`,
      cost: pricingRow ? formatKrw(pricingRow.estimatedCostKrw) : "-",
      badgeLabel: "Baseline",
      badgeTone: "slate",
      fpDetails: buildFunctionFpDetails(module.functions),
    };
  });
}

function buildDeltaModuleRows(estimatePayload) {
  if (estimatePayload?.delta?.modules?.length) {
    const detailByModuleId = new Map(
      (estimatePayload.llmAnalysis?.deltaAdditions ?? []).map((module) => [module.deltaModuleId, module])
    );

    return estimatePayload.delta.modules.map((module) => {
      const detail = detailByModuleId.get(module.deltaModuleId);
      return {
        moduleId: module.deltaModuleId,
        name: module.deltaModuleName,
        description: detail?.description ?? module.description,
        effort: `${formatNumber(module.deltaAiAssistedPm)} PM`,
        fp: `${module.deltaModuleFp} FP`,
        cost: formatKrw(module.estimatedCostKrw),
        badgeLabel: "Delta",
        badgeTone: "amber",
        fpDetails: buildFunctionFpDetails(detail?.functions ?? []),
      };
    });
  }

  const candidates = estimatePayload?.llmAnalysis?.deltaAdditions ?? [];
  return candidates.map((module) => ({
      moduleId: module.deltaModuleId,
      name: module.deltaModuleName,
      description: module.description,
      effort: "산정 중",
      fp: "산정 중",
      cost: "산정 중",
      badgeLabel: "Delta",
      badgeTone: "amber",
      fpDetails: buildFunctionFpDetails(module.functions ?? []),
    }));
}

function buildAssistantTurn(resultData, context) {
  const { baselineResult, estimatePayload } = resultData;
  const hasDelta = Boolean(estimatePayload?.mode === "baseline_plus_delta");
  const isClassificationOnly = Boolean(estimatePayload?.classificationOnly);

  const responseSummary = hasDelta
    ? [
        estimatePayload.llmAnalysis.extraInfoSummary,
        isClassificationOnly
          ? "추가 요구사항 분류가 완료되었으며, 모듈 상세 산정과 후속 반영을 진행하고 있습니다."
          : `변경 반영 후 총 ${estimatePayload.final.totalFp} FP, ${formatNumber(
              estimatePayload.final.aiAssistedPm
            )} PM, 총 ${estimatePayload.final.calendarWeeks}주, 부가세 포함 ${estimatePayload.final.pricing.displayTotalWithVat}입니다.`,
      ]
    : splitParagraphs(
        baselineResult.pricingSummaryText
          ? `${baselineResult.qna.qna.initialAnswer}\n\n${baselineResult.pricingSummaryText}`
          : baselineResult.qna.qna.initialAnswer
      );

  const followupGuide = hasDelta
    ? (estimatePayload.questionsForClient ?? []).map((item) => item.question)
    : splitParagraphs(baselineResult.qna.qna.followupGuideAnswer);

  return {
    responseSummary,
    followupGuide,
    review: hasDelta
      ? {
          requiresHumanReview: Boolean(estimatePayload.requiresHumanReview),
          warnings: filterPublicReviewWarnings(estimatePayload.llmAnalysis?.warnings),
          questions: estimatePayload.questionsForClient ?? [],
          runtime: null,
        }
      : null,
  };
}

export function buildModulesView(resultData, context) {
  const { baselineResult, estimatePayload } = resultData;
  const profile = baselineResult.profile;
  const pricing = baselineResult.pricing;
  const gantt = baselineResult.gantt;

  const baselineRows = buildBaselineModuleRows(profile, pricing?.modules);
  const deltaRows = buildDeltaModuleRows(estimatePayload);
  const hasDetailedDelta = Boolean(
    estimatePayload?.mode === "baseline_plus_delta" && estimatePayload?.delta?.modules?.length
  );
  const hasDelta = Boolean(estimatePayload?.mode === "baseline_plus_delta" && deltaRows.length);
  const summarySource = hasDetailedDelta ? estimatePayload.final : baselineResult.gantt.summary;
  const pricingCards = hasDelta ? estimatePayload.final.pricingCards : pricing?.pricingCards;
  const totalFp = hasDetailedDelta
    ? estimatePayload.final.totalFp
    : profile.calculatedSummary.baselineTotalFp;
  const traditionalPm = hasDetailedDelta
    ? estimatePayload.final.traditionalPm
    : gantt.summary.baselinePersonMonthsTraditional;
  const aiPm = hasDetailedDelta
    ? estimatePayload.final.aiAssistedPm
    : gantt.summary.aiAssistedPersonMonths;
  const totalWeeks = hasDetailedDelta
    ? estimatePayload.final.calendarWeeks
    : gantt.summary.calendarDurationWeeks;
  const totalMonths = hasDetailedDelta
    ? estimatePayload.final.calendarMonthsApprox
    : gantt.summary.calendarDurationMonthsApprox;

  const summaryCards = [
    { title: "총 FP", value: `${totalFp} FP`, tone: "blue" },
    { title: "전통 PM", value: `${formatNumber(traditionalPm)} PM`, tone: "slate" },
    { title: "AI 보정 PM", value: `${formatNumber(aiPm)} PM`, tone: "green" },
    {
      title: "달력상 기간",
      value: `${totalWeeks}주 / ${formatNumber(totalMonths)}개월`,
      tone: "amber",
    },
  ];

  if (pricingCards) {
    summaryCards.push(
      { title: "기준 FP 단가", value: pricingCards.baseFpCost, tone: "slate" },
      {
        title: "적용 배수",
        value: context?.industry
          ? `${pricingCards.appliedMultiplier} (${context.industry})`
          : pricingCards.appliedMultiplier,
        tone: "amber",
      },
      { title: "리스크 반영 FP 단가", value: pricingCards.riskAdjustedFpCost, tone: "blue" },
      {
        title: "부가세 포함 총액",
        value: pricingCards.totalWithVat,
        tone: "green",
      }
    );
  }

  if (hasDelta && !hasDetailedDelta) {
    summaryCards.unshift({
      title: "추가 Delta 모듈",
      value: `${deltaRows.length}개`,
      tone: "amber",
    });
  }

  return {
    summaryCards,
    columnLabels: {
      secondary: "투입량",
      tertiary: "FP",
      quaternary: "예상 비용",
    },
    rows: [...baselineRows, ...deltaRows],
  };
}

export function buildSidebarMessages(resultData, context) {
  const requestItems = [
    "모듈 baseline",
    "시스템 아키텍처 그래프",
    "AI-assisted 일정 baseline",
  ];
  const assistantTurn = buildAssistantTurn(resultData, context);

  return {
    requestItems,
    requestTime: "방금",
    responseTime: "방금",
    responseSummary: assistantTurn.responseSummary,
    followupGuide: assistantTurn.followupGuide,
    review: assistantTurn.review,
  };
}

function inferDeltaLane(type) {
  const normalized = String(type ?? "").toLowerCase();
  if (normalized.includes("actor") || normalized.includes("user")) {
    return "actor";
  }
  if (
    normalized.includes("mobile") ||
    normalized.includes("web") ||
    normalized.includes("frontend") ||
    normalized.includes("portal") ||
    normalized.includes("client")
  ) {
    return "client";
  }
  if (normalized.includes("gateway")) {
    return "gateway";
  }
  if (
    normalized.includes("database") ||
    normalized.includes("_db") ||
    normalized.includes("warehouse") ||
    normalized.includes("lake") ||
    normalized.includes("cache") ||
    normalized.includes("queue") ||
    normalized.includes("storage")
  ) {
    return "data";
  }
  if (normalized.includes("external") || normalized.includes("api")) {
    return "external";
  }
  return "service";
}

function inferDeltaCategory(type, lane) {
  const normalized = String(type ?? "").toLowerCase();
  if (lane === "actor") return "actor";
  if (lane === "client") return "frontend";
  if (lane === "gateway") return "gateway";
  if (lane === "data") {
    if (normalized.includes("cache")) return "cache";
    if (normalized.includes("queue")) return "queue";
    return "data";
  }
  if (lane === "external") return "external";
  if (normalized.includes("security") || normalized.includes("auth")) return "security";
  return "service";
}

function inferDeltaShape(type, lane) {
  const normalized = String(type ?? "").toLowerCase();
  if (lane === "actor") return "hexagon";
  if (lane === "external") return "circle";
  if (
    lane === "data" &&
    (normalized.includes("database") ||
      normalized.includes("_db") ||
      normalized.includes("warehouse") ||
      normalized.includes("lake") ||
      normalized.includes("storage") ||
      normalized.includes("cache"))
  ) {
    return "cylinder";
  }
  return "rect";
}

export function buildArchitectureView(resultData) {
  const baselineDiagram = resultData?.baselineResult?.architecture;
  if (!baselineDiagram) {
    return null;
  }

  const deltaArchitecture =
    resultData?.architecturePayload?.architectureDelta ??
    resultData?.estimatePayload?.delta?.architectureDelta;
  if (!deltaArchitecture?.nodes?.length) {
    return baselineDiagram;
  }

  const merged = {
    ...baselineDiagram,
    lanes: [...(baselineDiagram.lanes ?? [])],
    nodes: [...(baselineDiagram.nodes ?? [])],
    edges: [...(baselineDiagram.edges ?? [])],
  };

  const existingNodeIds = new Set(merged.nodes.map((node) => node.id));
  const laneMap = new Map((merged.lanes ?? []).map((lane) => [lane.id, lane]));
  const maxXByLane = new Map();
  const laneCounts = new Map();

  merged.nodes.forEach((node) => {
    const laneId = node.lane ?? inferDeltaLane(node.type);
    maxXByLane.set(laneId, Math.max(maxXByLane.get(laneId) ?? 0, node.position?.x ?? 0));
    laneCounts.set(laneId, (laneCounts.get(laneId) ?? 0) + 1);
  });

  deltaArchitecture.nodes.forEach((node) => {
    if (!node?.id || existingNodeIds.has(node.id)) {
      return;
    }

    const lane = inferDeltaLane(node.type);
    const laneY = laneMap.get(lane)?.y ?? 0;
    const count = laneCounts.get(lane) ?? 0;
    const x = (maxXByLane.get(lane) ?? 880) + 220;
    const y = laneY + 14 + (count % 2) * 88;

    merged.nodes.push({
      id: node.id,
      label: node.label ?? node.id,
      subtitle: truncateText(node.description ?? "", 34) || "Delta component",
      category: inferDeltaCategory(node.type, lane),
      shape: inferDeltaShape(node.type, lane),
      lane,
      position: { x, y },
      size: { width: 200, height: 84 },
      stylePreset: "delta",
      ports: {
        source: ["bottom", "right", "left"],
        target: ["top", "left", "right"],
      },
      relatedModuleIds: node.relatedDeltaModuleIds ?? [],
      relatedModuleNames: ["Delta"],
      relatedFp: 0,
      relatedFunctionCount: 0,
      summaryOnly: true,
      exampleStack: null,
      details: { relatedFunctions: [] },
      isDelta: true,
    });

    existingNodeIds.add(node.id);
    maxXByLane.set(lane, x);
    laneCounts.set(lane, count + 1);
  });

  (deltaArchitecture.edges ?? []).forEach((edge, index) => {
    if (!edge?.source || !edge?.target) {
      return;
    }
    if (!existingNodeIds.has(edge.source) || !existingNodeIds.has(edge.target)) {
      return;
    }
    merged.edges.push({
      id: edge.id ?? `delta_edge_${index + 1}`,
      source: edge.source,
      target: edge.target,
      label: edge.label ?? "Delta flow",
      protocol: edge.protocol ?? "HTTPS/API",
      routing: "orthogonal",
      sourceHandle: edge.sourceHandle ?? "bottom",
      targetHandle: edge.targetHandle ?? "top",
      labelPosition: "middle",
      animated: true,
      stylePreset: "default",
      isDelta: true,
    });
  });

  return merged;
}

export function buildScheduleView(resultData) {
  const { baselineResult, estimatePayload } = resultData;
  const baselineGantt = baselineResult.gantt;
  const hasDelta = Boolean(estimatePayload?.mode === "baseline_plus_delta");
  const baselineTasks = baselineGantt.tasks.map((task) => ({
    id: task.id,
    name: task.name,
    startWeek: task.startWeek,
    endWeek: task.endWeek ?? task.startWeek + task.durationWeeks - 1,
    durationWeeks: task.durationWeeks,
    isDelta: false,
  }));

  const taskEndById = new Map(baselineTasks.map((task) => [task.id, task.endWeek]));
  let currentMaxEndWeek = Math.max(...baselineTasks.map((task) => task.endWeek), 0);

  const deltaTaskSource =
    resultData?.schedulePayload?.scheduleDelta?.tasks ??
    estimatePayload?.delta?.scheduleDelta?.tasks ??
    [];

  const deltaTasks = hasDelta
    ? deltaTaskSource.map((task, index) => {
        const dependencyIds =
          (task.dependsOn && task.dependsOn.length ? task.dependsOn : null) ??
          (task.suggestedStartAfterTaskId ? [task.suggestedStartAfterTaskId] : []);
        const dependencyEndWeek = dependencyIds.length
          ? Math.max(
              ...dependencyIds.map((id) => taskEndById.get(id) ?? currentMaxEndWeek)
            )
          : currentMaxEndWeek;
        const startWeek = dependencyEndWeek + 1;
        const durationWeeks = Number(task.durationWeeks ?? 2);
        const endWeek = startWeek + durationWeeks - 1;
        const normalized = {
          id: task.taskId ?? `delta_task_${index + 1}`,
          name: task.taskName ?? `Delta task ${index + 1}`,
          startWeek,
          endWeek,
          durationWeeks,
          isDelta: true,
        };
        taskEndById.set(normalized.id, endWeek);
        currentMaxEndWeek = Math.max(currentMaxEndWeek, endWeek);
        return normalized;
      })
    : [];

  const totalWeeks = Math.max(
    hasDelta ? estimatePayload.final.calendarWeeks : baselineGantt.summary.calendarDurationWeeks,
    currentMaxEndWeek
  );

  const rows = [...baselineTasks, ...deltaTasks].map((task) => ({
    id: task.id,
    name: task.name,
    startPercent: ((task.startWeek - 1) / totalWeeks) * 100,
    widthPercent: (task.durationWeeks / totalWeeks) * 100,
    startWeek: task.startWeek,
    durationWeeks: task.durationWeeks,
    isDelta: task.isDelta,
  }));

  return {
    totalWeeks,
    summary: {
      baselinePersonMonthsTraditional: hasDelta
        ? estimatePayload.final.traditionalPm
        : baselineGantt.summary.baselinePersonMonthsTraditional,
      aiAssistedPersonMonths: hasDelta
        ? estimatePayload.final.aiAssistedPm
        : baselineGantt.summary.aiAssistedPersonMonths,
      calendarDurationWeeks: hasDelta
        ? estimatePayload.final.calendarWeeks
        : baselineGantt.summary.calendarDurationWeeks,
      calendarDurationMonthsApprox: hasDelta
        ? estimatePayload.final.calendarMonthsApprox
        : baselineGantt.summary.calendarDurationMonthsApprox,
      deltaAddedWeeks: hasDelta ? estimatePayload.delta.addedCalendarWeeks : 0,
    },
    labels: Array.from({ length: totalWeeks }, (_, index) => `W${index + 1}`),
    rows,
  };
}

export function buildReviewView(resultData) {
  const estimatePayload = resultData.estimatePayload;
  if (!estimatePayload || estimatePayload.mode !== "baseline_plus_delta") {
    return null;
  }

  return {
    requiresHumanReview: Boolean(estimatePayload.requiresHumanReview),
    warnings: filterPublicReviewWarnings(estimatePayload.llmAnalysis?.warnings),
    questions: estimatePayload.questionsForClient ?? [],
    runtime: null,
  };
}

export { buildAssistantTurn };
