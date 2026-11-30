import React from "react"
import { useAppleDash } from "../store/AppleDashContext"

const LINKS = [
  { href: "#overview", label: "개요" },
  { href: "#live-infra", label: "인프라 · 러너" },
  { href: "#pipelines", label: "파이프라인" },
  { href: "#availability", label: "가용성 · 장애" },
  { href: "#productivity", label: "팀 생산성" },
  { href: "#governance", label: "보안 · 거버넌스" },
]

export function AppleNavbar() {
  const { liveMode, toggleLiveMode, triggerPipeline, incidents } = useAppleDash()
  const hasS1 = incidents.some((i) => i.severity === "S1" && i.status !== "resolved")

  return (
    <>
      {/* 1. Apple Global 44px Frosted Obsidian Bar */}
      <nav className="sticky top-0 z-50 h-11 apple-glass-nav border-b border-white/[0.08]">
        <div className="mx-auto flex h-full max-w-[1024px] items-center justify-between px-5 text-[12px] text-[#f5f5f7]/80">
          <a
            href="#overview"
            className="flex items-center gap-2 text-[#f5f5f7] font-semibold tracking-[-0.02em] hover:opacity-80 transition-opacity"
          >
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
              <path d="M10 16.5L5.2 9.2h9.6L10 16.5z" fill="#ffffff" />
              <path d="M5.2 9.2L3 9.2 10 16.5 5.2 9.2z" fill="#ffffff" fillOpacity="0.65" />
              <path d="M14.8 9.2L17 9.2 10 16.5 14.8 9.2z" fill="#ffffff" fillOpacity="0.65" />
              <path d="M3 9.2l1.6-4.8a.35.35 0 01.66 0L6.8 9.2H3zm14 0l-1.6-4.8a.35.35 0 00-.66 0L13.2 9.2H17z" fill="#ffffff" fillOpacity="0.9" />
            </svg>
            <span>GitLab Control</span>
          </a>

          <div className="hidden md:flex items-center gap-7">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="hover:text-white transition-colors"
              >
                {l.label}
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleLiveMode}
            className="inline-flex items-center gap-1.5 text-[11.5px] text-[#f5f5f7]/80 hover:text-white transition-colors cursor-pointer"
          >
            <span className={`size-1.5 rounded-full ${liveMode ? "bg-[#30d158]" : "bg-[#86868b]"}`} />
            <span>{liveMode ? "실시간" : "고정"}</span>
          </button>
        </div>
      </nav>

      {/* 2. Apple Product Local Sub-Navbar (52px Frosted White) */}
      <div className="sticky top-11 z-40 h-[52px] apple-glass-subnav border-b border-black/[0.08]">
        <div className="mx-auto flex h-full max-w-[1024px] items-center justify-between px-5">
          <div className="flex items-baseline gap-2.5">
            <span className="text-[19px] font-semibold tracking-[-0.025em] text-[#1d1d1f]">
              GitLab Control Pro
            </span>
            <span className="hidden sm:inline font-mono text-[12px] text-[#6e6e73]">
              v17.8.7 EE
            </span>
          </div>

          <div className="flex items-center gap-4 text-[12.5px]">
            {hasS1 && (
              <a
                href="#availability"
                className="hidden sm:inline-flex items-center gap-1.5 font-medium text-[#ff3b30] hover:underline"
              >
                <span className="size-1.5 rounded-full bg-[#ff3b30] animate-ping" />
                S1 장애 대응 중
              </a>
            )}
            <a
              href="#productivity"
              className="hidden sm:inline text-[#1d1d1f]/80 hover:text-[#0071e3] transition-colors"
            >
              팀 생산성
            </a>
            <button
              type="button"
              onClick={() => triggerPipeline("platform/gateway-api")}
              className="rounded-full bg-[#0071e3] hover:bg-[#0077ed] px-3.5 py-1.5 text-[12px] font-medium text-white transition-colors cursor-pointer"
            >
              파이프라인 실행
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
