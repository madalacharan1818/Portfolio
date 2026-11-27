import { CVA6StageData } from '../types/portfolio';
import {
  CVA6_PHYSYN_TCL_SNIPPET,
  CVA6_SDC_SNIPPET,
  CVA6_SYNTH_TCL_SNIPPET,
} from './gallery';

export const cva6ImplementationOverview = {
  projectName: '64-bit RISC-V CVA6 Core (RTL-to-GDSII)',
  domain: 'VLSI Physical Design',
  edaTools: ['Cadence Genus', 'Cadence Innovus'],
  clockPeriod: '1.500 ns',
  clockFrequency: '667 MHz',
  exactFrequency: '666.7 MHz',
  corners: 'Dual-Corner MMMC (ss125c_rcw & ssm40c_cw)',
  ocvCppr: 'OCV Derating (1.05 late / 0.90 early) · CPPR Enabled',
  instanceCount: '~200,200 Total (~23,675 Seq / ~176,522 Comb)',
  macroCount: '24 SRAM Macros',
  finalUtilization: '57.58%',
  status: 'Post-Route & 0-DRC Signoff',
  flowSteps: [
    { step: '01', name: 'Synthesis & SDC', stageRef: 'Stage 01' },
    { step: '02', name: 'Macro Floorplan', stageRef: 'Stage 02' },
    { step: '03', name: 'Physical-Aware Synthesis', stageRef: 'Stage 03' },
    { step: '04', name: 'Standard-Cell Placement', stageRef: 'Stage 04' },
    { step: '05', name: 'CTS & Post-CTS', stageRef: 'Stage 05' },
    { step: '06', name: 'Post-Route Optimization', stageRef: 'Stage 06' },
    { step: '07', name: 'Useful Skew & 0-DRC Signoff', stageRef: 'Stage 07' },
  ],
};

export interface CVA6CasePhase {
  phaseNumber: string;
  title: string;
  tool: string;
  challenge: string;
  action: string;
  result: string;
  highlights: string[];
}

export const cva6EngineeringPhases: CVA6CasePhase[] = [
  {
    phaseNumber: 'STAGE 01',
    title: 'Logic Synthesis & SDC Constraint Refinement',
    tool: 'Cadence Genus',
    challenge:
      'Initial logic synthesis at 1.500 ns (667 MHz) produced -829.77 ns Setup TNS across 5,680 violating paths, dominated by boundary reg2out (WNS -0.875 ns) and in2reg (WNS -0.294 ns) logic cones.',
    action:
      'Applied set_multicycle_path (-setup 2, -hold 1) on specified boundary in2reg / reg2out paths and disabled false SRAM timing arcs between RET1N and CEN pins.',
    result:
      'Achieved a 97.4% reduction in Setup TNS (-829.77 ns → -21.82 ns) and cut violating paths from 5,680 down to 1,737.',
    highlights: [
      'Setup TNS: -829.77 ns → -21.82 ns (-97.4%)',
      'Violating Paths: 5,680 → 1,737',
      'reg2reg tightened to -0.020 ns WNS / -5.421 ns TNS',
    ],
  },
  {
    phaseNumber: 'STAGE 02',
    title: '24-Macro Floorplan & Physical-Aware Synthesis',
    tool: 'Cadence Genus Physical & Innovus',
    challenge:
      'Initial 24-macro floorplan placement caused high congestion hotspots and routing overflow across SRAM memory channels.',
    action:
      'Rearranged the 24 SRAM macros around the lower and outer core periphery with clean VDD/VSS power rings and stripes verified at 0 Power DRC violations, then executed Physical-Aware Synthesis (syn_map -physical / syn_opt -spatial) using the updated Floorplan DEF.',
    result:
      'Eliminated pre-placement congestion spikes and improved placement density uniformity at 52.54% initial Floorplan utilization (0.02% H / 0.04% V overflow).',
    highlights: [
      '24 SRAM Macros rearranged with 0-DRC PDN rings & stripes',
      'Spatial Physical-Aware Synthesis via Floorplan DEF',
      'Post-placement overflow bounded to 0.02% H / 0.04% V',
    ],
  },
  {
    phaseNumber: 'STAGE 03',
    title: 'Useful Skew CTS, Post-Route Optimization & Signoff',
    tool: 'Cadence Innovus',
    challenge:
      'Post-Route RC extraction initially exposed -0.276 ns Setup WNS (-413.443 ns TNS across 7,328 paths), -0.083 ns Hold WNS (-9.175 ns TNS), and 471 max_tran DRV nets.',
    action:
      'Implemented Useful Skew CTS and multi-stage Post-Route timing/DRV optimization (timeDesign / optDesign) across dual-corner MMMC views (ss125c_rcw and ssm40c_cw) with OCV and CPPR enabled.',
    result:
      'Converged internal reg2reg Setup to -0.022 ns WNS / -0.208 ns TNS (41 paths), Hold to -0.006 ns WNS / -0.027 ns TNS, Overflow to 0.02% H / 0.15% V, and achieved 0 DRC Violations and 0 Glitch Violations.',
    highlights: [
      'Internal reg2reg Setup: -0.022 ns WNS / -0.208 ns TNS',
      'Hold Reduced: -0.083 ns / -9.175 ns → -0.006 ns / -0.027 ns',
      '0 DRC Violations · 0 Glitch Violations · 57.58% Final Util.',
    ],
  },
];

export interface BeforeAfterPpaRow {
  domain: 'Synthesis' | 'Post-Route';
  metric: string;
  beforeValue: string;
  afterValue: string;
  deltaNote: string;
  statusAccent?: 'emerald' | 'cyan' | 'amber';
}

export const cva6BeforeAfterPpaTable: BeforeAfterPpaRow[] = [
  {
    domain: 'Synthesis',
    metric: 'Setup TNS (All Path Groups)',
    beforeValue: '-829.77 ns',
    afterValue: '-21.82 ns',
    deltaNote: '97.4% TNS Reduction (Multicycle SDC)',
    statusAccent: 'emerald',
  },
  {
    domain: 'Synthesis',
    metric: 'Violating Setup Paths',
    beforeValue: '5,680 paths',
    afterValue: '1,737 paths',
    deltaNote: '-3,943 paths (-69.4%)',
    statusAccent: 'cyan',
  },
  {
    domain: 'Synthesis',
    metric: 'Boundary WNS (reg2out / in2reg)',
    beforeValue: '-0.875 ns / -0.294 ns',
    afterValue: '-0.061 ns / -0.111 ns',
    deltaNote: 'SDC multicycle + RET1N↔CEN false-arc cleanup',
    statusAccent: 'cyan',
  },
  {
    domain: 'Synthesis',
    metric: 'Internal reg2reg (WNS / TNS)',
    beforeValue: '-0.142 ns / -89.311 ns',
    afterValue: '-0.020 ns / -5.421 ns',
    deltaNote: '93.9% internal reg2reg TNS reduction',
    statusAccent: 'emerald',
  },
  {
    domain: 'Post-Route',
    metric: 'Internal reg2reg Setup (WNS / TNS)',
    beforeValue: '-0.217 ns / -278.054 ns',
    afterValue: '-0.022 ns / -0.208 ns',
    deltaNote: '41 paths (in2out feedthroughs -0.063 ns WNS)',
    statusAccent: 'emerald',
  },
  {
    domain: 'Post-Route',
    metric: 'Overall Setup (WNS / TNS / Paths)',
    beforeValue: '-0.276 ns / -413.443 ns (7,328)',
    afterValue: '-0.063 ns / -9.049 ns (297)',
    deltaNote: '97.8% Post-Route Setup TNS reduction',
    statusAccent: 'cyan',
  },
  {
    domain: 'Post-Route',
    metric: 'Hold Timing (WNS / TNS / Paths)',
    beforeValue: '-0.083 ns / -9.175 ns (745)',
    afterValue: '-0.006 ns / -0.027 ns (21)',
    deltaNote: '99.7% Hold TNS reduction via Useful Skew CTS',
    statusAccent: 'emerald',
  },
  {
    domain: 'Post-Route',
    metric: 'max_tran DRV Nets',
    beforeValue: '471 nets (-0.242 ns)',
    afterValue: '2 nets (-0.017 ns)',
    deltaNote: '0 max_cap · 0 max_length violations',
    statusAccent: 'cyan',
  },
  {
    domain: 'Post-Route',
    metric: 'Routing Overflow & Max Hotspot',
    beforeValue: '2,972 tracks (Pre-CTS) / 1.04',
    afterValue: '0.02% H / 0.15% V (0.52 max)',
    deltaNote: '452 tracks · Localized in ex_stage_i & lsu_i',
    statusAccent: 'cyan',
  },
  {
    domain: 'Post-Route',
    metric: 'Physical DRC, Glitches & Utilization',
    beforeValue: 'Pre-Opt (57.50% Active)',
    afterValue: '0 DRC · 0 Glitch · 57.58%',
    deltaNote: 'Verification Complete : 0 Viols. (100% Fillers)',
    statusAccent: 'emerald',
  },
];

export const cva6ConvergenceProgression = [
  {
    stage: '01A. Initial Synthesis',
    tool: 'Genus',
    setupWns: '-0.875 ns (reg2out)',
    setupTns: '-829.77 ns',
    setupPaths: '5,680',
    holdStatus: 'Pre-CTS Ideal',
    overflow: 'N/A',
    density: '610,834.029 Cell Area',
  },
  {
    stage: '01B. Multicycle SDC Synth',
    tool: 'Genus',
    setupWns: '-0.111 ns (in2reg)',
    setupTns: '-21.82 ns',
    setupPaths: '1,737',
    holdStatus: 'Pre-CTS Ideal',
    overflow: 'N/A',
    density: '611,029.077 Cell Area',
  },
  {
    stage: '02–03. Updated 24-Macro FP (phy_syn AAE)',
    tool: 'Genus / Innovus',
    setupWns: '-0.430 / -0.453 ns',
    setupTns: '-462.768 / -762.126 ns',
    setupPaths: '3,835 / 4,967',
    holdStatus: 'Pre-CTS',
    overflow: '0-DRC PDN · Floorplan Tuned',
    density: '24 SRAM Macros · 52.54% FP',
  },
  {
    stage: '04. Placement Optimization',
    tool: 'Innovus',
    setupWns: '-0.297 ns',
    setupTns: '-364.186 ns',
    setupPaths: '3,518',
    holdStatus: 'Pre-CTS',
    overflow: '162 (0.02% H / 0.04% V)',
    density: '55.131% (52.54% FP)',
  },
  {
    stage: '05A. CTS Stage',
    tool: 'Innovus',
    setupWns: '-0.234 ns',
    setupTns: '-264.040 ns',
    setupPaths: '3,098',
    holdStatus: 'Clock Tree Built',
    overflow: '349 (0.02% H / 0.10% V)',
    density: '55.110%',
  },
  {
    stage: '05B. Post-CTS Optimization',
    tool: 'Innovus',
    setupWns: '-0.215 ns',
    setupTns: '-184.616 ns',
    setupPaths: '2,004',
    holdStatus: '-0.036 ns WNS / -0.296 ns TNS (23 paths)',
    overflow: '732 (0.02% H / 0.24% V)',
    density: '57.504%',
  },
  {
    stage: '06. Post-Route (Pre-Opt)',
    tool: 'Innovus',
    setupWns: '-0.276 ns',
    setupTns: '-413.443 ns',
    setupPaths: '7,328',
    holdStatus: '-0.083 ns WNS / -9.175 ns TNS (745 paths)',
    overflow: '452 (0.02% H / 0.15% V)',
    density: '57.504% (100% Fillers)',
  },
  {
    stage: '07. Final Post-Route Signoff',
    tool: 'Innovus',
    setupWns: '-0.022 ns (reg2reg) / -0.063 ns (all)',
    setupTns: '-0.208 ns (reg2reg) / -9.049 ns (all)',
    setupPaths: '41 reg2reg / 297 all',
    holdStatus: '-0.006 ns WNS / -0.027 ns TNS (21 paths)',
    overflow: '452 (0.02% H / 0.15% V)',
    density: '57.58% Util. · 0 DRC · 0 Glitch',
  },
];

export const cva6Stages: CVA6StageData[] = [
  {
    id: 'stage-01',
    stageNumber: 1,
    shortTitle: 'Synthesis & SDC',
    title: 'Stage 01 – Synthesis and SDC Constraints',
    pdfPages: 'RTL Synthesis & SDC',
    edaTool: 'Cadence Genus',
    summary:
      'Performed initial logic synthesis of the CVA6 RTL netlist targeting a 1.5 ns clock period (clk_i) with OCV timing derates and structured path groups. Applied multicycle path constraints to handle long boundary and multi-level paths according to intended timing requirements.',
    whatPerformed: [
      'Elaborated CVA6 SystemVerilog RTL in Cadence Genus with clock gating enabled (lp_insert_clock_gating true), running syn_generic, syn_map, and syn_opt under a 1.500 ns clock period.',
      'Defined SDC constraints (cva6_constraints.sdc) for clk_i (1.5 ns period), input/output delays (0.9 ns; 0.6 ns on rst_ni), driving cell (BUFFD4BWP40P140HVT), output load (0.00768), setup/hold clock uncertainty (0.3 ns / 0.025 ns), OCV derating (late 1.05, early 0.90), CPPR both, max_transition 0.3 ns, and max_fanout 32.',
      'Configured explicit path groups (in2reg, reg2reg -weight 10, reg2out, in2out, mem2reg, reg2mem) and SRAM timing disables between RET1N and CEN pins.',
      'Applied multicycle constraints (-setup 2, -hold 1) on specified boundary input-to-register and register-to-output paths as well as paths exceeding 15 cell arcs identified via Tcl traversal.',
    ],
    challengesObserved: [
      'Initial synthesis reported a total TNS of -829.768 ns across 5,680 violating paths (198,955 leaf instances), driven heavily by reg2out (-0.875 ns slack / -410.687 ns TNS / 1,185 paths), in2reg (-0.294 ns / -347.466 ns / 2,180 paths), and reg2reg (-0.142 ns / -89.311 ns / 2,045 paths).',
      'After applying the documented multicycle constraints, reported TNS dropped by 97.4% to -21.822 ns across 1,737 violating paths (198,069 leaf instances), with cg_enable_group_clk_i reaching 0 violations and reg2reg tightening to -0.020 ns slack / -5.421 ns TNS.',
      'Scope Note: Multicycle constraints handle specified boundary/multi-level paths per design timing intent prior to back-end physical routing.',
    ],
    transitionToNext:
      'With the synthesized gate-level netlist and updated SDC constraints exported from Cadence Genus, the design moved into Cadence Innovus for initial 24-macro floorplanning.',
    keyMetrics: [
      { label: 'Clock Period', value: '1.500 ns', sublabel: 'clk_i constraint (667 MHz)', accent: 'cyan' },
      { label: 'Initial Total TNS', value: '-829.768 ns', sublabel: '5,680 violating paths', accent: 'amber' },
      { label: 'Post-Multicycle TNS', value: '-21.822 ns', sublabel: '1,737 violating paths', accent: 'emerald' },
      { label: 'Synthesized Area', value: '611,029.077', sublabel: '198,069 leaf instances', accent: 'slate' },
    ],
    comparison: {
      title: 'Before vs. After Multicycle Path Constraints',
      summary:
        'Side-by-side Genus timing reports prior to and after applying the documented multicycle constraints.',
      beforeLabel: 'Initial Synthesis Report',
      beforeMetric: 'Total TNS: -829.768 ns · 5,680 Violating Paths',
      beforeImage: '/assets/cva6/stages/p01_img1.png',
      beforeCaption: 'Initial synthesis QoR (198,955 leaf instances, 610,834.029 cell area).',
      afterLabel: 'Post-Multicycle Synthesis Report',
      afterMetric: 'Total TNS: -21.822 ns · 1,737 Violating Paths',
      afterImage: '/assets/cva6/stages/p02_img2.png',
      afterCaption: 'Post-multicycle QoR (198,069 leaf instances, 611,029.077 cell area).',
    },
    timingReports: [
      {
        id: 'synth-initial',
        title: 'Initial Synthesis Timing Summary',
        subtitle: 'clk_i = 1.500 ns · 198,955 leaf instances · Area 610,834.029',
        toolCommand: 'genus> report_timing / report_qor',
        headers: ['Cost Group', 'Critical Path Slack (ns)', 'TNS (ns)', 'Violating Paths'],
        rows: [
          { group: 'cg_enable_group_clk_i', wns: '-0.088', tns: '-4.810', violatingPaths: '102' },
          { group: 'clk_i', wns: '0.159', tns: '0.0', violatingPaths: '0' },
          { group: 'in2out', wns: '0.004', tns: '0.0', violatingPaths: '0' },
          { group: 'in2reg', wns: '-0.294', tns: '-347.466', violatingPaths: '2,180' },
          { group: 'mem2reg', wns: '0.120', tns: '0.0', violatingPaths: '0' },
          { group: 'reg2mem', wns: '-0.026', tns: '-3.500', violatingPaths: '168' },
          { group: 'reg2out', wns: '-0.875', tns: '-410.687', violatingPaths: '1,185' },
          { group: 'reg2reg', wns: '-0.142', tns: '-89.311', violatingPaths: '2,045' },
          { group: 'Total', wns: '-', tns: '-829.768', violatingPaths: '5,680', highlight: true },
        ],
        footerNotes: [
          'Max Fanout: 4338 (rvfi_probes_o[instr][ex_commit_cause][62])',
          'Sequential: 23,675 · Combinational: 175,280 · Hierarchical: 453',
        ],
      },
      {
        id: 'synth-multicycle',
        title: 'Post-Multicycle Synthesis Timing Summary',
        subtitle: 'clk_i = 1.500 ns · 198,069 leaf instances · Area 611,029.077',
        toolCommand: 'genus> set_multicycle_path -setup 2 / -hold 1; report_qor',
        headers: ['Cost Group', 'Critical Path Slack (ns)', 'TNS (ns)', 'Violating Paths'],
        rows: [
          { group: 'cg_enable_group_clk_i', wns: '0.000', tns: '0.0', violatingPaths: '0' },
          { group: 'clk_i', wns: '0.185', tns: '0.0', violatingPaths: '0' },
          { group: 'in2out', wns: '0.000', tns: '0.0', violatingPaths: '0' },
          { group: 'in2reg', wns: '-0.111', tns: '-13.283', violatingPaths: '728' },
          { group: 'mem2reg', wns: '0.124', tns: '0.0', violatingPaths: '0' },
          { group: 'reg2mem', wns: '-0.006', tns: '-0.556', violatingPaths: '152' },
          { group: 'reg2out', wns: '-0.061', tns: '-3.316', violatingPaths: '298' },
          { group: 'reg2reg', wns: '-0.020', tns: '-5.421', violatingPaths: '559' },
          { group: 'Total', wns: '-', tns: '-21.822', violatingPaths: '1,737', highlight: true },
        ],
        footerNotes: [
          'Multicycle constraints handle specified boundary/multi-cycle paths; physical layout parasitics are modeled in downstream Innovus PnR stages.',
        ],
      },
    ],
    artifacts: [
      {
        title: 'Initial Synthesis Timing & Instance Report',
        caption: 'Initial synthesis showing Total TNS -829.768 ns and 5,680 violating paths.',
        path: '/assets/cva6/stages/p01_img1.png',
        tag: 'Stage 01 · Synthesis & SDC',
      },
      {
        title: 'Genus Synthesis & Multicycle Tcl Script',
        caption: 'Sanitized Genus script configuring clock gating, syn_generic/map/opt, and >15-level arc traversal.',
        path: 'tcl://cva6-synth-tcl-script',
        tag: 'Stage 01 · Synthesis & SDC',
        codeSnippet: CVA6_SYNTH_TCL_SNIPPET,
      },
      {
        title: 'CVA6 SDC Clock, OCV & Multicycle Constraints',
        caption: 'Dark-mode cva6_constraints.sdc specifying 1.5 ns clock, OCV derates, SRAM RET1N↔CEN disables, and setup 2 / hold 1 multicycles.',
        path: 'sdc://cva6-synth-sdc-constraints',
        tag: 'Stage 01 · Synthesis & SDC',
        codeSnippet: CVA6_SDC_SNIPPET,
      },
      {
        title: 'Post-Multicycle Synthesis Timing Report',
        caption: 'Multicycle constrained synthesis showing TNS -21.822 ns and 1,737 violating paths.',
        path: '/assets/cva6/stages/p02_img2.png',
        tag: 'Stage 01 · Synthesis & SDC',
      },
    ],
  },
  {
    id: 'stage-02',
    stageNumber: 2,
    shortTitle: '24-Macro Floorplan',
    title: 'Stage 02 – 24-Macro Floorplan & Power Grid (PDN)',
    pdfPages: 'Floorplan & PDN',
    edaTool: 'Cadence Innovus',
    summary:
      'Transitioned the SDC and synthesized netlist into Place-and-Route (PnR). Evaluated the initial 24-macro floorplan with fixed macros and pins, then rearranged the 24 SRAM macros around the core periphery to relieve congestion hotspots with a 0-DRC VDD/VSS power grid.',
    whatPerformed: [
      'Imported the gate-level netlist and SDC into Cadence Innovus to build the initial 24-macro floorplan with fixed macro and top-edge I/O pin locations.',
      'Identified high congestion hotspots and routing overflow on the initial opposing-wing floorplan, then rearranged the 24 SRAM macros along the lower and outer periphery.',
      'Constructed the VDD/VSS power distribution rings and stripes on the updated 24-macro floorplan and verified 0 Power DRC violations.',
    ],
    challengesObserved: [
      'The initial 24-macro floorplan layout fixed all macro and pin positions with opposing dual side wings, creating narrow interior routing channels with high congestion hotspots and routing overflow.',
      'Rearranging the 24 SRAM macros around the lower and outer perimeter opened a contiguous upper/central standard-cell region while keeping VDD/VSS power stripes clean at 0 Power DRC violations.',
      'To further prevent placement congestion spikes during logic mapping, Physical-Aware Synthesis (phy_syn) was adopted in Stage 03 reading the updated 24-macro Floorplan DEF.',
    ],
    transitionToNext:
      'With the 24 SRAM macros rearranged and power grid verified at 0 Power DRC, the updated Floorplan DEF was fed into Genus Physical-Aware Synthesis (phy_syn) in Stage 03.',
    keyMetrics: [
      { label: 'Macro Architecture', value: '24 SRAM Macros', sublabel: 'Rearranged periphery layout', accent: 'cyan' },
      { label: 'Power Planning DRC', value: '0 Power DRC', sublabel: 'VDD/VSS rings & stripes verified', accent: 'emerald' },
      { label: 'Initial FP Issue', value: 'Hotspots & Overflow', sublabel: 'Observed in initial 24-macro FP', accent: 'amber' },
      { label: 'Corrective Action', value: 'Revised FP + phy_syn', sublabel: 'Applied in Stages 02–03', accent: 'slate' },
    ],
    artifacts: [
      {
        title: 'Initial 24-Macro Floorplan',
        caption: 'Initial floorplan with 24 fixed macros and top-edge I/O pins that exhibited high congestion hotspots and routing overflow.',
        path: '/assets/cva6/stages/p03_img1.jpg',
        tag: 'Stage 02 · Floorplan & PDN',
      },
      {
        title: 'Updated 24-Macro Floorplan & Clean Power Grid (0 DRC)',
        caption: 'Rearranged 24 SRAM macros to relieve congestion hotspots, with clean VDD/VSS power stripes verified at 0 Power DRC violations.',
        path: '/assets/cva6/stages/p04_img1.jpg',
        tag: 'Stage 02 · Floorplan & PDN',
      },
      {
        title: 'Stage 02: Clean Power Grid Placement (0 Power DRC)',
        caption: 'Complete VDD/VSS power grid rings and stripes placed across the updated 24-SRAM macro floorplan, verified clean with 0 DRC violations prior to synthesis/placement.',
        path: '/assets/cva6/stages/p05_img1.jpg',
        tag: 'Stage 02 · Floorplan & PDN',
      },
    ],
  },
  {
    id: 'stage-03',
    stageNumber: 3,
    shortTitle: 'Physical-Aware Synth',
    title: 'Stage 03 – Physical-Aware Synthesis (phy_syn) & Baseline Benchmark',
    pdfPages: 'Physical-Aware Synthesis',
    edaTool: 'Cadence Genus Physical & Innovus',
    summary:
      'Executed Floorplan-aware Physical-Aware Synthesis (syn_map -physical / syn_opt -spatial) on the updated 24-macro Floorplan DEF, presenting physical instance/area utilization and AAE multi-corner timing results side-by-side alongside the Without-phy_syn baseline placement comparisons.',
    whatPerformed: [
      'Ingested the updated 24-macro Floorplan DEF (read_def) with fixed ports and preserved SRAM/cache hierarchy bounds while enabling ungrouping on *lsu* and *mmu* compute hierarchies.',
      'Executed syn_generic -physical, syn_map -physical, and syn_opt -spatial with extreme spatial effort and weighted path groups (reg2reg 10, reg2out 8, in2reg 5).',
      'Evaluated phy_syn physical instance/utilization telemetry (200,200 leaf instances, 52.54% utilization) alongside AAE multi-corner timing (ss125c_rcw & ssm40c_cw) and benchmarked against the Without-phy_syn baseline placement.',
    ],
    challengesObserved: [
      'Baseline placement captures without phy_syn on the modified 24-macro Floorplan show vertical cyan/green pin-congestion streaks right above the bottom SRAM bank, dense Gcell congestion pockets across the core, and heavy red standard-cell density clustering.',
      'Evaluating AAE multi-corner timing on the updated 24-macro database measured -0.430 ns slack / -462.768 ns TNS (3,835 paths) in func_setup_ss125c_rcw and -0.453 ns slack / -762.126 ns TNS (4,967 paths) in func_setup_ssm40c_cw.',
      'Comparing the Without-phy_syn congestion map against the post-phy_syn Stage 04 placement congestion map confirms elimination of pre-placement congestion spikes.',
    ],
    transitionToNext:
      'After verifying Physical-Aware Synthesis metrics and contrasting the Without-phy_syn baseline against spatial synthesis, Stage 04 presents the standard-cell placement view on the updated 24-macro floorplan.',
    keyMetrics: [
      { label: 'Physical Flow', value: 'syn_opt -spatial', sublabel: 'opt_spatial_effort extreme', accent: 'cyan' },
      { label: 'Leaf Insts / Util.', value: '200,200 · 52.54%', sublabel: '675,165.841 Cell+Phys Area', accent: 'emerald' },
      { label: 'ss125c_rcw AAE', value: '-0.430 ns', sublabel: '-462.768 ns TNS (3,835 paths)', accent: 'amber' },
      { label: 'ssm40c_cw AAE', value: '-0.453 ns', sublabel: '-762.126 ns TNS (4,967 paths)', accent: 'amber' },
    ],
    comparison: {
      title: 'Without phy_syn vs. Post-phy_syn Congestion on Updated 24-Macro Floorplan',
      summary:
        'Direct visual comparison on the identical 24-macro Floorplan: severe congestion pockets Without phy_syn versus the Post-phy_syn placement congestion map.',
      beforeLabel: 'Baseline Placement (Without phy_syn)',
      beforeMetric: 'Severe Core Hotspots & Pin-Access Streaks',
      beforeImage: '/assets/cva6/stages/p11_img2.jpg',
      beforeCaption: 'Updated 24-macro Floorplan congestion map prior to spatial Physical-Aware Synthesis.',
      afterLabel: 'After Physical-Aware Synthesis (Post-phy_syn)',
      afterMetric: 'Overflow: 162 (0.02% H / 0.04% V) · Max Hotspot: 0.17',
      afterImage: '/assets/cva6/stages/p09_img1.jpg',
      afterCaption: 'Post-Physical-Aware Synthesis placement congestion map showing density uniformity.',
    },
    timingReports: [
      {
        id: 'fp-aae-timing',
        title: 'Physical Synthesis AAE Multi-Corner Timing Report',
        subtitle: 'AAE enabled for delay calculation [TIM-45] · clk_i = 1.500 ns',
        toolCommand: 'innovus> time_design -prePlace',
        headers: ['Analysis View', 'Critical Path Slack (ns)', 'TNS (ns)', 'Violating Paths'],
        rows: [
          { group: 'func_setup_ss125c_rcw (clk_i)', wns: '-0.430', tns: '-462.768', violatingPaths: '3,835', highlight: true },
          { group: 'func_setup_ssm40c_cw (clk_i)', wns: '-0.453', tns: '-762.126', violatingPaths: '4,967', highlight: true },
        ],
        footerNotes: ['Multi-corner setup views evaluated across updated 24-macro floorplan alongside physical instance/area telemetry.'],
      },
    ],
    artifacts: [
      {
        title: 'Stage 02–03: Genus Physical Synthesis (phy_syn) Tcl Flow',
        caption: 'Sanitized physical synthesis flow (read_def, set_path_group_options, syn_generic -physical, syn_map -physical, syn_opt -spatial).',
        path: 'tcl://cva6-physyn-flow-script',
        tag: 'Stage 02–03 · Physical Synthesis',
        codeSnippet: CVA6_PHYSYN_TCL_SNIPPET,
      },
      {
        title: 'Stage 02–03: Physical-Aware Synthesis (phy_syn) GUI View',
        caption: 'gui_show layout view captured directly after running physical-aware synthesis (phy_syn) on the updated 24-macro floorplan.',
        path: '/assets/cva6/stages/p06_img1.jpg',
        tag: 'Stage 02–03 · Physical-Aware Synthesis',
      },
      {
        title: 'Physical Synthesis Instance Count, Area & Utilization Report',
        caption: '200,200 leaf instances, 23,678 seq, 176,522 comb, 52.54% utilization, 675,165.841 area.',
        path: '/assets/cva6/stages/p07_img1.jpg',
        tag: 'Stage 03 · Physical-Aware Synthesis',
      },
      {
        title: 'Physical Synthesis AAE Multi-Corner Timing Report',
        caption: 'ss125c_rcw (-0.430 ns / -462.768 ns TNS) and ssm40c_cw (-0.453 ns / -762.126 ns TNS) setup views.',
        path: '/assets/cva6/stages/p06_img2.png',
        tag: 'Stage 03 · Physical-Aware Synthesis',
      },
      {
        title: 'Baseline Placement Pin Congestion Streaks (Without phy_syn)',
        caption: 'Layout without phy_syn showing dense vertical pin congestion above the bottom SRAM bank.',
        path: '/assets/cva6/stages/p11_img1.jpg',
        tag: 'Stage 03 · Pre-phy_syn Baseline',
      },
      {
        title: 'Baseline Placement Congestion Heatmap (Without phy_syn)',
        caption: 'Gcell congestion heatmap without phy_syn on the identical updated 24-macro Floorplan.',
        path: '/assets/cva6/stages/p11_img2.jpg',
        tag: 'Stage 03 · Pre-phy_syn Baseline',
      },
      {
        title: 'Baseline Placement Core Density Overlay (Without phy_syn)',
        caption: 'Red cell density clustering without phy_syn (baseline benchmark).',
        path: '/assets/cva6/stages/p12_img1.jpg',
        tag: 'Stage 03 · Pre-phy_syn Baseline',
      },
    ],
  },
  {
    id: 'stage-04',
    stageNumber: 4,
    shortTitle: 'Placement & Opt',
    title: 'Stage 04 – Standard-Cell Placement & Optimization',
    pdfPages: 'Placement & Opt',
    edaTool: 'Cadence Innovus',
    summary:
      'Executed standard-cell placement on the updated 24-macro floorplan across 200,200 leaf instances at 52.54% Floorplan utilization (55.131% core density), with full overflow, local hotspot, and post-placement setup timing analysis.',
    whatPerformed: [
      'Placed 200,200 leaf instances (23,678 sequential, 176,522 combinational, 30,578 physical, 514 hierarchical) across the upper/central logic region of the updated 24-SRAM macro floorplan.',
      'Evaluated global routing congestion and overflow distribution, plus local hotspot bounding boxes across the placed core.',
      'Ran setup STA (timeDesign) across func_setup_ss125c_rcw and func_setup_ssm40c_cw at 55.131% core density.',
    ],
    challengesObserved: [
      'Placement physical data reported 5,235,997.22 um total net length (24.07 um average) and initial routing congestion metrics of H: 0.18% and V: 0.71%, while post-placement report_congestion measured 162 overflow tracks (48 [0.02% H] + 114 [0.04% V]) at 20.9% H and 31.0% V usage.',
      'Congestion analysis pinpointed 3 top local hotspot bounding boxes (normalized max 0.17, total 0.52), specifically identifying ex_stage_i/lsu_i [303.24, 864.00, 332.04, 892.80], guiding early awareness before clock buffering.',
      'Post-placement setup timing stood at -0.297 ns WNS and -364.186 ns TNS across 3,518 violating paths (with 56 max_tran and 1,136 max_fanout real DRVs).',
    ],
    transitionToNext:
      'With standard cells placed on the updated 24-macro floorplan and congestion hotspots bounded, the design advanced to Clock Tree Synthesis (CTS) in Stage 05.',
    keyMetrics: [
      { label: 'Leaf Instances', value: '200,200', sublabel: '23,678 seq · 176,522 comb', accent: 'cyan' },
      { label: 'FP Utilization / Area', value: '52.54%', sublabel: '675,165.841 Cell+Phys Area', accent: 'slate' },
      { label: 'Routing Congestion', value: '0.18% H / 0.71% V', sublabel: 'Overflow: 162 (0.02%H / 0.04%V)', accent: 'emerald' },
      { label: 'Setup WNS / TNS', value: '-0.297 ns', sublabel: '-364.186 ns TNS · 3,518 paths', accent: 'amber' },
    ],
    timingReports: [
      {
        id: 'place-setup',
        title: 'Placement Setup Timing Summary (time_design #1)',
        subtitle: 'Density: 55.131% · Routing Overflow: 0.02% H and 0.04% V',
        toolCommand: 'innovus> time_design',
        headers: ['Path Group', 'WNS (ns)', 'TNS (ns)', 'Violating Paths', 'All Paths'],
        rows: [
          { group: 'all', wns: '-0.297', tns: '-364.186', violatingPaths: '3,518', allPaths: '53,455', highlight: true },
          { group: 'reg2reg', wns: '-0.293', tns: '-225.393', violatingPaths: '2,504', allPaths: '24,369' },
          { group: 'in2reg', wns: '-0.272', tns: '-15.024', violatingPaths: '71', allPaths: '8,864' },
          { group: 'reg2out', wns: '0.051', tns: '0.000', violatingPaths: '0', allPaths: '3,231' },
          { group: 'in2out', wns: '-0.297', tns: '-67.969', violatingPaths: '297', allPaths: '647' },
          { group: 'default', wns: '-0.297', tns: '-44.259', violatingPaths: '562', allPaths: '23,205' },
          { group: 'mem2reg', wns: '-0.174', tns: '-29.927', violatingPaths: '415', allPaths: '811' },
          { group: 'reg2mem', wns: '-0.186', tns: '-14.911', violatingPaths: '163', allPaths: '2,316' },
        ],
        footerNotes: [
          'Cell breakdown: 200,200 leaf · 30,578 physical · 23,678 sequential · 176,522 combinational · 514 hierarchical.',
          'DRVs: max_cap 0 real (105 total), max_tran 56 (-0.064), max_fanout 1,136 (-43), max_length 0.',
        ],
      },
    ],
    hotspotSummary: {
      maxNormalized: '0.17',
      totalNormalized: '0.52',
      overflowSummary: '162 = 48 (0.02% H) + 114 (0.04% V) | Usage: 20.9% H / 31.0% V',
      densitySummary: '55.131% core density · 52.54% Floorplan utilization',
      bboxes: [
        { rank: 1, bbox: '404.04  720.00  432.84  748.80', score: '0.17', module: 'NA' },
        { rank: 2, bbox: '303.24  864.00  332.04  892.80', score: '0.17', module: 'ex_stage_i/lsu_i' },
        { rank: 3, bbox: '15.24  921.60  44.04  943.20', score: '0.17', module: 'NA' },
      ],
    },
    artifacts: [
      {
        title: 'Stage 03–04: Standard-Cell Placement on Updated 24-Macro Floorplan',
        caption: 'Standard-cell placement across the contiguous logic core on the updated 24-SRAM macro floorplan.',
        path: '/assets/cva6/stages/p10_img1.jpg',
        tag: 'Stage 03–04 · Placement',
      },
      {
        title: 'Placement Overflow & Remain Histogram',
        caption: 'Usage 20.9% H / 31.0% V; Overflow 162 = 48 (0.02% H) + 114 (0.04% V).',
        path: '/assets/cva6/stages/p07_img2.png',
        tag: 'Stage 04 · Placement',
      },
      {
        title: 'Placement Local HotSpot Table',
        caption: 'Normalized max hotspot 0.17, total 0.52 across top 3 bounding boxes.',
        path: '/assets/cva6/stages/p08_img1.png',
        tag: 'Stage 04 · Placement',
      },
      {
        title: 'Placement Setup Timing Report (time_design #1)',
        caption: 'Setup WNS -0.297 ns, TNS -364.186 ns, 3,518 paths, 55.131% density.',
        path: '/assets/cva6/stages/p08_img2.png',
        tag: 'Stage 04 · Placement',
      },
      {
        title: 'Post-phy_syn Placement Congestion & Pin Density Map',
        caption: 'Visual pin and Gcell routing congestion map after phy_syn placement.',
        path: '/assets/cva6/stages/p09_img1.jpg',
        tag: 'Stage 04 · Placement',
      },
    ],
  },
  {
    id: 'stage-05',
    stageNumber: 5,
    shortTitle: 'CTS & Post-CTS',
    title: 'Stage 05 – Clock Tree Synthesis (CTS) & Post-CTS Optimization',
    pdfPages: 'CTS & Post-CTS',
    edaTool: 'Cadence Innovus CCOpt',
    summary:
      'Constructed the physical clock tree distribution across ~23,675 sequential elements and executed Post-CTS optimization, capturing congestion maps, density, hotspot, overflow, setup, and initial propagated-clock hold reports.',
    whatPerformed: [
      'Synthesized the clock tree (CTS) following placement and analyzed CTS congestion maps, hotspot bounding boxes (max 0.35 / total 1.91), overflow (349 tracks), and setup timing (-0.234 ns WNS / -264.040 ns TNS).',
      'Ran Post-CTS optimization, recording updated placement density (57.504%), post-CTS congestion & hotspots, post-CTS setup timing, and the first propagated-clock hold timing check.',
    ],
    challengesObserved: [
      'Clock tree insertion and Post-CTS optimization increased active core density from 55.110% (CTS) to 57.504% (Post-CTS), raising routing overflow from 349 tracks (62 H [0.02%] + 286 V [0.10%]) to 732 tracks (60 H [0.02%] + 672 V [0.24%]).',
      'Normalized hotspot metrics moved from 0.35 max / 1.91 total at CTS to 0.52 max / 5.03 total after Post-CTS optimization, concentrated in ex_stage_i, ex_stage_i/lsu_i, and i_wt_dcache/gen_data_banks[1].',
      'Setup timing improved from -0.234 ns WNS / -264.040 ns TNS (3,098 violating paths) at CTS to -0.215 ns WNS / -184.616 ns TNS (2,004 violating paths) post-CTS, while Post-CTS hold timing showed -0.036 ns WNS / -0.296 ns TNS across 23 violating paths.',
    ],
    transitionToNext:
      'With propagated clock paths built and Post-CTS setup/hold evaluated, the design proceeded into full global and detail routing in Stage 06.',
    keyMetrics: [
      { label: 'CTS Setup WNS / TNS', value: '-0.234 ns', sublabel: '-264.040 ns TNS · 3,098 paths', accent: 'slate' },
      { label: 'Post-CTS Setup', value: '-0.215 ns', sublabel: '-184.616 ns TNS · 2,004 paths', accent: 'cyan' },
      { label: 'Post-CTS Hold', value: '-0.036 ns', sublabel: '-0.296 ns TNS · 23 paths', accent: 'emerald' },
      { label: 'Post-CTS Overflow', value: '732 tracks', sublabel: '0.02% H / 0.24% V · 57.504% util', accent: 'amber' },
    ],
    comparison: {
      title: 'CTS vs. Post-CTS Congestion Heatmap',
      summary:
        'Comparison of Gcell congestion before and after Post-CTS optimization as density increased from 55.110% to 57.504%.',
      beforeLabel: 'CTS Congestion Map',
      beforeMetric: 'Overflow: 349 · Hotspot Max: 0.35 / Total: 1.91',
      beforeImage: '/assets/cva6/stages/p13_img1.jpg',
      beforeCaption: 'CTS stage congestion map at 55.110% density (22.4% H / 33.3% V usage).',
      afterLabel: 'Post-CTS Congestion Map',
      afterMetric: 'Overflow: 732 · Hotspot Max: 0.52 / Total: 5.03',
      afterImage: '/assets/cva6/stages/p15_img1.jpg',
      afterCaption: 'Post-CTS congestion map at 57.504% density (22.9% H / 34.9% V usage).',
    },
    timingReports: [
      {
        id: 'cts-setup',
        title: 'CTS Setup, Post-CTS Setup & Post-CTS Hold Timing Reports',
        subtitle: '53,455 total paths evaluated across func_setup_ss125c_rcw & func_setup_ssm40c_cw',
        toolCommand: 'innovus> time_design (CTS & Post-CTS Setup / Hold)',
        headers: ['Check Stage', 'all WNS (ns)', 'all TNS (ns)', 'Violating Paths', 'reg2reg WNS / TNS'],
        rows: [
          { group: 'CTS Setup', wns: '-0.234', tns: '-264.040', violatingPaths: '3,098', allPaths: '-0.234 / -196.802' },
          { group: 'Post-CTS Setup', wns: '-0.215', tns: '-184.616', violatingPaths: '2,004', allPaths: '-0.177 / -131.695', highlight: true },
          { group: 'Post-CTS Hold', wns: '-0.036', tns: '-0.296', violatingPaths: '23', allPaths: '-0.001 / -0.001', highlight: true },
        ],
        footerNotes: [
          'CTS DRVs: max_cap 0 real, max_tran 161 (-0.124), max_fanout 1,186 (-43). Post-CTS DRVs: max_cap 0 real, max_tran 99 (-0.228), max_fanout 1,211 (-43).',
          'Post-CTS Hold violations: 2 reg2reg paths (-0.001 ns WNS) and 21 reg2mem paths (-0.036 ns WNS).',
        ],
      },
    ],
    hotspotSummary: {
      maxNormalized: '0.52 (Post-CTS, from 0.35 at CTS)',
      totalNormalized: '5.03 (Post-CTS, from 1.91 at CTS)',
      overflowSummary: 'CTS: 349 = 62 (0.02% H) + 286 (0.10% V) | Post-CTS: 732 = 60 (0.02% H) + 672 (0.24% V)',
      densitySummary: '55.110% (CTS) -> 57.504% (Post-CTS)',
      bboxes: [
        { rank: 1, bbox: '591.24  619.20  620.04  648.00', score: '0.87', module: 'ex_stage_i' },
        { rank: 2, bbox: '274.44  792.00  303.24  820.80', score: '0.52', module: 'ex_stage_i/lsu_i' },
        { rank: 3, bbox: '576.84  446.40  605.64  475.20', score: '0.35', module: 'i_wt_dcache/.../gen_data_banks[1]' },
        { rank: 4, bbox: '260.04  633.60  288.84  662.40', score: '0.35', module: 'NA' },
        { rank: 5, bbox: '317.64  662.40  346.44  691.20', score: '0.35', module: 'NA' },
      ],
    },
    artifacts: [
      {
        title: 'CTS Congestion Heatmap',
        caption: 'Initial CTS stage congestion map at 55.110% density.',
        path: '/assets/cva6/stages/p13_img1.jpg',
        tag: 'Stage 05 · CTS',
      },
      {
        title: 'CTS HotSpot Analysis Table',
        caption: 'Max normalized hotspot 0.35, total 1.91 (top 5 bounding boxes).',
        path: '/assets/cva6/stages/p13_img2.png',
        tag: 'Stage 05 · CTS',
      },
      {
        title: 'CTS Overflow & Track Histogram',
        caption: 'Usage 22.4% H / 33.3% V; Overflow 349 = 62 (0.02% H) + 286 (0.10% V).',
        path: '/assets/cva6/stages/p14_img1.png',
        tag: 'Stage 05 · CTS',
      },
      {
        title: 'CTS Setup Timing Report',
        caption: 'CTS Setup WNS -0.234 ns, TNS -264.040 ns, 3,098 violating paths.',
        path: '/assets/cva6/stages/p14_img2.png',
        tag: 'Stage 05 · CTS',
      },
      {
        title: 'Post-CTS Congestion Heatmap',
        caption: 'Congestion distribution after Post-CTS optimization.',
        path: '/assets/cva6/stages/p15_img1.jpg',
        tag: 'Stage 05 · CTS',
      },
      {
        title: 'Post-CTS Density & Cell Placement Layout',
        caption: 'Core layout after Post-CTS buffering and optimization.',
        path: '/assets/cva6/stages/p16_img1.jpg',
        tag: 'Stage 05 · CTS',
      },
      {
        title: 'Post-CTS Local HotSpot Table',
        caption: 'Max normalized hotspot 0.52, total 5.03 (ex_stage_i & lsu_i).',
        path: '/assets/cva6/stages/p16_img2.png',
        tag: 'Stage 05 · CTS',
      },
      {
        title: 'Post-CTS Overflow Report',
        caption: 'Usage 22.9% H / 34.9% V; Overflow 732 = 60 (0.02% H) + 672 (0.24% V).',
        path: '/assets/cva6/stages/p17_img1.png',
        tag: 'Stage 05 · CTS',
      },
      {
        title: 'Post-CTS Setup Timing Report',
        caption: 'Post-CTS Setup WNS -0.215 ns, TNS -184.616 ns, 2,004 paths, Density 57.504%.',
        path: '/assets/cva6/stages/p17_img2.png',
        tag: 'Stage 05 · CTS',
      },
      {
        title: 'Post-CTS Hold Timing Report',
        caption: 'Post-CTS Hold WNS -0.036 ns, TNS -0.296 ns, 23 violating paths.',
        path: '/assets/cva6/stages/p17_img3.png',
        tag: 'Stage 05 · CTS',
      },
    ],
  },
  {
    id: 'stage-06',
    stageNumber: 6,
    shortTitle: 'Routing & Post-Route',
    title: 'Stage 06 – Routing & Post-Route Analysis',
    pdfPages: 'Detail Routing',
    edaTool: 'Cadence Innovus',
    summary:
      'Completed detail signal routing, filler insertion (100.000% with fillers), and post-route optimization (optDesign -postRoute) across the 24-macro CVA6 layout, converging routing overflow to 452 tracks (0.02% H / 0.15% V) while slashing Setup TNS by 97.8% (-413.443 ns → -9.049 ns) and Hold TNS by 99.7% (-9.175 ns → -0.027 ns), closing internal reg2reg setup to -22 ps with 0 DRC and 0 Glitch violations.',
    whatPerformed: [
      'Executed detail routing across the full 24-macro CVA6 layout and inserted filler cells to reach 100.000% filler utilization (57.586% final active density).',
      'Evaluated Post-Route routing congestion, hotspot bounding boxes, and final overflow distribution (452 total tracks).',
      'Ran post-route STA extraction and optDesign -postRoute timing/DRV closure across dual-corner MMMC views (ss125c_rcw & ssm40c_cw).',
    ],
    challengesObserved: [
      'Post-Route overflow measured 452 total tracks: 47 horizontal (0.02%) and 405 vertical (0.15%), with overall routing usage at 21.2% H and 32.0% V and normalized hotspot area at 0.52 max / 2.78 total.',
      'Initial extracted RC parasitics prior to optDesign -postRoute showed -0.276 ns Setup WNS / -413.443 ns TNS (7,328 paths), -0.083 ns Hold WNS / -9.175 ns TNS (745 paths), and 471 max_tran DRV nets.',
      'Post-route optimization cut Setup TNS by 97.8% to -9.049 ns (internal reg2reg -0.022 ns WNS / -0.208 ns TNS) and Hold TNS by 99.7% to -0.027 ns (-0.006 ns WNS), reducing max_tran DRVs from 471 to 2 nets with 0 DRC and 0 Glitch violations.',
    ],
    transitionToNext:
      'Stage 07 presents the full final Post-Route Useful Skew signoff views, verify_drc console proof (0 DRC / 0 Glitch), and complete path-group breakdown.',
    keyMetrics: [
      { label: 'Total Overflow', value: '452 tracks', sublabel: 'H: 47 (0.02%) · V: 405 (0.15%)', accent: 'emerald' },
      { label: 'Post-Route HotSpot', value: '0.52 / 2.78', sublabel: 'Max / Total normalized area', accent: 'cyan' },
      { label: 'Final Post-Route Setup', value: '-0.063 ns', sublabel: 'reg2reg: -0.022 ns · TNS: -9.049 ns (down from -413.44 ns)', accent: 'emerald' },
      { label: 'Final Post-Route Hold', value: '-0.006 ns', sublabel: 'TNS: -0.027 ns · 21 paths (down from -9.175 ns)', accent: 'emerald' },
    ],
    timingReports: [
      {
        id: 'postroute-initial',
        title: 'Post-Route Setup & Hold Timing Progression (Initial vs. Final Signoff)',
        subtitle: 'Final Density: 57.586% (100.000% with Fillers) · Views: ss125c_rcw & ssm40c_cw',
        toolCommand: 'innovus> time_design -postRoute / -hold',
        headers: ['Check Mode', 'all WNS (ns)', 'all TNS (ns)', 'Violating Paths', 'reg2reg WNS / TNS'],
        rows: [
          { group: 'Initial Post-Route Setup (Pre-Opt)', wns: '-0.276', tns: '-413.443', violatingPaths: '7,328', allPaths: '-0.217 / -278.054' },
          { group: 'Final Post-Route Setup (Signoff)', wns: '-0.063', tns: '-9.049', violatingPaths: '297', allPaths: '-0.022 / -0.208 (41 paths; remaining 256 in in2out)', highlight: true },
          { group: 'Initial Post-Route Hold (Pre-Opt)', wns: '-0.083', tns: '-9.175', violatingPaths: '745', allPaths: '-0.083 / -8.743' },
          { group: 'Final Post-Route Hold (Signoff)', wns: '-0.006', tns: '-0.027', violatingPaths: '21', allPaths: '-0.006 / -0.018 (18 paths)', highlight: true },
        ],
        footerNotes: [
          'DRVs reduced from 471 max_tran / 1,211 max_fanout (Pre-Opt) down to 2 max_tran (-0.017 worst) / 6 max_fanout / 0 max_cap / 0 max_length (Final Signoff), with 0 Glitch Violations.',
        ],
      },
    ],
    hotspotSummary: {
      maxNormalized: '0.52',
      totalNormalized: '2.78',
      overflowSummary: 'Total Overflow: 452 = Horizontal 47 (0.02%) + Vertical 405 (0.15%) | Usage: 21.2% H / 32.0% V',
      densitySummary: '57.504% active (100.000% with Fillers)',
      bboxes: [
        { rank: 1, bbox: '591.24  619.20  620.04  648.00', score: '0.87', module: 'ex_stage_i' },
        { rank: 2, bbox: '332.04  835.20  360.84  864.00', score: '0.52', module: 'ex_stage_i/lsu_i' },
        { rank: 3, bbox: '274.44  806.40  303.24  835.20', score: '0.35', module: 'ex_stage_i/lsu_i' },
        { rank: 4, bbox: '576.84  432.00  605.64  460.80', score: '0.17', module: 'i_wt_dcache/.../gen_data_banks[1]' },
        { rank: 5, bbox: '648.84  619.20  677.64  648.00', score: '0.17', module: 'ex_stage_i' },
      ],
    },
    artifacts: [
      {
        title: 'Stage 06: Initial Detail-Route Congestion & DRC Marker View',
        caption: 'Post-routing layout highlighting initial metal congestion clusters and DRC markers prior to final post-route optimization and cleanup.',
        path: '/assets/cva6/stages/p18_img1.jpg',
        tag: 'Stage 06 · Routing',
      },
      {
        title: 'Post-Route Local HotSpot Table',
        caption: 'Normalized max hotspot 0.52, total 2.78 (ex_stage_i, lsu_i, dcache).',
        path: '/assets/cva6/stages/p19_img2.png',
        tag: 'Stage 06 · Routing',
      },
      {
        title: 'Post-Route Routing Overflow Report',
        caption: 'Overflow 452 = 47 (0.02% H) + 405 (0.15% V); Usage 21.2% H / 32.0% V.',
        path: '/assets/cva6/stages/p20_img1.png',
        tag: 'Stage 06 · Routing',
      },
      {
        title: 'Post-Route Initial Setup Timing Report',
        caption: 'Pre-opt setup WNS -0.276 ns, TNS -413.443 ns across 7,328 paths.',
        path: '/assets/cva6/stages/p20_img2.png',
        tag: 'Stage 06 · Routing',
      },
      {
        title: 'Post-Route Initial Hold Timing Report',
        caption: 'Pre-opt hold WNS -0.083 ns, TNS -9.175 ns across 745 paths.',
        path: '/assets/cva6/stages/p20_img3.png',
        tag: 'Stage 06 · Routing',
      },
    ],
  },
  {
    id: 'stage-07',
    stageNumber: 7,
    shortTitle: 'Signoff & 0-DRC',
    title: 'Stage 07 – Final Post-Route & Signoff (Useful Skew & 0-DRC)',
    pdfPages: '0-DRC Signoff',
    edaTool: 'Cadence Innovus',
    summary:
      'Executed multi-stage Post-Route timing and DRV optimization (timeDesign / optDesign) with Useful Skew clock tree tuning across dual-corner MMMC views (ss125c_rcw & ssm40c_cw) with OCV and CPPR enabled: Internal reg2reg Setup WNS converged to -0.022 ns (-0.208 ns TNS across 41 paths), Hold WNS converged to -0.006 ns (-0.027 ns TNS), routing overflow settled at 0.02% H / 0.15% V, and verify_drc passed with 0 DRC Violations and 0 Glitch Violations.',
    whatPerformed: [
      'Ran Post-Route setup and hold timing optimization across func_setup_ss125c_rcw and func_setup_ssm40c_cw with Useful Skew CTS clock latency balancing across ~23,675 registers.',
      'Re-evaluated final congestion map, hotspot bounding boxes, and overflow track distribution across the routed 24-macro core.',
      'Verified final Setup timing (timeDesign #3), Hold timing (timeDesign #4), and executed full physical DRC checking (verify_drc) at 57.58% final utilization (100.000% with fillers).',
    ],
    challengesObserved: [
      'Physical & Glitch Signoff Clean: verify_drc completed with 0 DRC Violations (Verification Complete : 0 Viols.) and 0 Glitch Violations; max_cap = 0, max_length = 0, and max_tran reduced from 471 nets to 2 nets (-0.017 ns).',
      'Final Setup Timing: Internal reg2reg Setup WNS = -0.022 ns / TNS = -0.208 ns across 41 paths; in2reg (+0.015 ns), reg2out (+0.005 ns), default (+0.011 ns), mem2reg (0.000 ns), and reg2mem (+0.007 ns) show 0 violations; remaining -0.063 ns WNS is confined to top-level in2out feedthroughs (256 paths).',
      'Final Hold Timing: Hold WNS = -0.006 ns / TNS = -0.027 ns across 21 minor paths (reduced from -0.083 ns WNS / -9.175 ns TNS pre-opt).',
      'Congestion Profile: Overflow settled at 0.02% Horizontal / 0.15% Vertical with max normalized hotspot at 0.52 localized in ex_stage_i and lsu_i.',
    ],
    transitionToNext:
      'End of CVA6 Physical Design Case Study: 0 DRC Violations, 0 Glitch Violations, Internal reg2reg Setup WNS -0.022 ns, Hold WNS -0.006 ns, and 0.02% H / 0.15% V overflow at 57.58% final utilization.',
    keyMetrics: [
      { label: 'Physical DRC & Glitch', value: '0 DRC · 0 Glitch', sublabel: 'Verification Complete : 0 Viols.', accent: 'emerald' },
      { label: 'Internal reg2reg Setup', value: '-0.022 ns WNS', sublabel: '-0.208 ns TNS (41 paths)', accent: 'cyan' },
      { label: 'Final Hold (All Paths)', value: '-0.006 ns WNS', sublabel: '-0.027 ns TNS (21 paths)', accent: 'emerald' },
      { label: 'Overflow & Utilization', value: '0.02% H / 0.15% V', sublabel: 'Max Hotspot 0.52 · 57.58% Util.', accent: 'cyan' },
    ],
    comparison: {
      title: 'Pre-Opt Post-Route vs. Final Post-Route Setup Report',
      summary:
        'Multi-stage Post-Route optimization & Useful Skew CTS reduced setup TNS by 97.8% (-413.443 ns → -9.049 ns; internal reg2reg -0.208 ns TNS) and Hold TNS by 99.7% (-9.175 ns → -0.027 ns).',
      beforeLabel: 'Initial Post-Route Setup (Pre-Opt)',
      beforeMetric: 'WNS: -0.276 ns · TNS: -413.443 ns · 7,328 Paths',
      beforeImage: '/assets/cva6/stages/p20_img2.png',
      beforeCaption: 'Pre-opt Post-Route setup with 7,328 violating paths and 471 max_tran DRVs.',
      afterLabel: 'Final Post-Route Setup (Signoff)',
      afterMetric: 'reg2reg: -0.022 ns / -0.208 ns · 0 DRC · 0 Glitch',
      afterImage: '/assets/cva6/stages/p23_img1.png',
      afterCaption: 'Final setup report (reg2reg -0.022 ns WNS; remaining -0.063 ns in in2out feedthroughs).',
    },
    timingReports: [
      {
        id: 'final-setup',
        title: 'Final Post-Route Setup Timing Report (time_design #3)',
        subtitle: 'Density: 57.710% · Glitch Violations: 0 · max_cap: 0 · max_tran: 2 (-0.017)',
        toolCommand: 'innovus> time_design -postRoute (ss125c_rcw, ssm40c_cw)',
        headers: ['Path Group', 'WNS (ns)', 'TNS (ns)', 'Violating Paths', 'All Paths'],
        rows: [
          { group: 'all', wns: '-0.063', tns: '-9.049', violatingPaths: '297', allPaths: '53,455', highlight: true },
          { group: 'reg2reg', wns: '-0.022', tns: '-0.208', violatingPaths: '41', allPaths: '24,369', highlight: true },
          { group: 'in2reg', wns: '0.015', tns: '0.000', violatingPaths: '0', allPaths: '8,864' },
          { group: 'reg2out', wns: '0.005', tns: '0.000', violatingPaths: '0', allPaths: '3,231' },
          { group: 'in2out', wns: '-0.063', tns: '-8.841', violatingPaths: '256', allPaths: '647' },
          { group: 'default', wns: '0.011', tns: '0.000', violatingPaths: '0', allPaths: '23,205' },
          { group: 'mem2reg', wns: '0.000', tns: '0.000', violatingPaths: '0', allPaths: '811' },
          { group: 'reg2mem', wns: '0.007', tns: '0.000', violatingPaths: '0', allPaths: '2,316' },
        ],
        footerNotes: [
          'Residual setup slack remains across 297 paths (41 internal reg2reg and 256 I/O in2out paths); zero violations in in2reg, reg2out, default, mem2reg, and reg2mem.',
        ],
      },
      {
        id: 'final-hold',
        title: 'Final Post-Route Hold Timing Report (time_design #4)',
        subtitle: 'Density: 57.586% (100.000% with Fillers)',
        toolCommand: 'innovus> time_design -postRoute -hold',
        headers: ['Path Group', 'WNS (ns)', 'TNS (ns)', 'Violating Paths', 'All Paths'],
        rows: [
          { group: 'all', wns: '-0.006', tns: '-0.027', violatingPaths: '21', allPaths: '53,455', highlight: true },
          { group: 'reg2reg', wns: '-0.006', tns: '-0.018', violatingPaths: '18', allPaths: '24,369' },
          { group: 'in2reg', wns: '0.401', tns: '0.000', violatingPaths: '0', allPaths: '8,864' },
          { group: 'reg2out', wns: '1.085', tns: '0.000', violatingPaths: '0', allPaths: '3,231' },
          { group: 'in2out', wns: '1.909', tns: '0.000', violatingPaths: '0', allPaths: '647' },
          { group: 'default', wns: '0.111', tns: '0.000', violatingPaths: '0', allPaths: '23,205' },
          { group: 'mem2reg', wns: '0.290', tns: '0.000', violatingPaths: '0', allPaths: '811' },
          { group: 'reg2mem', wns: '-0.005', tns: '-0.010', violatingPaths: '3', allPaths: '2,316' },
        ],
        footerNotes: [
          'Final hold report shows 21 minor residual violating paths (18 reg2reg, 3 reg2mem) alongside 0 DRC violations.',
        ],
      },
    ],
    hotspotSummary: {
      maxNormalized: '0.52',
      totalNormalized: '2.78',
      overflowSummary: 'Final Overflow: 452 = 47 (0.02% H) + 405 (0.15% V) | Remain >= 5: 99.63% H / 80.75% V',
      densitySummary: '57.710% Setup / 57.586% Hold (100.000% with Fillers) · Verify DRC: Verification Complete : 0 Viols.',
      bboxes: [
        { rank: 1, bbox: '591.24  619.20  620.04  648.00', score: '0.87', module: 'ex_stage_i' },
        { rank: 2, bbox: '332.04  835.20  360.84  864.00', score: '0.52', module: 'ex_stage_i/lsu_i' },
        { rank: 3, bbox: '274.44  806.40  303.24  835.20', score: '0.35', module: 'ex_stage_i/lsu_i' },
        { rank: 4, bbox: '576.84  432.00  605.64  460.80', score: '0.17', module: 'i_wt_dcache/.../gen_data_banks[1]' },
        { rank: 5, bbox: '648.84  619.20  677.64  648.00', score: '0.17', module: 'ex_stage_i' },
      ],
    },
    artifacts: [
      {
        title: 'Final DRC-Clean Layout (Detail Routed CVA6 Die)',
        caption: 'Routed 24-macro layout across all metal tracks at 57.58% utilization (0 DRC Violations, 0 Glitch Violations).',
        path: '/assets/cva6/stages/p19_img1.jpg',
        tag: 'Stage 07 · Final Post-Route & Signoff',
      },
      {
        title: 'Final Congestion Map of CVA6',
        caption: 'Final die congestion view: 0.02% H / 0.15% V overflow and 0.52 max hotspot.',
        path: '/assets/cva6/stages/p21_img1.jpg',
        tag: 'Stage 07 · Final Post-Route & Signoff',
      },
      {
        title: 'Final HotSpot Analysis Report',
        caption: 'Final normalized max hotspot 0.52, total 2.78 across top 5 bounding boxes.',
        path: '/assets/cva6/stages/p21_img2.png',
        tag: 'Stage 07 · Final Post-Route & Signoff',
      },
      {
        title: 'Final Overflow & Congestion Distribution',
        caption: 'Final Overflow 452 = 47 (0.02% H) + 405 (0.15% V).',
        path: '/assets/cva6/stages/p22_img1.jpg',
        tag: 'Stage 07 · Final Post-Route & Signoff',
      },
      {
        title: 'Useful Skew Clock Tree Topology (CCOpt)',
        caption: 'Final Post-Route Useful Skew CTS clock tree topology converging internal reg2reg setup to -0.022 ns WNS and hold to -0.006 ns WNS.',
        path: '/assets/cva6/stages/p22_img2.png',
        tag: 'Stage 07 · Final Post-Route & Signoff',
      },
      {
        title: 'Final Setup Timing Report (time_design #3)',
        caption: 'Internal reg2reg Setup WNS -0.022 ns (-0.208 ns TNS, 41 paths), overall WNS -0.063 ns, 0 Glitch Violations.',
        path: '/assets/cva6/stages/p23_img1.png',
        tag: 'Stage 07 · Final Post-Route & Signoff',
      },
      {
        title: 'Final Hold Timing Report (time_design #4)',
        caption: 'Hold WNS -0.006 ns, TNS -0.027 ns, 21 minor paths, 100.000% with Fillers.',
        path: '/assets/cva6/stages/p23_img2.png',
        tag: 'Stage 07 · Final Post-Route & Signoff',
      },
      {
        title: 'Final DRC Verification (0 DRC Violations)',
        caption: 'Verification Complete : 0 Viols. · 0 Glitch Violations · reg2reg Setup -0.022 ns · Hold -0.006 ns.',
        path: '/assets/cva6/stages/p23_img3.png',
        tag: 'Stage 07 · Final Post-Route & Signoff',
      },
    ],
  },
];
