import React, { useState } from 'react';
import {
  cva6ImplementationOverview,
  cva6EngineeringPhases,
  cva6BeforeAfterPpaTable,
  cva6ConvergenceProgression,
  cva6Stages,
} from '../data/cva6CaseStudy';
import { CVA6StageData } from '../types/portfolio';
import { TclCodeBlock } from './TclCodeBlock';
import {
  ChevronDown,
  ChevronUp,
  ZoomIn,
  ArrowLeftRight,
  Columns2,
  CheckCircle2,
  Terminal,
  Layers,
  TrendingDown,
  ArrowRight,
  Wrench,
  AlertTriangle,
  ListOrdered,
  LayoutGrid,
} from 'lucide-react';

interface CVA6CaseStudyProps {
  onOpenImage: (imagePath: string, title: string) => void;
}

export const CVA6CaseStudy: React.FC<CVA6CaseStudyProps> = ({ onOpenImage }) => {
  // Default to full scrollable vertical timeline (Stage 01 -> Stage 07) so visitors scroll chronologically
  const [viewMode, setViewMode] = useState<'timeline' | 'tabs'>('timeline');
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);
  const [showProgressionMatrix, setShowProgressionMatrix] = useState<boolean>(false);
  const [expandedReports, setExpandedReports] = useState<Record<string, boolean>>({
    'synth-initial': true,
    'synth-multicycle': true,
    'fp-aae-timing': true,
    'place-setup': true,
    'cts-setup': true,
    'postroute-initial': true,
    'final-setup': true,
    'final-hold': true,
  });
  const [comparisonViewMode, setComparisonViewMode] = useState<'split' | 'toggle'>('split');
  const [toggleSideByStage, setToggleSideByStage] = useState<Record<string, 'before' | 'after'>>({});

  const toggleReport = (reportId: string) => {
    setExpandedReports((prev) => ({
      ...prev,
      [reportId]: !prev[reportId],
    }));
  };

  const handleStageNavClick = (index: number) => {
    setActiveStageIndex(index);
    if (viewMode === 'timeline') {
      const targetId = `cva6-${cva6Stages[index].id}`;
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const accentTextColor = (accent?: 'cyan' | 'amber' | 'emerald' | 'slate') => {
    switch (accent) {
      case 'cyan':
        return 'text-[#22D3EE]';
      case 'amber':
        return 'text-[#F59E0B]';
      case 'emerald':
        return 'text-emerald-400';
      default:
        return 'text-[#F8FAFC]';
    }
  };

  const renderStageCard = (stage: CVA6StageData, idx: number) => {
    const toggleSide = toggleSideByStage[stage.id] || 'after';
    const isFinalStage = stage.stageNumber === 7;

    return (
      <article
        key={stage.id}
        id={`cva6-${stage.id}`}
        className={`relative bg-[#101B2D] border rounded-[4px] p-5 sm:p-6 space-y-6 scroll-mt-24 ${
          isFinalStage ? 'border-emerald-400/50' : 'border-[#334155]'
        }`}
      >
        {/* Stage Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#334155]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#94A3B8]">
              <span className="px-2 py-0.5 bg-[#081325] border border-[#22D3EE]/50 text-[#22D3EE] font-semibold rounded-[2px]">
                STAGE 0{stage.stageNumber}
              </span>
              <span className="text-[#22D3EE] font-semibold">{stage.pdfPages}</span>
              <span>·</span>
              <span>{stage.edaTool}</span>
              <span>·</span>
              <span className="text-[#D8E3FC]">{stage.artifacts.length} EDA Artifacts</span>
            </div>
            <h5 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] mt-2">{stage.title}</h5>
          </div>

          {viewMode === 'tabs' && (
            <div className="flex items-center gap-2 font-mono text-xs">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => setActiveStageIndex((i) => Math.max(0, i - 1))}
                className="px-2.5 py-1 bg-[#1E293B] border border-[#334155] hover:border-[#22D3EE] disabled:opacity-40 rounded-[2px] text-[#D8E3FC] cursor-pointer disabled:cursor-not-allowed"
              >
                Prev Stage
              </button>
              <button
                type="button"
                disabled={idx === cva6Stages.length - 1}
                onClick={() => setActiveStageIndex((i) => Math.min(cva6Stages.length - 1, i + 1))}
                className="px-2.5 py-1 bg-[#1E293B] border border-[#334155] hover:border-[#22D3EE] disabled:opacity-40 rounded-[2px] text-[#D8E3FC] cursor-pointer disabled:cursor-not-allowed"
              >
                Next Stage
              </button>
            </div>
          )}
        </div>

        {/* Short Technical Explanation */}
        <p className="text-sm sm:text-base text-[#D8E3FC] leading-relaxed">{stage.summary}</p>

        {/* Stage Verified Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stage.keyMetrics.map((km, mIdx) => (
            <div
              key={mIdx}
              className="p-3.5 bg-[#081325] border border-[#334155] rounded-[4px]"
            >
              <span className="block font-mono text-[10px] text-[#94A3B8] uppercase tracking-wider">
                {km.label}
              </span>
              <span
                className={`block font-mono text-base sm:text-lg font-bold tabular-nums mt-0.5 ${accentTextColor(
                  km.accent
                )}`}
              >
                {km.value}
              </span>
              {km.sublabel && (
                <span className="block font-mono text-[11px] text-[#94A3B8] mt-0.5">
                  {km.sublabel}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* What Was Performed & Challenges / Observations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* What Was Performed */}
          <div className="bg-[#081325] border border-[#334155] rounded-[4px] p-4 space-y-2.5">
            <h6 className="font-mono text-xs font-semibold text-[#22D3EE] uppercase tracking-wider flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5" />
              <span>What Was Performed</span>
            </h6>
            <ul className="space-y-2">
              {stage.whatPerformed.map((item, wIdx) => (
                <li key={wIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#D8E3FC]">
                  <span className="font-mono text-[#22D3EE] mt-0.5">0{wIdx + 1}.</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Challenges & Documented Observations */}
          <div className="bg-[#081325] border border-[#334155] rounded-[4px] p-4 space-y-2.5">
            <h6 className="font-mono text-xs font-semibold text-[#F59E0B] uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Challenges &amp; Engineering Observations</span>
            </h6>
            <ul className="space-y-2">
              {stage.challengesObserved.map((obs, oIdx) => (
                <li key={oIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#D8E3FC]">
                  <span className="font-mono text-[#F59E0B] mt-0.5">▪</span>
                  <span className="leading-relaxed">{obs}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interactive Before-and-After Comparison (When Applicable) */}
        {stage.comparison && (
          <div className="bg-[#081325] border border-[#334155] rounded-[4px] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#334155]">
              <div>
                <span className="font-mono text-[10px] text-[#F59E0B] uppercase tracking-wider">
                  Side-by-Side Comparison
                </span>
                <h6 className="text-sm sm:text-base font-bold text-[#F8FAFC]">
                  {stage.comparison.title}
                </h6>
                <p className="text-xs text-[#94A3B8] mt-0.5">{stage.comparison.summary}</p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#101B2D] border border-[#334155] rounded-[4px] font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => setComparisonViewMode('split')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] cursor-pointer ${
                    comparisonViewMode === 'split'
                      ? 'bg-[#22D3EE] text-[#101B2D] font-semibold'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <Columns2 className="w-3 h-3" />
                  <span>Side-by-Side</span>
                </button>
                <button
                  type="button"
                  onClick={() => setComparisonViewMode('toggle')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] cursor-pointer ${
                    comparisonViewMode === 'toggle'
                      ? 'bg-[#22D3EE] text-[#101B2D] font-semibold'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>Flip View</span>
                </button>
              </div>
            </div>

            {comparisonViewMode === 'split' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#101B2D] border border-[#F59E0B]/40 rounded-[4px] overflow-hidden flex flex-col">
                  <div className="px-3 py-2 bg-[#152032] border-b border-[#334155] font-mono text-xs font-semibold text-[#F59E0B]">
                    BEFORE · {stage.comparison.beforeLabel}
                  </div>
                  <div
                    onClick={() =>
                      onOpenImage(
                        stage.comparison!.beforeImage,
                        `${stage.comparison!.beforeLabel} (${stage.shortTitle})`
                      )
                    }
                    className="relative aspect-[4/3] bg-[#060D1A] cursor-pointer group/cmp overflow-hidden"
                  >
                    <img
                      src={stage.comparison.beforeImage}
                      alt={stage.comparison.beforeLabel}
                      className="w-full h-full object-contain p-2 group-hover/cmp:scale-[1.02] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-[#101B2D]/40 opacity-0 group-hover/cmp:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="px-2.5 py-1 text-xs font-mono bg-[#1E293B] border border-[#22D3EE] text-[#22D3EE] rounded-[4px] flex items-center gap-1.5">
                        <ZoomIn className="w-3.5 h-3.5" /> Inspect Full Resolution
                      </span>
                    </div>
                  </div>
                  <div className="p-3 space-y-1 border-t border-[#334155]">
                    <div className="font-mono text-xs font-semibold text-[#F8FAFC]">
                      {stage.comparison.beforeMetric}
                    </div>
                    <p className="text-[11px] text-[#94A3B8]">{stage.comparison.beforeCaption}</p>
                  </div>
                </div>

                <div className="bg-[#101B2D] border border-[#22D3EE]/50 rounded-[4px] overflow-hidden flex flex-col">
                  <div className="px-3 py-2 bg-[#152032] border-b border-[#334155] font-mono text-xs font-semibold text-[#22D3EE]">
                    AFTER · {stage.comparison.afterLabel}
                  </div>
                  <div
                    onClick={() =>
                      onOpenImage(
                        stage.comparison!.afterImage,
                        `${stage.comparison!.afterLabel} (${stage.shortTitle})`
                      )
                    }
                    className="relative aspect-[4/3] bg-[#060D1A] cursor-pointer group/cmp overflow-hidden"
                  >
                    <img
                      src={stage.comparison.afterImage}
                      alt={stage.comparison.afterLabel}
                      className="w-full h-full object-contain p-2 group-hover/cmp:scale-[1.02] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-[#101B2D]/40 opacity-0 group-hover/cmp:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="px-2.5 py-1 text-xs font-mono bg-[#1E293B] border border-[#22D3EE] text-[#22D3EE] rounded-[4px] flex items-center gap-1.5">
                        <ZoomIn className="w-3.5 h-3.5" /> Inspect Full Resolution
                      </span>
                    </div>
                  </div>
                  <div className="p-3 space-y-1 border-t border-[#334155]">
                    <div className="font-mono text-xs font-semibold text-[#F8FAFC]">
                      {stage.comparison.afterMetric}
                    </div>
                    <p className="text-[11px] text-[#94A3B8]">{stage.comparison.afterCaption}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setToggleSideByStage((prev) => ({ ...prev, [stage.id]: 'before' }))
                    }
                    className={`px-3 py-1.5 rounded-[2px] border cursor-pointer ${
                      toggleSide === 'before'
                        ? 'bg-[#F59E0B] text-[#101B2D] border-[#F59E0B] font-semibold'
                        : 'bg-[#101B2D] text-[#94A3B8] border-[#334155]'
                    }`}
                  >
                    Before: {stage.comparison.beforeLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setToggleSideByStage((prev) => ({ ...prev, [stage.id]: 'after' }))
                    }
                    className={`px-3 py-1.5 rounded-[2px] border cursor-pointer ${
                      toggleSide === 'after'
                        ? 'bg-[#22D3EE] text-[#101B2D] border-[#22D3EE] font-semibold'
                        : 'bg-[#101B2D] text-[#94A3B8] border-[#334155]'
                    }`}
                  >
                    After: {stage.comparison.afterLabel}
                  </button>
                </div>

                {(() => {
                  const isBefore = toggleSide === 'before';
                  const img = isBefore
                    ? stage.comparison!.beforeImage
                    : stage.comparison!.afterImage;
                  const lbl = isBefore
                    ? stage.comparison!.beforeLabel
                    : stage.comparison!.afterLabel;
                  const met = isBefore
                    ? stage.comparison!.beforeMetric
                    : stage.comparison!.afterMetric;
                  const cap = isBefore
                    ? stage.comparison!.beforeCaption
                    : stage.comparison!.afterCaption;

                  return (
                    <div className="bg-[#101B2D] border border-[#334155] rounded-[4px] overflow-hidden">
                      <div
                        onClick={() => onOpenImage(img, lbl)}
                        className="relative h-72 sm:h-96 bg-[#060D1A] cursor-pointer"
                      >
                        <img
                          src={img}
                          alt={lbl}
                          className="w-full h-full object-contain p-2"
                        />
                        <div className="absolute top-2 right-2 px-2 py-1 bg-[#101B2D]/90 border border-[#334155] text-[10px] font-mono text-[#22D3EE] rounded-[2px] flex items-center gap-1">
                          <ZoomIn className="w-3 h-3" /> Zoom
                        </div>
                      </div>
                      <div className="p-3 border-t border-[#334155] flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#F8FAFC]">{met}</span>
                        <span className="text-xs text-[#94A3B8]">{cap}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* Expandable Timing Report Tables */}
        {stage.timingReports && stage.timingReports.length > 0 && (
          <div className="space-y-3">
            <h6 className="font-mono text-xs font-semibold text-[#22D3EE] uppercase tracking-wider flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" />
              <span>Cadence Timing &amp; QoR Reports</span>
            </h6>

            {stage.timingReports.map((report) => {
              const isExpanded = !!expandedReports[report.id];
              return (
                <div
                  key={report.id}
                  className="bg-[#081325] border border-[#334155] rounded-[4px] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleReport(report.id)}
                    className="w-full px-4 py-3 bg-[#152032] hover:bg-[#1E293B] flex flex-wrap items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="font-mono text-xs font-semibold text-[#F8FAFC]">
                        {report.title}
                      </div>
                      <div className="font-mono text-[11px] text-[#94A3B8] mt-0.5">
                        {report.toolCommand} · {report.subtitle}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#22D3EE]">
                      <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="p-4 space-y-3 border-t border-[#334155]">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
                          <thead>
                            <tr className="border-b border-[#334155] text-[#94A3B8]">
                              {report.headers.map((h) => (
                                <th key={h} className="py-2 pr-4 font-medium">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#334155]/60">
                            {report.rows.map((r, i) => (
                              <tr
                                key={i}
                                className={
                                  r.highlight
                                    ? 'bg-[#101B2D] text-[#F8FAFC] font-semibold'
                                    : 'text-[#D8E3FC]'
                                }
                              >
                                <td className="py-1.5 pr-4">{r.group}</td>
                                <td className="py-1.5 pr-4 text-[#22D3EE]">{r.wns}</td>
                                <td className="py-1.5 pr-4">{r.tns}</td>
                                <td className="py-1.5 pr-4">{r.violatingPaths}</td>
                                {r.allPaths !== undefined && (
                                  <td className="py-1.5 pr-4 text-[#94A3B8]">{r.allPaths}</td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {report.footerNotes.length > 0 && (
                        <div className="pt-2 border-t border-[#334155]/60 space-y-1">
                          {report.footerNotes.map((note, nIdx) => (
                            <div key={nIdx} className="font-mono text-[11px] text-[#94A3B8]">
                              • {note}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Hotspot & Congestion Bounding Box Summary */}
        {stage.hotspotSummary && (
          <div className="bg-[#081325] border border-[#334155] rounded-[4px] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[#F59E0B] uppercase tracking-wider">
                Congestion, Overflow &amp; Local HotSpot Summary
              </span>
              <span className="font-mono text-xs text-[#D8E3FC]">
                Max: <span className="text-[#F59E0B] font-semibold">{stage.hotspotSummary.maxNormalized}</span>{' '}
                · Total:{' '}
                <span className="text-[#22D3EE] font-semibold">{stage.hotspotSummary.totalNormalized}</span>
              </span>
            </div>

            {stage.hotspotSummary.overflowSummary && (
              <div className="font-mono text-[11px] text-[#D8E3FC] bg-[#101B2D] border border-[#334155] px-3 py-2 rounded-[2px]">
                Overflow: {stage.hotspotSummary.overflowSummary}
              </div>
            )}
            {stage.hotspotSummary.densitySummary && (
              <div className="font-mono text-[11px] text-[#94A3B8] bg-[#101B2D] border border-[#334155] px-3 py-2 rounded-[2px]">
                Density / Verification: {stage.hotspotSummary.densitySummary}
              </div>
            )}

            {stage.hotspotSummary.bboxes.length > 0 && (
              <div className="overflow-x-auto pt-1">
                <table className="w-full text-left border-collapse font-mono text-[11px] tabular-nums">
                  <thead>
                    <tr className="border-b border-[#334155] text-[#94A3B8]">
                      <th className="py-1.5 pr-3">#</th>
                      <th className="py-1.5 pr-4">Bounding Box (um)</th>
                      <th className="py-1.5 pr-4">Score</th>
                      <th className="py-1.5">Hierarchy Module</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#334155]/50 text-[#D8E3FC]">
                    {stage.hotspotSummary.bboxes.map((bb) => (
                      <tr key={bb.rank}>
                        <td className="py-1.5 pr-3 text-[#94A3B8]">{bb.rank}</td>
                        <td className="py-1.5 pr-4">{bb.bbox}</td>
                        <td className="py-1.5 pr-4 text-[#F59E0B] font-semibold">{bb.score}</td>
                        <td className="py-1.5 text-[#22D3EE]">{bb.module}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* EDA Screenshots & Terminal Captures for This Stage */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-[#94A3B8] uppercase tracking-wider">
              Stage 0{stage.stageNumber} Evidence ({stage.artifacts.length} EDA Artifacts)
            </span>
            <span className="text-[#22D3EE]">Click any capture or Tcl script to inspect full-size</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stage.artifacts.map((art, aIdx) => (
              <div
                key={aIdx}
                onClick={() => onOpenImage(art.path, `Stage 0${stage.stageNumber}: ${art.title}`)}
                className="bg-[#081325] border border-[#334155] hover:border-[#22D3EE] rounded-[4px] overflow-hidden cursor-pointer group/art transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] bg-[#060D1A] border-b border-[#334155] overflow-hidden">
                    {art.codeSnippet ? (
                      <TclCodeBlock
                        compact
                        filename={art.codeSnippet.filename}
                        language={art.codeSnippet.language}
                        lines={art.codeSnippet.lines}
                      />
                    ) : (
                      <img
                        src={art.path}
                        alt={art.title}
                        loading="lazy"
                        className="w-full h-full object-contain p-1.5 group-hover/art:scale-[1.03] transition-transform duration-300"
                      />
                    )}
                    <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-[#101B2D]/95 border border-[#334155] text-[9px] font-mono text-[#22D3EE] rounded-[2px]">
                      {art.tag}
                    </div>
                    <div className="absolute inset-0 bg-[#101B2D]/40 opacity-0 group-hover/art:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="px-2.5 py-1 text-[11px] font-mono bg-[#1E293B] border border-[#22D3EE] text-[#22D3EE] rounded-[4px] flex items-center gap-1.5">
                        <ZoomIn className="w-3.5 h-3.5" />{' '}
                        {art.codeSnippet
                          ? `Inspect ${art.codeSnippet.language.toUpperCase()} Script`
                          : 'Inspect Full Size'}
                      </span>
                    </div>
                  </div>
                  <div className="p-3 space-y-1">
                    <h6 className="font-mono text-xs font-semibold text-[#F8FAFC] group-hover/art:text-[#22D3EE] transition-colors leading-snug">
                      {art.title}
                    </h6>
                    <p className="text-[11px] text-[#94A3B8] leading-snug">{art.caption}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Transition to Next Stage */}
        <div
          className={`p-3.5 rounded-[4px] border flex flex-wrap items-center justify-between gap-3 ${
            isFinalStage
              ? 'bg-emerald-500/10 border-emerald-400/40'
              : 'bg-[#081325] border-[#334155]'
          }`}
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm">
            {isFinalStage ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <ArrowRight className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
            )}
            <span className="text-[#D8E3FC] leading-relaxed">{stage.transitionToNext}</span>
          </div>

          {!isFinalStage && (
            <button
              type="button"
              onClick={() => handleStageNavClick(idx + 1)}
              className="px-3 py-1 text-[11px] font-mono text-[#22D3EE] bg-[#1E293B] border border-[#334155] hover:border-[#22D3EE] rounded-[2px] whitespace-nowrap cursor-pointer"
            >
              Go to Stage 0{stage.stageNumber + 1} →
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="mt-8 pt-6 border-t border-[#334155] space-y-6">
      {/* Project Overview Dashboard */}
      <div className="bg-[#101B2D] border border-[#334155] rounded-[4px] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#22D3EE] uppercase tracking-wider">
              <span>Project Overview Dashboard</span>
              <span className="text-[#334155]">·</span>
              <span className="text-[#94A3B8]">7 Chronological Stages · Cadence Genus &amp; Innovus</span>
            </div>
            <h4 className="text-lg sm:text-xl font-bold text-[#F8FAFC] mt-1">
              {cva6ImplementationOverview.projectName} — Chronological Physical Design Case Study
            </h4>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Timeline Mode Toggle */}
            <div className="flex items-center p-0.5 bg-[#081325] border border-[#334155] rounded-[4px] font-mono text-xs">
              <button
                type="button"
                onClick={() => setViewMode('timeline')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] cursor-pointer ${
                  viewMode === 'timeline'
                    ? 'bg-[#22D3EE] text-[#101B2D] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <ListOrdered className="w-3.5 h-3.5" />
                <span>Full Vertical Timeline</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('tabs')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] cursor-pointer ${
                  viewMode === 'tabs'
                    ? 'bg-[#22D3EE] text-[#101B2D] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Single-Stage Tab</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowProgressionMatrix((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-[4px] border transition-colors cursor-pointer ${
                showProgressionMatrix
                  ? 'bg-[#22D3EE] text-[#101B2D] border-[#22D3EE] font-semibold'
                  : 'bg-[#081325] text-[#D8E3FC] border-[#334155] hover:border-[#22D3EE]'
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5" />
              <span>{showProgressionMatrix ? 'Hide Stage Matrix' : 'Timing & Overflow Matrix'}</span>
            </button>
          </div>
        </div>

        {/* Overview Key Cards (Design Specs & Architecture) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3 bg-[#081325] border border-[#334155] rounded-[4px]">
            <span className="block font-mono text-[10px] text-[#94A3B8] uppercase">
              Target Clock &amp; MMMC
            </span>
            <span className="block font-mono text-sm font-bold text-[#22D3EE] tabular-nums mt-0.5">
              {cva6ImplementationOverview.clockPeriod} ({cva6ImplementationOverview.clockFrequency})
            </span>
            <span className="block font-mono text-[10px] text-[#94A3B8] mt-0.5">
              {cva6ImplementationOverview.corners}
            </span>
          </div>
          <div className="p-3 bg-[#081325] border border-[#334155] rounded-[4px]">
            <span className="block font-mono text-[10px] text-[#94A3B8] uppercase">
              OCV &amp; CPPR Setup
            </span>
            <span className="block font-mono text-sm font-bold text-[#F8FAFC] mt-0.5">
              Cadence Genus &amp; Innovus
            </span>
            <span className="block font-mono text-[10px] text-[#94A3B8] mt-0.5">
              {cva6ImplementationOverview.ocvCppr}
            </span>
          </div>
          <div className="p-3 bg-[#081325] border border-[#334155] rounded-[4px]">
            <span className="block font-mono text-[10px] text-[#94A3B8] uppercase">
              Core Scale &amp; Macros
            </span>
            <span className="block font-mono text-sm font-bold text-[#F8FAFC] tabular-nums mt-0.5">
              ~200,200 Insts · {cva6ImplementationOverview.macroCount}
            </span>
            <span className="block font-mono text-[10px] text-[#94A3B8] mt-0.5">
              ~23,675 Seq / ~176,522 Comb · {cva6ImplementationOverview.finalUtilization} Final Util.
            </span>
          </div>
          <div className="p-3 bg-[#081325] border border-emerald-400/40 rounded-[4px]">
            <span className="block font-mono text-[10px] text-[#94A3B8] uppercase">
              Signoff Verification
            </span>
            <span className="block font-mono text-sm font-bold text-emerald-400 tabular-nums mt-0.5">
              0 DRC · 0 Glitch Violations
            </span>
            <span className="block font-mono text-[10px] text-[#D8E3FC] mt-0.5">
              reg2reg: -0.022 ns WNS · 0.02% H / 0.15% V
            </span>
          </div>
        </div>

        {/* Implementation Flow Bar */}
        <div className="pt-2">
          <div className="font-mono text-[11px] text-[#94A3B8] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#22D3EE]" />
            <span>
              PnR Flow: Synthesis &amp; SDC → Macro Floorplan → Physical-Aware Synthesis → Placement → Useful Skew CTS → Post-Route Opt → Signoff
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {cva6Stages.map((stage, idx) => {
              const isActive = idx === activeStageIndex;
              const isFinal = stage.stageNumber === 7;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => handleStageNavClick(idx)}
                  className={`p-2.5 rounded-[4px] border text-left transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#22D3EE] border-[#22D3EE] text-[#101B2D]'
                      : 'bg-[#081325] border-[#334155] text-[#D8E3FC] hover:border-[#22D3EE]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                    <span className={isActive ? 'text-[#101B2D] font-bold' : 'text-[#22D3EE]'}>
                      Stage 0{stage.stageNumber}
                    </span>
                    <span
                      className={
                        isActive
                          ? 'text-[#101B2D]/80'
                          : isFinal
                          ? 'text-emerald-400'
                          : 'text-[#94A3B8]'
                      }
                    >
                      {isFinal ? '0 DRC' : stage.edaTool.includes('Genus') ? 'Genus' : 'Innovus'}
                    </span>
                  </div>
                  <div
                    className={`text-xs font-semibold mt-0.5 truncate ${
                      isActive ? 'text-[#101B2D]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {stage.shortTitle}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3-Stage Engineering Case Study Summary (Challenge -> Action -> Result) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {cva6EngineeringPhases.map((phase) => (
          <div
            key={phase.phaseNumber}
            className="bg-[#101B2D] border border-[#334155] rounded-[4px] p-4 sm:p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#334155]">
                <span className="font-mono text-[11px] font-bold text-[#22D3EE]">
                  {phase.phaseNumber}
                </span>
                <span className="font-mono text-[10px] text-[#F59E0B]">{phase.tool}</span>
              </div>
              <h5 className="text-base font-bold text-[#F8FAFC] leading-snug">{phase.title}</h5>

              <div className="space-y-2 text-xs leading-relaxed">
                <p className="text-[#94A3B8]">
                  <span className="font-mono text-[#F59E0B] font-semibold">Challenge: </span>
                  {phase.challenge}
                </p>
                <p className="text-[#D8E3FC]">
                  <span className="font-mono text-[#22D3EE] font-semibold">Action: </span>
                  {phase.action}
                </p>
                <p className="text-[#F8FAFC]">
                  <span className="font-mono text-emerald-400 font-semibold">Result: </span>
                  {phase.result}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#334155] space-y-1">
              {phase.highlights.map((hl, hIdx) => (
                <div key={hIdx} className="font-mono text-[11px] text-[#22D3EE] flex items-start gap-1.5">
                  <span>▸</span>
                  <span className="text-[#D8E3FC]">{hl}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Dedicated Before vs. After Optimization PPA Metrics Table */}
      <div className="bg-[#101B2D] border border-[#22D3EE]/40 rounded-[4px] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#334155]">
          <div>
            <span className="font-mono text-[10px] text-[#22D3EE] uppercase tracking-wider">
              Verified PPA Convergence Summary
            </span>
            <h5 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
              Before vs. After Optimization — PPA Metrics Table
            </h5>
          </div>
          <span className="font-mono text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-400/30 px-2.5 py-1 rounded-[2px]">
            97.4% Synth TNS Cut · 0 DRC · 0 Glitch
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#334155] text-[#94A3B8] bg-[#081325]">
                <th className="py-2.5 px-3">Domain</th>
                <th className="py-2.5 px-3">PPA Metric</th>
                <th className="py-2.5 px-3">Before Optimization</th>
                <th className="py-2.5 px-3">After Optimization / Signoff</th>
                <th className="py-2.5 px-3">Engineering Impact &amp; Context</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]/60">
              {cva6BeforeAfterPpaTable.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#152032]/60 transition-colors">
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-[2px] text-[10px] font-semibold ${
                        row.domain === 'Synthesis'
                          ? 'bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/30'
                          : 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/30'
                      }`}
                    >
                      {row.domain}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#F8FAFC]">{row.metric}</td>
                  <td className="py-2.5 px-3 text-[#94A3B8]">{row.beforeValue}</td>
                  <td
                    className={`py-2.5 px-3 font-semibold ${
                      row.statusAccent === 'emerald' ? 'text-emerald-400' : 'text-[#22D3EE]'
                    }`}
                  >
                    {row.afterValue}
                  </td>
                  <td className="py-2.5 px-3 text-[#D8E3FC]">{row.deltaNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collapsible Stage-by-Stage Progression Matrix */}
      {showProgressionMatrix && (
        <div className="bg-[#101B2D] border border-[#22D3EE]/40 rounded-[4px] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h5 className="font-mono text-xs font-semibold text-[#22D3EE] uppercase tracking-wider">
              Stage-by-Stage Timing, Overflow &amp; Density Matrix
            </h5>
            <span className="font-mono text-[11px] text-[#94A3B8]">
              Final Setup: -0.063 ns / -9.049 ns · Final Hold: -0.006 ns / -0.027 ns · Final DRC: 0
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-[11px] tabular-nums">
              <thead>
                <tr className="border-b border-[#334155] text-[#94A3B8] bg-[#081325]">
                  <th className="py-2 px-2.5">Flow Stage</th>
                  <th className="py-2 px-2.5">Tool</th>
                  <th className="py-2 px-2.5">Setup WNS</th>
                  <th className="py-2 px-2.5">Setup TNS</th>
                  <th className="py-2 px-2.5">Viol. Paths</th>
                  <th className="py-2 px-2.5">Hold Check</th>
                  <th className="py-2 px-2.5">Overflow / DRC</th>
                  <th className="py-2 px-2.5">Density / Area</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334155]/60">
                {cva6ConvergenceProgression.map((row, idx) => {
                  const isFinal = idx === cva6ConvergenceProgression.length - 1;
                  return (
                    <tr
                      key={row.stage}
                      className={isFinal ? 'bg-emerald-500/10 text-[#F8FAFC]' : 'text-[#D8E3FC]'}
                    >
                      <td className="py-2 px-2.5 font-semibold whitespace-nowrap">{row.stage}</td>
                      <td className="py-2 px-2.5 text-[#94A3B8]">{row.tool}</td>
                      <td className={`py-2 px-2.5 ${isFinal ? 'text-[#F59E0B] font-semibold' : ''}`}>
                        {row.setupWns}
                      </td>
                      <td className={`py-2 px-2.5 ${isFinal ? 'text-[#F59E0B] font-semibold' : ''}`}>
                        {row.setupTns}
                      </td>
                      <td className="py-2 px-2.5">{row.setupPaths}</td>
                      <td className="py-2 px-2.5 text-[#94A3B8]">{row.holdStatus}</td>
                      <td className={`py-2 px-2.5 ${isFinal ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}`}>
                        {row.overflow}
                      </td>
                      <td className="py-2 px-2.5 text-[#94A3B8]">{row.density}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Chronological Timeline Content: Either Full Scrollable Vertical Timeline (Default) or Focused Stage Tab */}
      {viewMode === 'timeline' ? (
        <div className="relative space-y-6 pl-0 md:pl-6">
          {/* Subtle vertical timeline track on md+ */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-2 top-4 bottom-4 w-px bg-[#334155]"
          />

          {cva6Stages.map((stage, idx) => (
            <div key={stage.id} className="relative">
              {/* Timeline node marker on md+ */}
              <div
                aria-hidden="true"
                className={`hidden md:flex absolute -left-6 top-6 w-4 h-4 rounded-[2px] border items-center justify-center font-mono text-[9px] font-bold ${
                  stage.stageNumber === 7
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-[#081325] border-[#22D3EE] text-[#22D3EE]'
                }`}
              >
                {stage.stageNumber}
              </div>
              {renderStageCard(stage, idx)}
            </div>
          ))}
        </div>
      ) : (
        renderStageCard(cva6Stages[activeStageIndex], activeStageIndex)
      )}
    </div>
  );
};
