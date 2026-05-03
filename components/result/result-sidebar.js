"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Bot, RotateCcw, Send, User } from "lucide-react";
import LogoMark from "@/components/logo-mark";

export default function ResultSidebar({
  context,
  messages,
  activeResultTab,
  onNewProject,
  followupValue,
  onFollowupChange,
  onSubmitFollowup,
  isSubmittingFollowup,
}) {
  const hasExtraInfo = Boolean(context.additionalInstructions?.trim());
  const conversation = useMemo(() => {
    const turns = [
      {
        role: "user",
        key: "initial-user",
        text: `프로젝트 정보:
- 고객사: ${context.customer}
- 프로젝트 유형: ${context.projectType}
- 추가 정보: ${hasExtraInfo ? context.additionalInstructions : "없음"}

위 정보를 바탕으로 다음 항목들을 분석하고 제공해주세요:
1. ${messages.requestItems[0]}
2. ${messages.requestItems[1]}
3. ${messages.requestItems[2]}`,
        time: messages.requestTime,
      },
      {
        role: "assistant",
        key: "initial-assistant",
        responseSummary: messages.responseSummary,
        followupGuide: messages.followupGuide,
        review: messages.review,
        time: messages.responseTime,
      },
    ];

    (messages.followupTurns ?? []).forEach((turn, index) => {
      turns.push({
        role: "user",
        key: `followup-user-${index}`,
        text: turn.userText,
        time: "방금",
      });
      turns.push({
        role: "assistant",
        key: `followup-assistant-${index}`,
        responseSummary: turn.assistant.responseSummary,
        followupGuide: turn.assistant.followupGuide,
        review: turn.assistant.review,
        time: "방금",
      });
    });

    if (messages.pendingFollowupTurn) {
      turns.push({
        role: "user",
        key: "pending-followup-user",
        text: messages.pendingFollowupTurn.userText,
        time: "방금",
      });
      turns.push({
        role: "assistant",
        key: "pending-followup-assistant",
        responseSummary: messages.pendingFollowupTurn.assistant.responseSummary,
        followupGuide: messages.pendingFollowupTurn.assistant.followupGuide,
        review: messages.pendingFollowupTurn.assistant.review,
        time: "분석 중",
      });
    }

    return turns;
  }, [context, hasExtraInfo, messages]);

  return (
    <aside className="flex w-2/5 min-w-[560px] flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 py-2.5">
        <div className="flex items-center space-x-4">
          <div className="flex items-center gap-2">
            <LogoMark className="h-[68px] w-[80px] shrink-0 object-contain" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">AI 상담</h2>
            <p className="text-sm text-gray-600">프로젝트 요구사항을 알려주세요</p>
          </div>
        </div>

        <div className="flex space-x-2">
          <button
            type="button"
            onClick={onNewProject}
            className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-400"
          >
            새 프로젝트
          </button>
          <Link
            href="/admin"
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            관리자
          </Link>
        </div>
      </div>

      <div className="min-h-0 flex-1 bg-white">
        <div className="relative flex h-full flex-col overflow-hidden bg-white">
          <div className="chat-scroll min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
            {conversation.map((item) =>
              item.role === "user" ? (
                <div key={item.key}>
                  <div className="flex justify-end gap-3">
                    <div className="max-w-[80%] rounded-lg bg-blue-500 px-4 py-2 text-white">
                      <p className="whitespace-pre-wrap text-sm">{item.text}</p>
                      <p className="mt-1 text-xs opacity-70">{item.time}</p>
                    </div>

                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-500">
                      <User className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </div>
              ) : (
                <div key={item.key}>
                  <div className="mb-3 flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500">
                      <Bot className="h-5 w-5 text-white" />
                    </div>
                    <div className="text-sm text-gray-500">{item.time}</div>
                  </div>

                  <div className="ml-11 space-y-4 text-[15px] leading-9 text-gray-700">
                    {item.responseSummary.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}

                    {item.followupGuide?.length ? (
                      <div className="rounded-lg bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-600">
                        {item.followupGuide.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </div>
                    ) : null}

                    {item.review?.requiresHumanReview ? (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-900">
                        <p className="font-semibold">검토가 필요합니다</p>
                        <p className="mt-1">
                          추가 요구사항이 반영되었지만 자동 확정 전에 검토가 필요합니다.
                        </p>
                      </div>
                    ) : null}

                    {activeResultTab === "schedule" && item.key === "initial-assistant" ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 text-[15px] text-gray-600 transition-colors hover:text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-400"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Regenerate
                      </button>
                    ) : null}
                  </div>
                </div>
              )
            )}
          </div>

          <div className="shrink-0 border-t border-gray-200 p-4">
            <div className="flex gap-2">
              <label htmlFor="resultFollowup" className="sr-only">
                프로젝트 요구사항 입력
              </label>
              <textarea
                id="resultFollowup"
                rows={3}
                placeholder="프로젝트 요구사항을 입력하세요..."
                value={followupValue}
                onChange={(event) => onFollowupChange(event.target.value)}
                className="flex-1 resize-none rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-white"
              />
              <button
                type="button"
                onClick={onSubmitFollowup}
                disabled={isSubmittingFollowup || !followupValue.trim()}
                className="flex items-center justify-center rounded-lg bg-blue-500 px-4 py-2 text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-blue-300 disabled:opacity-100"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
