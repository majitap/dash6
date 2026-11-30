import React from "react"
import { SERVICE_UPTIME } from "../data/gitlabData"
import { useAppleDash } from "../store/AppleDashContext"

export function AvailabilitySection() {
  const { incidents, updateIncident } = useAppleDash()

  return (
    <section id="availability" className="bg-[#f5f5f7] py-20 sm:py-28">
      <div className="mx-auto max-w-[1024px] px-5 space-y-12">
        <div className="max-w-[700px]">
          <h2 className="apple-headline text-[36px] sm:text-[48px] text-[#1d1d1f]">
            99.97%의 신뢰.
            <span className="block text-[#6e6e73]">90일의 증명.</span>
          </h2>
        </div>

        {/* 6 Core Services 90-Day Uptime Bars */}
        <div className="rounded-[28px] bg-white p-7 sm:p-9 border border-black/[0.05] space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[20px] font-bold tracking-[-0.02em] text-[#1d1d1f]">
              서비스별 90일 가용성
            </h3>
            <span className="text-[13px] text-[#6e6e73]">
              최근 90일 · 평균 복구 시간(MTTR) 26분
            </span>
          </div>

          <div className="space-y-5">
            {SERVICE_UPTIME.map((svc) => (
              <div key={svc.name}>
                <div className="flex items-baseline justify-between gap-3 mb-2 text-[14px]">
                  <div>
                    <span className="font-semibold text-[#1d1d1f]">{svc.name}</span>
                    <span className="ml-2 text-[12.5px] text-[#86868b]">{svc.tier}</span>
                  </div>
                  <div className="flex items-center gap-4 font-mono text-[13px] tabular-nums">
                    <span className="text-[#86868b]">{svc.latencyMs}ms</span>
                    <span className="font-semibold text-[#28a745]">{svc.uptimePct.toFixed(2)}%</span>
                  </div>
                </div>
                <div className="flex gap-[2px] h-6">
                  {svc.days90.map((st, idx) => (
                    <span
                      key={idx}
                      title={`${90 - idx}일 전: ${st === "ok" ? "정상" : "부분 지연"}`}
                      className={`flex-1 rounded-[2px] ${
                        st === "ok" ? "bg-[#34c759]" : "bg-[#ff9f0a]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Incident Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {incidents.map((inc) => (
            <div
              key={inc.id}
              className="rounded-[24px] bg-white p-6 border border-black/[0.05] flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span
                    className={`font-mono font-bold ${
                      inc.severity === "S1"
                        ? "text-[#ff3b30]"
                        : inc.severity === "S2"
                        ? "text-[#ff9500]"
                        : "text-[#6e6e73]"
                    }`}
                  >
                    {inc.severity} · {inc.id}
                  </span>
                  <span
                    className={`font-semibold ${
                      inc.status === "resolved"
                        ? "text-[#28a745]"
                        : inc.status === "mitigated"
                        ? "text-[#ff9500]"
                        : "text-[#ff3b30]"
                    }`}
                  >
                    {inc.status === "resolved" ? "복구 완료" : inc.status === "mitigated" ? "완화됨" : "조사 중"}
                  </span>
                </div>

                <h4 className="mt-2.5 text-[16px] font-bold tracking-[-0.02em] text-[#1d1d1f] leading-snug">
                  {inc.title}
                </h4>
                <p className="mt-2 text-[13.5px] text-[#6e6e73] leading-relaxed">{inc.impact}</p>

                <div className="mt-4 pt-3 border-t border-black/[0.06] space-y-1.5 text-[12.5px]">
                  {inc.timeline.slice(-2).map((t, i) => (
                    <div key={i} className="text-[#6e6e73]">
                      <span className="font-mono font-semibold text-[#1d1d1f] mr-1.5">{t.time}</span>
                      {t.message}
                    </div>
                  ))}
                </div>
              </div>

              {inc.status !== "resolved" ? (
                <div className="flex items-center gap-2">
                  {inc.status === "investigating" && (
                    <button
                      type="button"
                      onClick={() => updateIncident(inc.id, "mitigated")}
                      className="flex-1 rounded-full bg-[#f5f5f7] hover:bg-[#e8e8ed] py-2 text-[13px] font-medium text-[#1d1d1f] cursor-pointer"
                    >
                      완화 전환
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => updateIncident(inc.id, "resolved")}
                    className="flex-1 rounded-full bg-[#1d1d1f] hover:bg-[#333336] py-2 text-[13px] font-medium text-white cursor-pointer"
                  >
                    복구 완료
                  </button>
                </div>
              ) : (
                <div className="text-[12.5px] text-[#86868b] font-mono">
                  담당: {inc.owner} · {inc.durationMin}분 소요
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
