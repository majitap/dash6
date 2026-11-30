import React from "react"
import { ChevronRight } from "lucide-react"
import { CLUSTER_META, DAILY_PIPELINES } from "../data/gitlabData"
import { useAppleDash } from "../store/AppleDashContext"

export function HeroKeynote() {
  const { cpuPct, memPct, runners, incidents, triggerPipeline } = useAppleDash()

  const onlineRunners = runners.filter((r) => r.status === "online")
  const busySlots = onlineRunners.reduce((a, r) => a + r.activeJobs, 0)
  const totalSlots = onlineRunners.reduce((a, r) => a + r.maxJobs, 0)
  const slotPct = totalSlots > 0 ? Math.round((busySlots / totalSlots) * 100) : 0

  const last7 = DAILY_PIPELINES.slice(-7)
  const rate7 = (
    (last7.reduce((a, b) => a + b.success, 0) /
      last7.reduce((a, b) => a + b.success + b.failed, 0)) *
    100
  ).toFixed(1)

  const openS1 = incidents.find((i) => i.severity === "S1" && i.status !== "resolved")

  return (
    <section
      id="overview"
      className="relative overflow-hidden bg-[#000000] text-[#f5f5f7] pt-12 sm:pt-16 pb-14 sm:pb-18"
    >
      <div className="mx-auto max-w-[1024px] px-5 text-center animate-apple-reveal">
        {/* Monumental Apple Keynote Title */}
        <h1 className="apple-headline text-[44px] sm:text-[64px] lg:text-[74px] text-white">
          GitLab Control Pro
        </h1>
        <p className="apple-subhead mt-4 text-[21px] sm:text-[28px] text-[#a1a1a6] max-w-[680px] mx-auto">
          모든 인프라와 배포가, 하나의 리듬으로.
        </p>

        {/* Apple Pill CTAs */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#live-infra"
            className="inline-flex items-center justify-center rounded-full bg-[#0071e3] hover:bg-[#0077ed] px-6 py-2.5 text-[15px] font-medium text-white transition-colors"
          >
            실시간 상태 보기
          </a>
          <button
            type="button"
            onClick={() => triggerPipeline("platform/gateway-api")}
            className="inline-flex items-center gap-1 rounded-full border border-[#2997ff] px-6 py-2.5 text-[15px] font-medium text-[#2997ff] hover:bg-[#2997ff]/10 transition-colors cursor-pointer"
          >
            <span>파이프라인 실행</span>
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Studio-lit Apple Keynote Hardware Monolith Visual */}
        <div className="relative mx-auto mt-8 sm:mt-10 max-w-[860px]">
          <div className="relative overflow-hidden rounded-[28px]">
            <img
              src={`${import.meta.env.BASE_URL}images/hero-monolith.jpg`}
              alt="GitLab Control Pro 아노다이징 알루미늄 서버 모놀리스"
              className="w-full h-[240px] sm:h-[340px] lg:h-[370px] object-cover object-center select-none"
            />
            {/* Seamless Apple black edge fade */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000000] via-transparent to-[#000000]/40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#000000] to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#000000] to-transparent"
            />
          </div>
        </div>

        {/* 4 Apple Keynote Live Spec Callouts */}
        <div className="mx-auto mt-8 max-w-[920px] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 pt-8 border-t border-white/[0.12] text-left sm:text-center">
          <div>
            <div className="text-[13px] font-medium text-[#86868b]">현재 장애 상태</div>
            <div
              className={`mt-1.5 font-mono text-[32px] sm:text-[38px] font-bold tracking-[-0.03em] tabular-nums ${
                openS1 ? "text-[#ff453a]" : "text-[#30d158]"
              }`}
            >
              {openS1 ? "S1 1건" : "정상"}
            </div>
            <div className="mt-1 text-[13px] text-[#a1a1a6]">
              {openS1 ? "gitaly-02 지연 대응 중" : "전 서비스 99.97% 가동"}
            </div>
          </div>

          <div>
            <div className="text-[13px] font-medium text-[#86868b]">클러스터 자원</div>
            <div className="mt-1.5 font-mono text-[32px] sm:text-[38px] font-bold tracking-[-0.03em] text-white tabular-nums">
              {cpuPct}%
            </div>
            <div className="mt-1 text-[13px] text-[#a1a1a6] tabular-nums">
              CPU · 메모리 {memPct}%
            </div>
          </div>

          <div>
            <div className="text-[13px] font-medium text-[#86868b]">러너 가동률</div>
            <div className="mt-1.5 font-mono text-[32px] sm:text-[38px] font-bold tracking-[-0.03em] text-white tabular-nums">
              {slotPct}%
            </div>
            <div className="mt-1 text-[13px] text-[#a1a1a6] tabular-nums">
              {busySlots} / {totalSlots} 슬롯 · 온라인 {onlineRunners.length}대
            </div>
          </div>

          <div>
            <div className="text-[13px] font-medium text-[#86868b]">CI/CD 성공률</div>
            <div className="mt-1.5 font-mono text-[32px] sm:text-[38px] font-bold tracking-[-0.03em] text-white tabular-nums">
              {rate7}%
            </div>
            <div className="mt-1 text-[13px] text-[#a1a1a6]">
              {CLUSTER_META.instanceName}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
