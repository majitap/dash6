import React, { useState } from "react"
import { CheckCircle2, Pause, Play, RefreshCw } from "lucide-react"
import { useAppleDash } from "../store/AppleDashContext"

export function LiveInfraSection() {
  const {
    cpuPct,
    memPct,
    iopsPct,
    pgPoolPct,
    networkMbps,
    nodes,
    runners,
    incidents,
    updateIncident,
    toggleRunnerStatus,
    restartRunner,
  } = useAppleDash()

  const [showAllNodes, setShowAllNodes] = useState(true)

  const openS1 = incidents.find((i) => i.severity === "S1" && i.status !== "resolved")
  const onlineRunners = runners.filter((r) => r.status === "online")
  const busySlots = onlineRunners.reduce((a, r) => a + r.activeJobs, 0)
  const totalSlots = onlineRunners.reduce((a, r) => a + r.maxJobs, 0)
  const slotPct = totalSlots > 0 ? Math.round((busySlots / totalSlots) * 100) : 0

  // Apple Watch ring geometry
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const strokeOffset = circumference - (slotPct / 100) * circumference

  return (
    <section id="live-infra" className="bg-[#f5f5f7] py-20 sm:py-28">
      <div className="mx-auto max-w-[1024px] px-5 space-y-10">
        {/* Section Headline */}
        <div className="max-w-[700px]">
          <h2 className="apple-headline text-[36px] sm:text-[48px] text-[#1d1d1f]">
            지금 이 순간의 인프라.
            <span className="block text-[#6e6e73]">한눈에, 흔들림 없이.</span>
          </h2>
        </div>

        {/* Dynamic Island-Inspired Live Incident Capsule */}
        {openS1 ? (
          <div className="rounded-[24px] bg-[#1d1d1f] text-white px-6 py-5 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#ff453a]">
                  <span className="size-2 rounded-full bg-[#ff453a] animate-ping" />
                  S1 장애 대응 중
                </span>
                <span className="font-mono text-[#a1a1a6]">{openS1.id}</span>
                <span className="text-[#a1a1a6]">· {openS1.owner} · {openS1.durationMin}분 경과</span>
              </div>
              <div className="text-[17px] font-semibold tracking-[-0.02em]">{openS1.title}</div>
              <div className="text-[13.5px] text-[#a1a1a6]">{openS1.impact}</div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => updateIncident(openS1.id, "mitigated")}
                className="rounded-full bg-white/12 hover:bg-white/20 px-4 py-2 text-[13px] font-medium text-white transition-colors cursor-pointer"
              >
                완화 전환
              </button>
              <button
                type="button"
                onClick={() => updateIncident(openS1.id, "resolved")}
                className="rounded-full bg-[#30d158] hover:bg-[#28bd4d] px-4 py-2 text-[13px] font-semibold text-black transition-colors cursor-pointer"
              >
                복구 완료
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-[24px] bg-white px-6 py-5 sm:px-8 flex items-center justify-between gap-4 border border-black/[0.06]">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-5 text-[#28a745]" />
              <div>
                <div className="text-[16px] font-semibold text-[#1d1d1f]">모든 코어 인프라가 정상 가동 중입니다.</div>
                <div className="text-[13.5px] text-[#6e6e73]">Gitaly 3노드 · PostgreSQL HA · Redis Sentinel · Container Registry 정상</div>
              </div>
            </div>
            <span className="font-mono text-[13px] font-semibold text-[#28a745]">SLA 99.97%</span>
          </div>
        )}

        {/* Monumental Apple 2-Column Bento Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Tile 1: Obsidian Titanium Resource Hardware Tile (7 cols) */}
          <div className="lg:col-span-7 relative overflow-hidden rounded-[28px] bg-[#000000] text-white p-7 sm:p-9 flex flex-col justify-between min-h-[520px]">
            <div className="relative z-10">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.03em]">
                  클러스터 자원 사용률
                </h3>
                <span className="font-mono text-[13px] text-[#a1a1a6] tabular-nums">
                  {networkMbps.toLocaleString("ko-KR")} Mbps
                </span>
              </div>
              <p className="mt-1.5 text-[14.5px] text-[#a1a1a6]">
                코어 6개 노드의 실시간 연산 · 메모리 · 스토리지 IOPS 텔레메트리
              </p>

              {/* 4 Big Apple Spec Readouts */}
              <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-5 tabular-nums">
                <div>
                  <div className="text-[12.5px] text-[#86868b]">CPU</div>
                  <div className="mt-1 font-mono text-[32px] font-bold leading-none">{cpuPct}%</div>
                </div>
                <div>
                  <div className="text-[12.5px] text-[#86868b]">메모리</div>
                  <div className="mt-1 font-mono text-[32px] font-bold leading-none">{memPct}%</div>
                </div>
                <div>
                  <div className="text-[12.5px] text-[#86868b]">NVMe IOPS</div>
                  <div
                    className={`mt-1 font-mono text-[32px] font-bold leading-none ${
                      iopsPct >= 80 ? "text-[#ff453a]" : "text-white"
                    }`}
                  >
                    {iopsPct}%
                  </div>
                </div>
                <div>
                  <div className="text-[12.5px] text-[#86868b]">PG 풀</div>
                  <div className="mt-1 font-mono text-[32px] font-bold leading-none">{pgPoolPct}%</div>
                </div>
              </div>

              {/* Clean Live 6-Node Matrix */}
              <div className="mt-7">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[12.5px] font-medium text-[#86868b]">노드별 실시간 점유</span>
                  <button
                    type="button"
                    onClick={() => setShowAllNodes((v) => !v)}
                    className="text-[12.5px] font-medium text-[#2997ff] hover:underline cursor-pointer"
                  >
                    {showAllNodes ? "간략히 보기" : "전체 6노드 보기"}
                  </button>
                </div>

                <div className="divide-y divide-white/[0.09] text-[13.5px] tabular-nums">
                  {(showAllNodes ? nodes : nodes.slice(0, 3)).map((n) => (
                    <div key={n.name} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-mono font-medium text-white">{n.name}</span>
                        <span className="hidden sm:inline ml-2 text-[12px] text-[#86868b]">{n.role}</span>
                      </div>
                      <div className="flex items-center gap-4 font-mono text-[13px] shrink-0">
                        <span className={n.cpuPct >= 80 ? "text-[#ff453a] font-semibold" : "text-[#d2d2d7]"}>
                          CPU {n.cpuPct}%
                        </span>
                        <span className={n.memPct >= 82 ? "text-[#ff9f0a] font-semibold" : "text-[#a1a1a6]"}>
                          RAM {n.memPct}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Studio-lit Brushed Titanium Hardware Artwork */}
            <div className="relative -mx-7 sm:-mx-9 -mb-7 sm:-mb-9 mt-6 h-[175px] overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/titanium-compute.jpg`}
                alt="브러시드 티타늄 컴퓨트 코어"
                className="w-full h-full object-cover object-center opacity-85 select-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#000000] via-transparent to-transparent"
              />
            </div>
          </div>

          {/* Tile 2: Crisp White Runner Fleet & Remote Control Tile (5 cols) */}
          <div className="lg:col-span-5 rounded-[28px] bg-white p-7 sm:p-9 flex flex-col justify-between border border-black/[0.05]">
            <div>
              <h3 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.03em] text-[#1d1d1f]">
                러너 가동률
              </h3>
              <p className="mt-1.5 text-[14.5px] text-[#6e6e73]">
                온라인 {onlineRunners.length}대 · {busySlots}/{totalSlots} 슬롯 실행 중
              </p>

              {/* Apple Precision Ring Gauge */}
              <div className="my-7 flex items-center justify-center">
                <div className="relative flex items-center justify-center">
                  <svg className="size-[136px] -rotate-90" viewBox="0 0 128 128">
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      fill="none"
                      stroke="#ececef"
                      strokeWidth="11"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      fill="none"
                      stroke={slotPct >= 85 ? "#ff3b30" : "#0071e3"}
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeOffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="font-mono text-[32px] font-bold leading-none tracking-[-0.03em] text-[#1d1d1f] tabular-nums">
                      {slotPct}%
                    </span>
                    <span className="mt-1 text-[12px] text-[#6e6e73]">슬롯 점유</span>
                  </div>
                </div>
              </div>

              {/* Live Runner Remote Controls */}
              <div className="divide-y divide-black/[0.07]">
                {runners.slice(0, 6).map((r) => (
                  <div key={r.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-[13px] font-semibold text-[#1d1d1f] truncate">
                        {r.name}
                      </div>
                      <div className="text-[12px] text-[#6e6e73] tabular-nums">
                        {r.executor} · {r.activeJobs}/{r.maxJobs} 슬롯 · CPU {r.cpuPct}%
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {r.status === "online" ? (
                        <button
                          type="button"
                          onClick={() => toggleRunnerStatus(r.id, "paused")}
                          className="flex size-8 items-center justify-center rounded-full bg-[#f5f5f7] hover:bg-[#e8e8ed] text-[#1d1d1f] transition-colors cursor-pointer"
                          title="일시중지"
                        >
                          <Pause className="size-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleRunnerStatus(r.id, "online")}
                          className="flex size-8 items-center justify-center rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white transition-colors cursor-pointer"
                          title="가동 재개"
                        >
                          <Play className="size-3.5 fill-current" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => restartRunner(r.id)}
                        className="flex size-8 items-center justify-center rounded-full bg-[#f5f5f7] hover:bg-[#e8e8ed] text-[#6e6e73] hover:text-[#1d1d1f] transition-colors cursor-pointer"
                        title="재시작"
                      >
                        <RefreshCw className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
