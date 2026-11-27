import React, { useState, useMemo } from 'react';
import { Maximize2, Compass } from 'lucide-react';

interface SiliconFloorplanViewerProps {
  onOpenImage?: (imagePath: string, title: string) => void;
}

interface MacroDef {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: string;
  pins: number;
  region: 'left' | 'bottom' | 'right';
}

export const SiliconFloorplanViewer: React.FC<SiliconFloorplanViewerProps> = ({
  onOpenImage,
}) => {
  // Layer visibility toggles
  const [showMacros, setShowMacros] = useState(true);
  const [showStdCells, setShowStdCells] = useState(true);
  const [showPowerMesh, setShowPowerMesh] = useState(true);
  const [showSignalNets, setShowSignalNets] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);

  // Hover state
  const [hoveredMacro, setHoveredMacro] = useState<MacroDef | null>(null);
  const [cursorCoords, setCursorCoords] = useState<{ x: number; y: number }>({
    x: 500.0,
    y: 310.0,
  });

  // 24 SRAM Macros definitions matching the finished CVA6 post-route floorplan:
  // - Upper-Left: 3 vertical macro pairs (6 macros)
  // - Bottom Row: 7 vertical macro pairs (14 tall macros across lower ~53% of die)
  // - Right Side: 2 stacked vertical macro pairs (4 macros above/spanning right wing)
  // Die normalized: 0.0 to 1000.0 µm coordinate space
  const macros: MacroDef[] = useMemo(() => {
    const list: MacroDef[] = [];

    // Upper-Left: 3 vertical SRAM pairs (6 macros) above the bottom row
    const leftMacroNames = [
      'sram_itlb_tag_0',
      'sram_itlb_tag_1',
      'sram_icache_tag_0',
      'sram_icache_tag_1',
      'sram_dcache_tag_0',
      'sram_dcache_tag_1',
    ];
    for (let p = 0; p < 3; p++) {
      const pairX = 44 + p * 72;
      for (let half = 0; half < 2; half++) {
        const idx = p * 2 + half;
        list.push({
          id: `M_L${idx + 1}`,
          name: leftMacroNames[idx],
          type: 'SRAM 256x45b',
          x: pairX + half * 37,
          y: 185,
          w: 31,
          h: 273,
          orientation: half === 0 ? 'R0' : 'MY',
          pins: 48,
          region: 'left',
        });
      }
    }

    // Bottom Row: 7 vertical SRAM pairs (14 tall macros) across the lower ~53% of the die
    for (let p = 0; p < 7; p++) {
      const pairX = 44 + p * 100;
      for (let half = 0; half < 2; half++) {
        const idx = p * 2 + half;
        const cacheTag = idx < 7 ? `icache_data_${idx}` : `dcache_data_${idx - 7}`;
        list.push({
          id: `M_B${idx + 1}`,
          name: `sram_${cacheTag}`,
          type: 'SRAM 256x128b',
          x: pairX + half * 51,
          y: 472,
          w: 43,
          h: 484,
          orientation: half === 0 ? 'R0' : 'MY',
          pins: 64,
          region: 'bottom',
        });
      }
    }

    // Right Side: 2 stacked vertical SRAM macro pairs (4 macros) on the right wing
    const rightMacroNames = [
      'sram_wbuffer_0',
      'sram_wbuffer_1',
      'sram_mmu_ctx_0',
      'sram_mmu_ctx_1',
    ];
    for (let row = 0; row < 2; row++) {
      const rowY = 335 + row * 316;
      for (let col = 0; col < 2; col++) {
        const idx = row * 2 + col;
        list.push({
          id: `M_R${idx + 1}`,
          name: rightMacroNames[idx],
          type: 'SRAM 256x128b',
          x: 762 + col * 100,
          y: rowY,
          w: 92,
          h: 305,
          orientation: col === 0 ? 'R0' : 'MY',
          pins: 52,
          region: 'right',
        });
      }
    }

    return list;
  }, []);

  // Vertical yellow VDD/VSS power stripe centerlines running through each SRAM pair channel
  const macroPowerStripeXs = useMemo(() => {
    const leftStripes = [0, 1, 2].map((p) => 44 + p * 72 + 34);
    const bottomStripes = [0, 1, 2, 3, 4, 5, 6].map((p) => 44 + p * 100 + 47);
    const rightStripes = [762 + 96];
    return { leftStripes, bottomStripes, rightStripes };
  }, []);

  // Track mouse coordinates calibrated to 0.0 µm – 1000.0 µm CVA6 die size
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setCursorCoords({
      x: +(px * 1000).toFixed(1),
      y: +(py * 1000).toFixed(1),
    });
  };

  return (
    <div className="bg-[#1E293B] border border-[#334155] rounded-[4px] p-4 sm:p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between">
      {/* Top EDA Window Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#334155]">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-[1px] bg-emerald-400" />
          <span className="font-mono text-xs font-semibold text-[#F8FAFC]">
            INNOVUS 21.1 // CVA6_CORE_POSTROUTE
          </span>
          <span className="hidden sm:inline text-xs text-[#334155]">·</span>
          <span className="hidden sm:inline font-mono text-[11px] text-[#94A3B8]">
            200,200 LEAF INSTS
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] px-2 py-0.5 rounded-[2px] bg-emerald-500/10 border border-emerald-400/40 text-emerald-400 font-semibold">
            POST_ROUTE · 0 DRC
          </span>
          {onOpenImage && (
            <button
              onClick={() =>
                onOpenImage(
                  '/assets/cva6/stages/p21_img1.jpg',
                  'Final Post-Route CVA6 Die Congestion Map (0 DRC)'
                )
              }
              className="p-1 text-[#94A3B8] hover:text-[#22D3EE] border border-[#334155] rounded-[2px] transition-colors"
              title="Inspect final Cadence Innovus CVA6 layout"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Layer Visibility Toggle Bar (EDA Inspector Bar) */}
      <div className="flex flex-wrap items-center gap-1.5 pb-3 mb-3 border-b border-[#334155]/60 text-[10px] font-mono">
        <span className="text-[#94A3B8] mr-1 hidden sm:inline">LAYERS:</span>

        {/* Macros Toggle */}
        <button
          onClick={() => setShowMacros(!showMacros)}
          className={`px-2 py-1 rounded-[2px] border transition-colors flex items-center gap-1 ${
            showMacros
              ? 'bg-[#152032] border-[#22D3EE] text-[#22D3EE]'
              : 'bg-[#101B2D] border-[#334155] text-[#94A3B8] opacity-50'
          }`}
          title="Toggle 24 SRAM hard memory macros"
        >
          <span className="w-2 h-2 rounded-[1px] bg-[#22D3EE]" />
          <span>24 Macros</span>
        </button>

        {/* Std Cells Toggle */}
        <button
          onClick={() => setShowStdCells(!showStdCells)}
          className={`px-2 py-1 rounded-[2px] border transition-colors flex items-center gap-1 ${
            showStdCells
              ? 'bg-[#152032] border-[#22D3EE] text-[#22D3EE]'
              : 'bg-[#101B2D] border-[#334155] text-[#94A3B8] opacity-50'
          }`}
          title="Toggle 200,200 standard cell instances (57.58% utilization)"
        >
          <span className="w-2 h-2 rounded-[1px] bg-emerald-400" />
          <span>Std Cells (~200.2K)</span>
        </button>

        {/* Power Mesh Toggle */}
        <button
          onClick={() => setShowPowerMesh(!showPowerMesh)}
          className={`px-2 py-1 rounded-[2px] border transition-colors flex items-center gap-1 ${
            showPowerMesh
              ? 'bg-[#152032] border-[#22D3EE] text-[#22D3EE]'
              : 'bg-[#101B2D] border-[#334155] text-[#94A3B8] opacity-50'
          }`}
          title="Toggle VDD/VSS Power Distribution Rings & Vertical Stripes"
        >
          <span className="w-2 h-2 rounded-[1px] bg-[#F59E0B]" />
          <span>Power Mesh (PDN)</span>
        </button>

        {/* Signal Nets Toggle */}
        <button
          onClick={() => setShowSignalNets(!showSignalNets)}
          className={`px-2 py-1 rounded-[2px] border transition-colors flex items-center gap-1 ${
            showSignalNets
              ? 'bg-[#152032] border-[#22D3EE] text-[#22D3EE]'
              : 'bg-[#101B2D] border-[#334155] text-[#94A3B8] opacity-50'
          }`}
          title="Toggle M3-M5 post-route signal tracks"
        >
          <span className="w-2 h-2 rounded-[1px] bg-indigo-400" />
          <span>Signal Nets</span>
        </button>

        {/* Hotspots Toggle */}
        <button
          onClick={() => setShowHotspots(!showHotspots)}
          className={`px-2 py-1 rounded-[2px] border transition-colors flex items-center gap-1 ${
            showHotspots
              ? 'bg-[#152032] border-[#22D3EE] text-[#22D3EE]'
              : 'bg-[#101B2D] border-[#334155] text-[#94A3B8] opacity-50'
          }`}
          title="Toggle localized signoff hotspot markers (0.52 max in ex_stage_i & lsu_i)"
        >
          <span className="w-2 h-2 rounded-[1px] bg-amber-400" />
          <span>Hotspots</span>
        </button>
      </div>

      {/* Main Floorplan Canvas Viewer */}
      <div className="relative aspect-square sm:aspect-[4/3] bg-[#060D1A] border border-[#334155] rounded-[2px] overflow-hidden select-none">
        <svg
          viewBox="0 0 1000 1000"
          className="w-full h-full cursor-crosshair"
          onMouseMove={handleMouseMove}
        >
          <defs>
            {/* Fine Substrate Gcell grid */}
            <pattern
              id="gcellGrid"
              width="25"
              height="25"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 25 0 L 0 0 0 25"
                fill="none"
                stroke="#152032"
                strokeWidth="0.7"
              />
            </pattern>

            {/* Standard Cell Site Rows Pattern */}
            <pattern
              id="stdCellRows"
              width="1000"
              height="9"
              patternUnits="userSpaceOnUse"
            >
              <rect x="0" y="0" width="1000" height="4" fill="#132238" />
              <rect x="0" y="4" width="1000" height="0.8" fill="#1E293B" />
              <rect x="0" y="4.8" width="1000" height="3.6" fill="#0D192B" />
              <line
                x1="0"
                y1="9"
                x2="1000"
                y2="9"
                stroke="#1E293B"
                strokeWidth="0.5"
              />
            </pattern>

            {/* Clip Path for Top-Center T/L-Shaped Open Core Standard-Cell Region */}
            <clipPath id="stdCellCoreClip">
              <path d="M 42 46 L 958 46 L 958 328 L 754 328 L 754 464 L 262 464 L 262 178 L 42 178 Z" />
            </clipPath>

            {/* Macro memory core internal crosshatch */}
            <pattern
              id="macroCrosshatch"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 0 L 8 8 M 8 0 L 0 8"
                fill="none"
                stroke="#2A3548"
                strokeWidth="0.5"
              />
            </pattern>

            {/* Halo keepout stripe pattern */}
            <pattern
              id="haloKeepout"
              width="12"
              height="12"
              patternTransform="rotate(45)"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="12"
                stroke="#22D3EE"
                strokeWidth="2"
                strokeOpacity="0.15"
              />
            </pattern>

            {/* Subtle Signoff Localized Hotspot Gradients (0.52 Max Hotspot in ex_stage_i / lsu_i) */}
            <radialGradient id="signoffHotspotAmber" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#10B981" stopOpacity="0.18" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="signoffHotspotEmerald" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#22D3EE" stopOpacity="0.12" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Background Silicon Substrate */}
          <rect width="1000" height="1000" fill="#081325" />
          <rect width="1000" height="1000" fill="url(#gcellGrid)" />

          {/* Die Boundary */}
          <rect
            x="20"
            y="20"
            width="960"
            height="960"
            fill="none"
            stroke="#334155"
            strokeWidth="2"
          />

          {/* Top-Center T/L-Shaped Standard Cell Core (200,200 instances, 57.58% utilization) */}
          {showStdCells && (
            <g id="standardCellRegion" clipPath="url(#stdCellCoreClip)">
              {/* Base dense standard-cell placement rows across the T/L-shaped open core */}
              <rect
                x="42"
                y="46"
                width="916"
                height="418"
                fill="url(#stdCellRows)"
              />

              {/* Uniformly placed standard-cell blocks (Inverters, DFFs, ALU/LSU logic) */}
              {Array.from({ length: 46 }).map((_, r) => {
                const yPos = 49 + r * 9;
                return (
                  <g key={`row-${r}`} opacity="0.62">
                    <rect x={48 + (r % 4) * 6} y={yPos} width={28 + (r % 5) * 4} height="6.5" fill="#38BDF8" opacity="0.32" />
                    <rect x={95 + (r % 6) * 7} y={yPos} width={34 + (r % 4) * 5} height="6.5" fill="#34D399" opacity="0.34" />
                    <rect x={160 + (r % 5) * 8} y={yPos} width={42 + (r % 3) * 6} height="6.5" fill="#818CF8" opacity="0.34" />
                    <rect x={235 + (r % 7) * 6} y={yPos} width={30 + (r % 5) * 4} height="6.5" fill="#38BDF8" opacity="0.38" />
                    <rect x={295 + (r % 5) * 9} y={yPos} width={44 + (r % 4) * 5} height="6.5" fill="#34D399" opacity="0.36" />
                    <rect x={372 + (r % 8) * 7} y={yPos} width={36 + (r % 6) * 4} height="6.5" fill="#22D3EE" opacity="0.34" />
                    <rect x={445 + (r % 6) * 8} y={yPos} width={48 + (r % 3) * 6} height="6.5" fill="#818CF8" opacity="0.36" />
                    <rect x={528 + (r % 7) * 7} y={yPos} width={38 + (r % 5) * 5} height="6.5" fill="#34D399" opacity="0.36" />
                    <rect x={602 + (r % 5) * 9} y={yPos} width={42 + (r % 4) * 5} height="6.5" fill="#38BDF8" opacity="0.38" />
                    <rect x={678 + (r % 6) * 7} y={yPos} width={36 + (r % 5) * 4} height="6.5" fill="#818CF8" opacity="0.34" />
                    <rect x={765 + (r % 5) * 8} y={yPos} width={40 + (r % 4) * 5} height="6.5" fill="#34D399" opacity="0.35" />
                    <rect x={840 + (r % 7) * 6} y={yPos} width={44 + (r % 3) * 6} height="6.5" fill="#38BDF8" opacity="0.35" />
                    <rect x={905 + (r % 4) * 5} y={yPos} width={32 + (r % 4) * 4} height="6.5" fill="#22D3EE" opacity="0.32" />
                  </g>
                );
              })}
            </g>
          )}

          {/* Post-Route Signal Routing Nets (M3–M5 dense uniform mesh inside the T/L open core) */}
          {showSignalNets && (
            <g id="signalRoutingNets">
              <g clipPath="url(#stdCellCoreClip)" opacity="0.58">
                {/* Horizontal signal tracks M3 / M5 */}
                {Array.from({ length: 24 }).map((_, i) => (
                  <line
                    key={`sig-h-${i}`}
                    x1="44"
                    y1={54 + i * 17.5}
                    x2="956"
                    y2={54 + i * 17.5}
                    stroke="#38BDF8"
                    strokeWidth="0.75"
                    strokeDasharray={i % 3 === 0 ? '6, 3' : 'none'}
                    opacity={0.28 + (i % 4) * 0.12}
                  />
                ))}

                {/* Vertical signal tracks M4 */}
                {Array.from({ length: 27 }).map((_, i) => (
                  <line
                    key={`sig-v-${i}`}
                    x1={56 + i * 34}
                    y1="48"
                    x2={56 + i * 34}
                    y2="464"
                    stroke="#818CF8"
                    strokeWidth="0.75"
                    strokeDasharray={i % 4 === 0 ? '7, 4' : 'none'}
                    opacity={0.25 + (i % 3) * 0.12}
                  />
                ))}
              </g>

              {/* Clean routed macro-to-core bus trunks along interface channels */}
              <path
                d="M 150 185 L 150 140 L 390 140 L 390 280"
                fill="none"
                stroke="#22D3EE"
                strokeWidth="1.1"
                opacity="0.7"
              />
              <path
                d="M 262 320 L 340 320 L 340 245 L 520 245"
                fill="none"
                stroke="#22D3EE"
                strokeWidth="1.1"
                opacity="0.7"
              />
              <path
                d="M 490 472 L 490 405 L 610 405 L 610 270"
                fill="none"
                stroke="#34D399"
                strokeWidth="1.1"
                opacity="0.72"
              />
              <path
                d="M 762 420 L 690 420 L 690 215 L 820 215 L 820 335"
                fill="none"
                stroke="#34D399"
                strokeWidth="1.1"
                opacity="0.72"
              />
            </g>
          )}

          {/* Finished Signoff Hotspots Layer (0.52 Max Hotspot localized in ex_stage_i & lsu_i, 0 DRC) */}
          {showHotspots && (
            <g id="congestionHeatmap" pointerEvents="none">
              {/* Subtle localized hotspot #1: ex_stage_i (score 0.52-0.87 localized bin) */}
              <circle cx="595" cy="295" r="56" fill="url(#signoffHotspotAmber)" />
              <rect
                x="576"
                y="278"
                width="38"
                height="34"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="0.9"
                strokeDasharray="3, 2"
                opacity="0.65"
              />
              <text
                x="595"
                y="272"
                fill="#FBBF24"
                fontSize="8"
                fontFamily="JetBrains Mono"
                textAnchor="middle"
                opacity="0.9"
              >
                ex_stage_i (0.52)
              </text>

              {/* Subtle localized hotspot #2: ex_stage_i/lsu_i */}
              <circle cx="372" cy="378" r="44" fill="url(#signoffHotspotEmerald)" />
              <rect
                x="356"
                y="364"
                width="32"
                height="28"
                fill="none"
                stroke="#34D399"
                strokeWidth="0.9"
                strokeDasharray="3, 2"
                opacity="0.65"
              />
              <text
                x="372"
                y="358"
                fill="#34D399"
                fontSize="8"
                fontFamily="JetBrains Mono"
                textAnchor="middle"
                opacity="0.9"
              >
                lsu_i (0.35)
              </text>
            </g>
          )}

          {/* 24 Hard Macros (Finished CVA6 Floorplan Geometry) */}
          {showMacros && (
            <g id="hardMacrosLayer">
              {macros.map((m) => {
                const isHovered = hoveredMacro?.id === m.id;

                return (
                  <g
                    key={m.id}
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredMacro(m)}
                    onMouseLeave={() => setHoveredMacro(null)}
                  >
                    {/* Macro Placement Keepout Halo */}
                    <rect
                      x={m.x - 3}
                      y={m.y - 3}
                      width={m.w + 6}
                      height={m.h + 6}
                      fill="url(#haloKeepout)"
                      stroke="#22D3EE"
                      strokeWidth="0.8"
                      strokeDasharray="3, 2"
                      opacity={isHovered ? 0.8 : 0.3}
                    />

                    {/* Macro Main Body Container */}
                    <rect
                      x={m.x}
                      y={m.y}
                      width={m.w}
                      height={m.h}
                      fill="#231D2B"
                      stroke={isHovered ? '#22D3EE' : '#64748B'}
                      strokeWidth={isHovered ? 1.8 : 1}
                    />

                    {/* Macro Memory Array Internal Pattern */}
                    <rect
                      x={m.x + 2.5}
                      y={m.y + 2.5}
                      width={m.w - 5}
                      height={m.h - 5}
                      fill="url(#macroCrosshatch)"
                      opacity="0.75"
                    />

                    {/* Macro Pin Bars (Gold pins along interface edges) */}
                    {m.region === 'bottom' && (
                      <g>
                        {Array.from({ length: 4 }).map((_, pi) => (
                          <rect
                            key={`pin-t-${pi}`}
                            x={m.x + 5 + pi * 9}
                            y={m.y - 2}
                            width="3.5"
                            height="3.5"
                            fill="#F59E0B"
                            stroke="#081325"
                            strokeWidth="0.4"
                          />
                        ))}
                      </g>
                    )}

                    {m.region === 'left' && (
                      <g>
                        {Array.from({ length: 6 }).map((_, pi) => (
                          <rect
                            key={`pin-r-${pi}`}
                            x={m.x + m.w - 1.5}
                            y={m.y + 18 + pi * 42}
                            width="3"
                            height="4"
                            fill="#F59E0B"
                            stroke="#081325"
                            strokeWidth="0.4"
                          />
                        ))}
                      </g>
                    )}

                    {m.region === 'right' && (
                      <g>
                        {Array.from({ length: 6 }).map((_, pi) => (
                          <rect
                            key={`pin-l-${pi}`}
                            x={m.x - 1.5}
                            y={m.y + 20 + pi * 44}
                            width="3.5"
                            height="4"
                            fill="#F59E0B"
                            stroke="#081325"
                            strokeWidth="0.4"
                          />
                        ))}
                      </g>
                    )}

                    {/* Macro Label */}
                    <text
                      x={m.x + m.w / 2}
                      y={m.y + m.h / 2 - 4}
                      fill={isHovered ? '#22D3EE' : '#F8FAFC'}
                      fontSize={m.w < 36 ? '6.5' : m.w < 60 ? '7.5' : '9'}
                      fontFamily="JetBrains Mono"
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {m.id}
                    </text>
                    <text
                      x={m.x + m.w / 2}
                      y={m.y + m.h / 2 + 7}
                      fill="#94A3B8"
                      fontSize={m.w < 36 ? '5.5' : '6.5'}
                      fontFamily="JetBrains Mono"
                      textAnchor="middle"
                    >
                      SRAM
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Power Distribution Network: Core Rings & Vertical Yellow VDD/VSS Stripes through SRAM Columns */}
          {showPowerMesh && (
            <g id="powerMeshStripes" pointerEvents="none">
              {/* Outer Core Ring VDD */}
              <rect
                x="30"
                y="30"
                width="940"
                height="940"
                fill="none"
                stroke="#22D3EE"
                strokeWidth="2.2"
                strokeOpacity="0.72"
              />
              {/* Inner Core Ring VSS */}
              <rect
                x="36"
                y="36"
                width="928"
                height="928"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.2"
                strokeOpacity="0.82"
              />

              {/* Subtle Horizontal M6 VDD/VSS Stripes across Core */}
              {Array.from({ length: 10 }).map((_, i) => (
                <g key={`pm-h-${i}`}>
                  <line
                    x1="36"
                    y1={82 + i * 90}
                    x2="964"
                    y2={82 + i * 90}
                    stroke="#22D3EE"
                    strokeWidth="1.2"
                    strokeOpacity="0.24"
                  />
                  <line
                    x1="36"
                    y1={96 + i * 90}
                    x2="964"
                    y2={96 + i * 90}
                    stroke="#F59E0B"
                    strokeWidth="1.2"
                    strokeOpacity="0.22"
                  />
                </g>
              ))}

              {/* Vertical Yellow VDD/VSS Power Stripes running cleanly through Upper-Left SRAM pairs */}
              {macroPowerStripeXs.leftStripes.map((sx, idx) => (
                <g key={`vstripe-left-${idx}`}>
                  <line
                    x1={sx - 1.5}
                    y1="183"
                    x2={sx - 1.5}
                    y2="460"
                    stroke="#FACC15"
                    strokeWidth="2.2"
                    strokeOpacity="0.92"
                  />
                  <line
                    x1={sx + 1.5}
                    y1="183"
                    x2={sx + 1.5}
                    y2="460"
                    stroke="#F59E0B"
                    strokeWidth="1.6"
                    strokeDasharray="10, 4"
                    strokeOpacity="0.85"
                  />
                </g>
              ))}

              {/* Vertical Yellow VDD/VSS Power Stripes running cleanly through Bottom Row SRAM pairs */}
              {macroPowerStripeXs.bottomStripes.map((sx, idx) => (
                <g key={`vstripe-bot-${idx}`}>
                  <line
                    x1={sx - 2}
                    y1="470"
                    x2={sx - 2}
                    y2="958"
                    stroke="#FACC15"
                    strokeWidth="2.5"
                    strokeOpacity="0.95"
                  />
                  <line
                    x1={sx + 2}
                    y1="470"
                    x2={sx + 2}
                    y2="958"
                    stroke="#F59E0B"
                    strokeWidth="1.8"
                    strokeDasharray="12, 4"
                    strokeOpacity="0.85"
                  />
                </g>
              ))}

              {/* Vertical Yellow VDD/VSS Power Stripes running cleanly through Right-Side stacked SRAM pairs */}
              {macroPowerStripeXs.rightStripes.map((sx, idx) => (
                <g key={`vstripe-right-${idx}`}>
                  <line
                    x1={sx - 2}
                    y1="333"
                    x2={sx - 2}
                    y2="958"
                    stroke="#FACC15"
                    strokeWidth="2.5"
                    strokeOpacity="0.95"
                  />
                  <line
                    x1={sx + 2}
                    y1="333"
                    x2={sx + 2}
                    y2="958"
                    stroke="#F59E0B"
                    strokeWidth="1.8"
                    strokeDasharray="12, 4"
                    strokeOpacity="0.85"
                  />
                </g>
              ))}
            </g>
          )}

          {/* Top-Edge Fixed I/O Pin Bar & Boundary Pads */}
          <g id="bondPads" opacity="0.85">
            {/* Continuous Top-Edge I/O Pin Rail matching CVA6 Innovus floorplan */}
            <rect
              x="40"
              y="22"
              width="920"
              height="6"
              fill="#FACC15"
              stroke="#081325"
              strokeWidth="0.5"
            />
            {Array.from({ length: 20 }).map((_, i) => (
              <rect
                key={`pad-b-${i}`}
                x={65 + i * 45}
                y="972"
                width="20"
                height="5"
                fill="#F59E0B"
                stroke="#081325"
                strokeWidth="0.5"
                opacity="0.55"
              />
            ))}
          </g>

          {/* Subtle Open Core & Channel Label */}
          <g id="channelAnnotations" opacity="0.75">
            <line
              x1="262"
              y1="467"
              x2="754"
              y2="467"
              stroke="#64748B"
              strokeWidth="0.8"
              strokeDasharray="4, 3"
            />
            <text
              x="508"
              y="105"
              fill="#22D3EE"
              fontSize="8.5"
              fontFamily="JetBrains Mono"
              textAnchor="middle"
              opacity="0.75"
            >
              CVA6 OPEN CORE · 200,200 LEAF INSTS · 57.58% UTIL
            </text>
          </g>
        </svg>

        {/* Live Hover Macro Inspector Tooltip Overlay */}
        {hoveredMacro && (
          <div className="absolute top-3 left-3 bg-[#101B2D]/95 border border-[#22D3EE] p-3 rounded-[3px] shadow-2xl backdrop-blur-md font-mono text-[11px] space-y-1 pointer-events-none z-20 max-w-xs">
            <div className="flex items-center justify-between text-[#22D3EE] font-bold">
              <span>{hoveredMacro.id}</span>
              <span>{hoveredMacro.orientation}</span>
            </div>
            <div className="text-[#F8FAFC] font-semibold">{hoveredMacro.name}</div>
            <div className="text-[#94A3B8] text-[10px]">
              Type: {hoveredMacro.type} · Pins: {hoveredMacro.pins}
            </div>
            <div className="text-[#F59E0B] text-[10px] pt-1 border-t border-[#334155]">
              Position: [{hoveredMacro.x.toFixed(1)}µm, {hoveredMacro.y.toFixed(1)}µm]
            </div>
          </div>
        )}

        {/* Bottom-Right HUD Coordinates Readout (0.0 µm – 1000.0 µm) */}
        <div className="absolute bottom-2 right-2 bg-[#101B2D]/90 border border-[#334155] px-2.5 py-1 rounded-[2px] font-mono text-[10px] text-[#94A3B8] flex items-center gap-2 pointer-events-none">
          <Compass className="w-3 h-3 text-[#22D3EE]" />
          <span>X: {cursorCoords.x.toFixed(1)} µm</span>
          <span>·</span>
          <span>Y: {cursorCoords.y.toFixed(1)} µm</span>
        </div>
      </div>

      {/* Bottom Telemetry & Console Status Quote */}
      <div className="mt-3 p-3 bg-[#101B2D] border border-[#334155] rounded-[2px] font-mono text-xs space-y-1">
        <div className="flex flex-wrap items-center justify-between text-[11px] text-[#22D3EE]">
          <span>@innovus 29&gt; verify_drc &amp; report_congestion</span>
          <span className="text-emerald-400">0 DRC · 0 Glitch · overflow: 452</span>
        </div>
        <div className="flex flex-wrap items-center justify-between text-[11px] text-[#94A3B8]">
          <span>Overflow: 0.02% H / 0.15% V · 57.58% final util.</span>
          <span className="text-[#F8FAFC]">Hotspot Max: 0.52 | reg2reg WNS: -0.022 ns</span>
        </div>
      </div>
    </div>
  );
};
