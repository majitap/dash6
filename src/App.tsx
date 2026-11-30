import React from "react"
import { AppleNavbar } from "./components/AppleNavbar"
import { CLUSTER_META } from "./data/gitlabData"
import { AvailabilitySection } from "./sections/AvailabilitySection"
import { GovernanceSection } from "./sections/GovernanceSection"
import { HeroKeynote } from "./sections/HeroKeynote"
import { LiveInfraSection } from "./sections/LiveInfraSection"
import { PipelinesSection } from "./sections/PipelinesSection"
import { ProductivitySection } from "./sections/ProductivitySection"
import { AppleDashProvider, useAppleDash } from "./store/AppleDashContext"

function DynamicIslandToast() {
  const { toasts } = useAppleDash()
  if (toasts.length === 0) return null
  const latest = toasts[toasts.length - 1]

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-sheet">
      <div className="flex items-center gap-2.5 rounded-full bg-[#1d1d1f] text-white px-5 py-2.5 text-[13.5px] font-medium shadow-2xl border border-white/15">
        <span className="size-2 rounded-full bg-[#30d158]" />
        <span>{latest.message}</span>
      </div>
    </div>
  )
}

function AppleFooter() {
  return (
    <footer className="bg-[#f5f5f7] border-t border-black/[0.08] py-10 text-[12px] text-[#6e6e73]">
      <div className="mx-auto max-w-[1024px] px-5 space-y-4">
        <p className="leading-relaxed">
          표시된 지표는 엔터프라이즈 GitLab Self-Managed 운영 데모 텔레메트리이며, 장애 복구·러너 제어·파이프라인 재실행·권한 결재·스토리지 정리 버튼은 실시간 인터랙션으로 연동됩니다.
        </p>
        <div className="pt-4 border-t border-black/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            Copyright © 2026 GitLab Control Pro · Dash6 ({CLUSTER_META.instanceName})
          </div>
          <div className="flex items-center gap-4">
            <a href="#overview" className="hover:underline">개요</a>
            <a href="#live-infra" className="hover:underline">인프라</a>
            <a href="#pipelines" className="hover:underline">파이프라인</a>
            <a href="#productivity" className="hover:underline">팀 생산성</a>
            <a href="#governance" className="hover:underline">거버넌스</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <AppleDashProvider>
      <div className="min-h-screen bg-white text-[#1d1d1f]">
        <AppleNavbar />
        <main>
          <HeroKeynote />
          <LiveInfraSection />
          <PipelinesSection />
          <AvailabilitySection />
          <ProductivitySection />
          <GovernanceSection />
        </main>
        <AppleFooter />
        <DynamicIslandToast />
      </div>
    </AppleDashProvider>
  )
}
