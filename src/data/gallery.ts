import { GalleryItem } from '../types/portfolio';

export const CVA6_PHYSYN_TCL_SNIPPET = {
  language: 'tcl' as const,
  filename: 'cva6_phy_syn.tcl',
  lines: [
    '# Stage 02-03: Cadence Genus Physical-Aware Synthesis Flow',
    'read_mmmc innovus_mmmc_syn.tcl',
    'read_physical -lefs [list $tech_lef $stdcell_lefs $sram_lefs]',
    'set_db init_hdl_search_path $rtl_include_dirs',
    'read_hdl -language sv $rtl_files',
    'set_db lp_insert_clock_gating true',
    'elaborate cva6',
    'uniquify cva6',
    'init_design',
    '',
    '# Ingest updated 24-SRAM Floorplan DEF & lock I/O pins',
    'read_def -fuzzy_match floorplan.def',
    'set_db [get_db ports -if {.place_status == placed}] .place_status fixed',
    'set_db place_global_place_io_pins false',
    '',
    '# Hierarchy bounds & weighted timing path groups',
    'set_db auto_ungroup both',
    'set_db [get_db hinsts *sram*] .ungroup_ok false',
    'set_db [get_db hinsts *cache*] .ungroup_ok false',
    'group_path -name reg2reg -from [all_registers] -to [all_registers] -weight 10',
    'group_path -name in2reg  -from [all_inputs]    -to [all_registers] -weight 5',
    'group_path -name reg2out -from [all_registers] -to [all_outputs]   -weight 8',
    'set_path_group_options reg2reg -effort_level high',
    'set_path_group_options in2reg  -effort_level high',
    'set_path_group_options reg2out -effort_level high',
    '',
    '# Execute spatial physical-aware synthesis',
    'set_db syn_opt_effort high',
    'set_db opt_spatial_effort extreme',
    'syn_generic -physical',
    'syn_map -physical',
    'set_db [get_db hinsts *lsu*] .ungroup_ok true',
    'set_db [get_db hinsts *mmu*] .ungroup_ok true',
    'syn_opt -spatial',
    'report_qor',
  ],
};

export const CVA6_SYNTH_TCL_SNIPPET = {
  language: 'tcl' as const,
  filename: 'cva6_synth_sdc.tcl',
  lines: [
    '# Stage 01: Cadence Genus Baseline Synthesis & Multicycle Search',
    'set_db library [list $sram_libs $stdcell_hvt_ccs $stdcell_svt_ccs $stdcell_lvt_ccs]',
    'set_db init_hdl_search_path $rtl_include_dirs',
    'read_hdl -language sv $rtl_files',
    'set_db lp_insert_clock_gating true',
    'elaborate cva6',
    'uniquify cva6',
    'check_design -unresolved',
    'read_sdc cva6_constraints.sdc',
    '',
    '# Constrain dont_use list & synthesize',
    'set_dont_use {*D0* *D18* *D24* *DEL* *CK* *LVT*}',
    'set_dont_use [get_lib_cells *CKLN*] false',
    'syn_generic',
    'syn_map',
    'syn_opt',
    'report_timing',
    'report_qor',
    '',
    '# Automated >15-level boundary multicycle path assignment',
    'set max_paths [report_timing -group in2reg -collection -max_paths 2250]',
    'foreach_in_collection p $max_paths {',
    '  if {[expr {[get_db $p .num_cell_arcs] / 2 > 15}]} {',
    '    lappend startpoint [get_db $p .launching_point]',
    '  }',
    '}',
    'set_multicycle_path -from $startpoint -setup 2',
    'set_multicycle_path -from $startpoint -hold 1',
  ],
};

export const CVA6_SDC_SNIPPET = {
  language: 'sdc' as const,
  filename: 'cva6_constraints.sdc',
  lines: [
    '# Stage 01: CVA6 SDC Clock, OCV & Multicycle Constraints',
    'create_clock -period 1.5 -name clk_i [get_ports clk_i]',
    'set_driving_cell -lib_cell [get_lib_cells BUFFD4BWP40P140HVT] \\',
    '  [remove_from_collection [all_inputs] [get_ports clk_i]]',
    'set_load 0.00768 [all_outputs]',
    'set_input_delay  0.9 -clock clk_i [all_inputs]',
    'set_input_delay  0.6 -clock clk_i [get_ports rst_ni]',
    'set_output_delay 0.9 -clock clk_i [all_outputs]',
    '',
    '# Setup & hold clock uncertainties + transition/fanout caps',
    'set_clock_uncertainty -setup 0.3   [get_clocks clk_i]',
    'set_clock_uncertainty -hold  0.025 [get_clocks clk_i]',
    'set_max_delay 2.6 -from [all_inputs] -to [all_outputs]',
    'set_max_transition 0.3 -data_path [get_clocks clk_i]',
    'set_max_fanout 32 [current_design]',
    '',
    '# Weighted path groups for priority timing optimization',
    'group_path -name in2reg  -from [all_inputs] -to [all_registers -data_pins]',
    'group_path -name reg2reg -from [all_registers -clock_pins] -to [all_registers -data_pins] -weight 10',
    'group_path -name reg2out -from [all_registers -clock_pins] -to [all_outputs]',
    'group_path -name in2out  -from [all_inputs] -to [all_outputs]',
    '',
    '# OCV derating, CPPR & SRAM false-arc disables',
    'set_db timing_analysis_type ocv',
    'set_timing_derate -cell_delay -late  1.05 [current_design]',
    'set_timing_derate -cell_delay -early 0.90 [current_design]',
    'set_db timing_analysis_cppr both',
    'set_disable_timing -from RET1N -to CEN [get_lib_cells tc_f_spsram_256x45]',
    'set_disable_timing -from RET1N -to CEN [get_lib_cells tc_f_spsram_256x128]',
    'set_disable_timing -from CEN -to RET1N [get_lib_cells tc_f_spsram_256x128]',
    'set_disable_timing -from CEN -to RET1N [get_lib_cells tc_f_spsram_256x45]',
    '',
    '# Boundary multicycle constraints (setup 2 / hold 1)',
    'set_interactive_constraint_modes func',
    'set_multicycle_path -from [remove_from_collection [all_inputs] [get_ports clk_i]] -to [all_registers -data_pins] -setup 2',
    'set_multicycle_path -from [remove_from_collection [all_inputs] [get_ports clk_i]] -to [all_registers -data_pins] -hold  1',
    'set_multicycle_path -from [all_registers] -to [all_outputs] -setup 2',
    'set_multicycle_path -from [all_registers] -to [all_outputs] -hold  1',
    'set_interactive_constraint_modes {}',
  ],
};

export const galleryItems: GalleryItem[] = [
  // --- Stage 01: Synthesis & SDC Constraints ---
  {
    id: 'cva6-synth-initial-report',
    title: 'Stage 01: Initial Synthesis Timing & Instance Report',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p01_img1.png',
    tool: 'Cadence Genus',
    stage: 'Stage 01 · Synthesis & SDC',
    description:
      'Baseline Genus synthesis report at 1.500 ns clock period prior to multicycle constraints, showing -829.768 ns Total TNS across 5,680 violating paths.',
    aspectRatio: '714/620',
    technicalNotes: [
      'Total TNS: -829.768 ns | Violating Paths: 5,680',
      'reg2out slack: -0.875 ns (-410.687 ns TNS) | in2reg: -0.294 ns (-347.466 ns TNS)',
      'Leaf Instances: 198,955 (23,675 seq, 175,280 comb) | Cell Area: 610,834.029',
    ],
  },
  {
    id: 'cva6-synth-tcl-script',
    title: 'Stage 01: Genus Synthesis & Multicycle Search Tcl Script',
    category: 'Timing Telemetry',
    imagePath: 'tcl://cva6-synth-tcl-script',
    codeSnippet: CVA6_SYNTH_TCL_SNIPPET,
    tool: 'Cadence Genus / Tcl',
    stage: 'Stage 01 · Synthesis & SDC',
    description:
      'Sanitized Genus synthesis automation script configuring clock gating, dont_use cells, syn_generic/map/opt, and automated multicycle assignment on >15-level boundary arcs.',
    aspectRatio: '4/3',
    technicalNotes: [
      'set_db lp_insert_clock_gating true',
      'Identifies in2reg & reg2out paths with num_cell_arcs/2 > 15 for multicycle assignment',
    ],
  },
  {
    id: 'cva6-synth-sdc-constraints',
    title: 'Stage 01: CVA6 SDC Clock, OCV & Multicycle Constraints',
    category: 'Timing Telemetry',
    imagePath: 'sdc://cva6-synth-sdc-constraints',
    codeSnippet: CVA6_SDC_SNIPPET,
    tool: 'Cadence Genus / SDC',
    stage: 'Stage 01 · Synthesis & SDC',
    description:
      'Dark syntax-highlighted SDC constraint file (cva6_constraints.sdc) defining the 1.5 ns clk_i clock, clock uncertainty, OCV timing derates, SRAM RET1N↔CEN false-arc disables, and setup 2 / hold 1 multicycle constraints.',
    aspectRatio: '4/3',
    technicalNotes: [
      'create_clock -period 1.5 -name clk_i; set_clock_uncertainty -setup 0.3 / -hold 0.025',
      'set_timing_derate -late 1.05 / -early 0.90 + CPPR both',
      'set_disable_timing between RET1N and CEN SRAM pins + set_multicycle_path (-setup 2 / -hold 1)',
    ],
  },
  {
    id: 'cva6-synth-multicycle-report',
    title: 'Stage 01: Post-Multicycle Synthesis Timing Telemetry',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p02_img2.png',
    tool: 'Cadence Genus',
    stage: 'Stage 01 · Synthesis & SDC',
    description:
      'Genus report after applying multicycle constraints to handle the specified boundary paths: Total TNS reduced by 97.4% to -21.822 ns across 1,737 violating paths.',
    aspectRatio: '741/618',
    technicalNotes: [
      'Total TNS: -21.822 ns | Violating Paths: 1,737',
      'reg2reg slack: -0.020 ns (-5.421 ns TNS, 559 paths)',
      'Leaf Instances: 198,069 | Total Cell Area: 611,029.077',
    ],
  },

  // --- Stage 02: Floorplan & Power Planning ---
  {
    id: 'cva6-floorplan-v1',
    title: 'Stage 02: Initial 24-Macro Floorplan',
    category: 'Floorplan & Physical Synth',
    imagePath: '/assets/cva6/stages/p03_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 02 · Floorplan & PDN',
    description:
      'Initial CVA6 floorplan with 24 fixed SRAM macros and fixed top-edge I/O pins arranged in opposing side banks, which exhibited high congestion hotspots and routing overflow during early trial checks.',
    aspectRatio: '528/494',
    technicalNotes: [
      '24 SRAM macros fixed in opposing side banks with top-edge I/O pin boundaries',
      'High congestion hotspots and routing overflow observed in trial checks prompted floorplan revision',
    ],
  },
  {
    id: 'cva6-floorplan-power-clean',
    title: 'Stage 02: Updated 24-Macro Floorplan & Clean Power Grid (0 DRC)',
    category: 'Floorplan & Physical Synth',
    imagePath: '/assets/cva6/stages/p04_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 02 · Floorplan & PDN',
    description:
      'Revised floorplan rearranging the 24 SRAM macros along the lower and outer core periphery to relieve congestion hotspots, with clean VDD/VSS power rings and stripes verified at 0 Power DRC violations.',
    aspectRatio: '509/499',
    technicalNotes: [
      '24 SRAM macros rearranged around lower and outer periphery to relieve channel congestion',
      'Clean VDD/VSS power grid rings and stripes verified with 0 Power DRC violations',
    ],
  },

  {
    id: 'cva6-power-grid-clean',
    title: 'Stage 02: Clean Power Grid Placement (0 Power DRC)',
    category: 'Floorplan & Physical Synth',
    imagePath: '/assets/cva6/stages/p05_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 02 · Floorplan & PDN',
    description:
      'Complete VDD/VSS power grid rings and stripes placed across the updated 24-SRAM macro floorplan, verified clean with 0 DRC violations prior to synthesis/placement.',
    aspectRatio: '524/500',
    technicalNotes: [
      'Complete VDD/VSS power grid rings and dense stripes across updated 24-SRAM macro floorplan',
      'Verified clean with 0 Power DRC violations prior to synthesis/placement',
    ],
  },

  // --- Stage 02-03: Physical-Aware Synthesis (phy_syn) & Reports ---
  {
    id: 'cva6-physyn-flow-script',
    title: 'Stage 02–03: Genus Physical Synthesis (phy_syn) Tcl Flow',
    category: 'Floorplan & Physical Synth',
    imagePath: 'tcl://cva6-physyn-flow-script',
    codeSnippet: CVA6_PHYSYN_TCL_SNIPPET,
    tool: 'Cadence Genus Physical',
    stage: 'Stage 02–03 · Physical Synthesis',
    description:
      'Sanitized Genus Physical Synthesis Tcl flow ingesting the 24-macro Floorplan DEF (read_def), configuring weighted path groups (set_path_group_options), and executing syn_generic -physical, syn_map -physical, and syn_opt -spatial.',
    aspectRatio: '4/3',
    technicalNotes: [
      'Ingests 24-SRAM Floorplan DEF via read_def -fuzzy_match floorplan.def with locked I/O ports',
      'Applies set_path_group_options high effort on reg2reg (weight 10), reg2out (8), in2reg (5)',
      'Runs syn_generic -physical, syn_map -physical, and syn_opt -spatial at extreme effort',
    ],
  },
  {
    id: 'cva6-physyn-gui-show',
    title: 'Stage 02–03: Physical-Aware Synthesis (phy_syn) GUI View',
    category: 'Floorplan & Physical Synth',
    imagePath: '/assets/cva6/stages/p06_img1.jpg',
    tool: 'Cadence Genus Physical',
    stage: 'Stage 02–03 · Physical-Aware Synthesis',
    description:
      'gui_show layout view captured directly after running physical-aware synthesis (phy_syn) on the updated 24-macro floorplan.',
    aspectRatio: '493/450',
    technicalNotes: [
      'Genus Physical-Aware Synthesis (phy_syn) gui_show layout on updated 24-macro floorplan',
      'Shows spatially mapped standard-cell regions across 24 SRAM macro channels',
    ],
  },
  {
    id: 'cva6-placement-area-report',
    title: 'Stage 03: Physical Synthesis Instance Count, Area & Utilization Report',
    category: 'Density & Area',
    imagePath: '/assets/cva6/stages/p07_img1.jpg',
    tool: 'Cadence Genus / Innovus',
    stage: 'Stage 03 · Physical-Aware Synthesis',
    description:
      'Physical synthesis instance, area, and utilization summary: 200,200 leaf instances (23,678 sequential, 176,522 combinational, 30,578 physical, 514 hierarchical), 52.54% Floorplan utilization, 675,165.841 total cell area, and H:0.18% / V:0.71% routing congestion.',
    aspectRatio: '485/550',
    technicalNotes: [
      'Leaf: 200,200 | Seq: 23,678 | Comb: 176,522 | Phys: 30,578 | Hier: 514',
      'Floorplan Utilization: 52.54% | Total Cell Area (Cell+Physical): 675,165.841',
      'Total Net Length: 5,235,997.22 um (24.07 um avg) | Congestion: H 0.18%, V 0.71%',
    ],
  },
  {
    id: 'cva6-preplace-aae-timing',
    title: 'Stage 03: Physical Synthesis AAE Multi-Corner Timing Report',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p06_img2.png',
    tool: 'Cadence Innovus (AAE)',
    stage: 'Stage 03 · Physical-Aware Synthesis',
    description:
      'Multi-corner AAE setup timing report paired with the updated 24-macro phy_syn database across func_setup_ss125c_rcw and func_setup_ssm40c_cw analysis views.',
    aspectRatio: '544/434',
    technicalNotes: [
      'func_setup_ss125c_rcw: -0.430 ns slack | -462.768 ns TNS | 3,835 paths',
      'func_setup_ssm40c_cw: -0.453 ns slack | -762.126 ns TNS | 4,967 paths',
    ],
  },
  {
    id: 'cva6-physyn-before-samefp',
    title: 'Stage 03: Baseline Placement Pin Congestion Streaks (Without phy_syn)',
    category: 'Floorplan & Physical Synth',
    imagePath: '/assets/cva6/stages/p11_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 03 · Pre-phy_syn Baseline',
    description:
      'Identical modified Floorplan prior to spatial physical synthesis (without phy_syn), illustrating vertical pin-access congestion spikes right above the bottom SRAM bank.',
    aspectRatio: '443/424',
    technicalNotes: [
      'Same 24-macro Floorplan baseline without phy_syn optimization',
      'Visible vertical pin-congestion streaks at bottom macro boundary',
    ],
  },
  {
    id: 'cva6-physyn-before-congestion',
    title: 'Stage 03: Baseline Placement Congestion Map (Without phy_syn)',
    category: 'Floorplan & Physical Synth',
    imagePath: '/assets/cva6/stages/p11_img2.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 03 · Pre-phy_syn Baseline',
    description:
      'Gcell congestion heatmap on the identical modified Floorplan prior to physical synthesis (without phy_syn), exposing severe hotspot pockets prior to spatial optimization.',
    aspectRatio: '437/418',
    technicalNotes: [
      'Without-phy_syn congestion map on the updated 24-macro Floorplan',
      'Compare directly against Stage 04 post-phy_syn placement congestion map',
    ],
  },
  {
    id: 'cva6-physyn-before-density',
    title: 'Stage 03: Baseline Placement Density Overlay (Without phy_syn)',
    category: 'Density & Area',
    imagePath: '/assets/cva6/stages/p12_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 03 · Pre-phy_syn Baseline',
    description:
      'Core density overlay on the modified Floorplan prior to physical synthesis (without phy_syn), highlighting concentrated red cell clustering across the upper-right and central logic core.',
    aspectRatio: '447/428',
    technicalNotes: [
      'Without-phy_syn cell density baseline prior to spatial spreading',
      'Contrasts directly with Stage 04 placement convergence',
    ],
  },

  // --- Stage 03-04: Standard-Cell Placement & Optimization ---
  {
    id: 'cva6-modified-floorplan-layout',
    title: 'Stage 03–04: Standard-Cell Placement on Updated 24-Macro Floorplan',
    category: 'Floorplan & Physical Synth',
    imagePath: '/assets/cva6/stages/p10_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 03–04 · Placement',
    description:
      'Standard-cell placement across the contiguous upper and central logic core on the updated 24-SRAM macro floorplan (6 left, 14 bottom, and 4 right memory blocks).',
    aspectRatio: '499/496',
    technicalNotes: [
      '24 SRAM macros arranged along bottom bank and left/right core periphery',
      'Contiguous upper/central logic region populated with ~200,200 leaf instances',
    ],
  },
  {
    id: 'cva6-placement-overflow-report',
    title: 'Stage 04: Placement Overflow & Remain Track Histogram',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p07_img2.png',
    tool: 'Cadence Innovus CLI',
    stage: 'Stage 04 · Placement',
    description:
      'Post-placement congestion histogram showing 20.9% H / 31.0% V usage and 162 overflow tracks (48 H [0.02%] + 114 V [0.04%]).',
    aspectRatio: '611/312',
    technicalNotes: [
      'Usage: 20.9% H / 31.0% V',
      'Overflow: 162 = 48 (0.02% H) + 114 (0.04% V)',
    ],
  },
  {
    id: 'cva6-placement-hotspot-report',
    title: 'Stage 04: Placement Local HotSpot Bounding Boxes',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p08_img1.png',
    tool: 'Cadence Innovus CLI',
    stage: 'Stage 04 · Placement',
    description:
      'Placement local hotspot report recording normalized max hotspot 0.17 and normalized total 0.52 across the top 3 bounding boxes.',
    aspectRatio: '1213/278',
    technicalNotes: [
      'Normalized max hotspot: 0.17 | Normalized total: 0.52',
      'Top #2 bounding box flags module ex_stage_i/lsu_i [303.24 864.00 332.04 892.80]',
    ],
  },
  {
    id: 'cva6-placement-setup-telemetry',
    title: 'Stage 04: Placement Setup Timing Summary (time_design #1)',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p08_img2.png',
    tool: 'Cadence Innovus',
    stage: 'Stage 04 · Placement',
    description:
      'Post-placement setup timing summary: all WNS = -0.297 ns, TNS = -364.186 ns across 3,518 violating paths at 55.131% core density and 0.02% H / 0.04% V overflow.',
    aspectRatio: '1125/591',
    technicalNotes: [
      'all Setup WNS: -0.297 ns | TNS: -364.186 ns | 3,518 paths',
      'reg2reg: -0.293 ns WNS / -225.393 ns TNS (2,504 paths)',
      'Density: 55.131% | Overflow: 0.02% H and 0.04% V',
    ],
  },
  {
    id: 'cva6-placement-congestion-map',
    title: 'Stage 04: Post-phy_syn Placement Congestion & Pin Access Heatmap',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p09_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 04 · Placement',
    description:
      'Post-phy_syn Innovus placement congestion map (162 overflow tracks, 0.17 max normalized hotspot), demonstrating marked congestion relief compared to the Without-phy_syn baseline.',
    aspectRatio: '506/498',
    technicalNotes: [
      'Post-phy_syn placement congestion map confirming hotspot mitigation',
      'Overflow: 162 = 48 (0.02% H) + 114 (0.04% V) | Max Hotspot: 0.17',
    ],
  },

  // --- Stage 05: Clock Tree Synthesis (CTS) & Post-CTS ---
  {
    id: 'cva6-cts-congestion-map',
    title: 'Stage 05: CTS Stage Congestion Heatmap',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p13_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 05 · CTS',
    description:
      'CTS stage congestion heatmap corresponding to 349 overflow tracks and 0.35 max / 1.91 total hotspot.',
    aspectRatio: '503/501',
    technicalNotes: [
      'CTS Density: 55.110% | Usage: 22.4% H / 33.3% V',
    ],
  },
  {
    id: 'cva6-cts-hotspot-report',
    title: 'Stage 05: CTS Local HotSpot Analysis Report',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p13_img2.png',
    tool: 'Cadence Innovus CLI',
    stage: 'Stage 05 · CTS',
    description:
      'CTS hotspot report showing max normalized hotspot 0.35 and total 1.91 across top 5 bounding boxes.',
    aspectRatio: '1214/345',
    technicalNotes: [
      'Normalized max hotspot: 0.35 | Normalized total: 1.91',
      'Box #3 identifies ex_stage_i [620.04 604.80 648.84 633.60]',
    ],
  },
  {
    id: 'cva6-cts-overflow-report',
    title: 'Stage 05: CTS Overflow Distribution Report',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p14_img1.png',
    tool: 'Cadence Innovus CLI',
    stage: 'Stage 05 · CTS',
    description:
      'CTS congestion report showing 349 total overflow tracks (62 horizontal at 0.02% + 286 vertical at 0.10%).',
    aspectRatio: '613/294',
    technicalNotes: [
      'Usage: 22.4% H / 33.3% V | Overflow: 349 = 62 (0.02% H) + 286 (0.10% V)',
    ],
  },
  {
    id: 'cva6-cts-setup-telemetry',
    title: 'Stage 05: CTS Setup Timing Report',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p14_img2.png',
    tool: 'Cadence Innovus',
    stage: 'Stage 05 · CTS',
    description:
      'CTS stage setup timing summary: all WNS -0.234 ns, TNS -264.040 ns across 3,098 violating paths at 55.110% density.',
    aspectRatio: '1104/591',
    technicalNotes: [
      'all Setup WNS: -0.234 ns | TNS: -264.040 ns | 3,098 paths',
      'Density: 55.110% | Overflow: 0.01% H and 0.09% V',
    ],
  },
  {
    id: 'cva6-postcts-congestion-map',
    title: 'Stage 05: Post-CTS Congestion Heatmap',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p15_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 05 · CTS',
    description:
      'Post-CTS Gcell congestion heatmap reflecting added buffering at 57.504% core density.',
    aspectRatio: '513/499',
    technicalNotes: [
      'Post-CTS Density: 57.504% | Usage: 22.9% H / 34.9% V',
    ],
  },
  {
    id: 'cva6-postcts-layout-view',
    title: 'Stage 05: Post-CTS Density & Cell Placement View',
    category: 'Density & Area',
    imagePath: '/assets/cva6/stages/p16_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 05 · CTS',
    description:
      'Physical die placement layout after Post-CTS optimization at 57.504% density.',
    aspectRatio: '501/495',
    technicalNotes: [
      'Standard-cell and macro channels following Post-CTS buffering',
    ],
  },
  {
    id: 'cva6-postcts-hotspot-report',
    title: 'Stage 05: Post-CTS Local HotSpot Report',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p16_img2.png',
    tool: 'Cadence Innovus CLI',
    stage: 'Stage 05 · CTS',
    description:
      'Post-CTS hotspot table showing 0.52 max / 5.03 total normalized hotspot area in ex_stage_i, ex_stage_i/lsu_i, and dcache.',
    aspectRatio: '1215/365',
    technicalNotes: [
      'Normalized max hotspot: 0.52 | Normalized total: 5.03',
      'Top 3 modules: ex_stage_i (0.87), ex_stage_i/lsu_i (0.52), gen_cache_wt (0.35)',
    ],
  },
  {
    id: 'cva6-postcts-overflow-report',
    title: 'Stage 05: Post-CTS Overflow Report',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p17_img1.png',
    tool: 'Cadence Innovus CLI',
    stage: 'Stage 05 · CTS',
    description:
      'Post-CTS overflow distribution: 732 total overflow tracks (60 H [0.02%] + 672 V [0.24%]).',
    aspectRatio: '595/313',
    technicalNotes: [
      'Usage: 22.9% H / 34.9% V | Overflow: 732 = 60 (0.02% H) + 672 (0.24% V)',
    ],
  },
  {
    id: 'cva6-postcts-setup-telemetry',
    title: 'Stage 05: Post-CTS Setup Timing Report',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p17_img2.png',
    tool: 'Cadence Innovus',
    stage: 'Stage 05 · CTS',
    description:
      'Post-CTS setup report: all WNS -0.215 ns, TNS -184.616 ns across 2,004 violating paths at 57.504% density.',
    aspectRatio: '1138/574',
    technicalNotes: [
      'all Setup WNS: -0.215 ns | TNS: -184.616 ns | 2,004 paths',
      'reg2reg Setup: -0.177 ns WNS | -131.695 ns TNS (1,599 paths)',
    ],
  },
  {
    id: 'cva6-postcts-hold-telemetry',
    title: 'Stage 05: Post-CTS Hold Timing Report',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p17_img3.png',
    tool: 'Cadence Innovus',
    stage: 'Stage 05 · CTS',
    description:
      'First propagated-clock hold check after Post-CTS optimization: WNS -0.036 ns, TNS -0.296 ns across 23 violating paths.',
    aspectRatio: '1118/394',
    technicalNotes: [
      'all Hold WNS: -0.036 ns | TNS: -0.296 ns | 23 paths (2 reg2reg, 21 reg2mem)',
    ],
  },

  // --- Stage 06: Routing & Post-Route Analysis ---
  {
    id: 'cva6-routing-congestion-grid',
    title: 'Stage 06: Initial Detail-Route Congestion & DRC Marker View',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p18_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 06 · Routing',
    description:
      'Post-routing layout highlighting initial metal congestion clusters and DRC markers prior to final post-route optimization and cleanup.',
    aspectRatio: '498/493',
    technicalNotes: [
      'Visualizes initial metal congestion clusters across the upper logic core',
      'Highlights pre-cleanup DRC violation markers along lower-right SRAM channels',
      'Post-Route usage: 21.2% H / 32.0% V prior to final Stage 07 cleanup',
    ],
  },
  {
    id: 'cva6-postroute-hotspot-report',
    title: 'Stage 06: Post-Route HotSpot Bounding Boxes',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p19_img2.png',
    tool: 'Cadence Innovus CLI',
    stage: 'Stage 06 · Routing',
    description:
      'Post-Route hotspot table reporting 0.52 max / 2.78 total normalized hotspot area across ex_stage_i, lsu_i, and dcache.',
    aspectRatio: '1214/363',
    technicalNotes: [
      'Normalized max hotspot: 0.52 | Normalized total: 2.78',
    ],
  },
  {
    id: 'cva6-postroute-overflow-report',
    title: 'Stage 06: Post-Route Overflow Report (452 Tracks)',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p20_img1.png',
    tool: 'Cadence Innovus CLI',
    stage: 'Stage 06 · Routing',
    description:
      'Post-Route overflow report: Total Overflow 452 = 47 horizontal (0.02% H) + 405 vertical (0.15% V).',
    aspectRatio: '597/315',
    technicalNotes: [
      'Total Overflow: 452 | Horizontal: 47 (0.02%) | Vertical: 405 (0.15%)',
      'Usage: 21.2% H / 32.0% V',
    ],
  },
  {
    id: 'cva6-postroute-initial-setup',
    title: 'Stage 06: Initial Post-Route Setup Timing Report',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p20_img2.png',
    tool: 'Cadence Innovus',
    stage: 'Stage 06 · Routing',
    description:
      'Initial Post-Route setup timing prior to Stage 07 optimization: all WNS -0.276 ns, TNS -413.443 ns across 7,328 paths, with 471 max_tran DRV nets.',
    aspectRatio: '1126/578',
    technicalNotes: [
      'Pre-Opt Post-Route Setup: WNS -0.276 ns | TNS -413.443 ns | 7,328 paths',
      'DRVs: max_tran 471 (-0.242), max_fanout 1,211 (-43)',
    ],
  },
  {
    id: 'cva6-postroute-initial-hold',
    title: 'Stage 06: Initial Post-Route Hold Timing Report',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p20_img3.png',
    tool: 'Cadence Innovus',
    stage: 'Stage 06 · Routing',
    description:
      'Initial Post-Route hold timing prior to Stage 07 optimization: all WNS -0.083 ns, TNS -9.175 ns across 745 violating paths.',
    aspectRatio: '1116/413',
    technicalNotes: [
      'Pre-Opt Post-Route Hold: WNS -0.083 ns | TNS -9.175 ns | 745 paths (703 reg2reg, 42 reg2mem)',
    ],
  },

  // --- Stage 07: Final Post-Route & Signoff (End of Flow) ---
  {
    id: 'cva6-routed-die-view',
    title: 'Stage 07: Final DRC-Clean Layout (Detail Routed CVA6 Die)',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p19_img1.jpg',
    tool: 'Cadence Innovus routeDesign',
    stage: 'Stage 07 · Final Post-Route & Signoff',
    description:
      'Full detail-routed 24-macro CVA6 die layout at 57.58% final core utilization (100.000% with fillers), verified with 0 DRC Violations, 0 Glitch Violations, Internal reg2reg Setup WNS -0.022 ns, and Hold WNS -0.006 ns.',
    aspectRatio: '520/498',
    technicalNotes: [
      '57.58% final core utilization across 24 SRAM macros (100.000% with fillers)',
      '0 DRC Violations · 0 Glitch Violations · Internal reg2reg WNS -0.022 ns · Hold WNS -0.006 ns',
    ],
  },
  {
    id: 'cva6-final-congestion-map',
    title: 'Stage 07: Final Congestion & Hotspot Map (Signoff)',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p21_img1.jpg',
    tool: 'Cadence Innovus',
    stage: 'Stage 07 · Final Post-Route & Signoff',
    description:
      'Final Post-Route CVA6 congestion and hotspot map across the 24-SRAM Floorplan: 0.02% Horizontal / 0.15% Vertical overflow with max normalized hotspot 0.52 localized in ex_stage_i and lsu_i.',
    aspectRatio: '499/502',
    technicalNotes: [
      'Final Overflow: 0.02% Horizontal (47) / 0.15% Vertical (405) — 452 tracks',
      'Max normalized hotspot: 0.52 (ex_stage_i & lsu_i) | Total hotspot: 2.78',
    ],
  },
  {
    id: 'cva6-final-hotspot-table',
    title: 'Stage 07: Final HotSpot Analysis Bounding Boxes',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p21_img2.png',
    tool: 'Cadence Innovus CLI',
    stage: 'Stage 07 · Final Post-Route & Signoff',
    description:
      'Final local hotspot report showing normalized max hotspot area = 0.52 and normalized total = 2.78 across top 5 bounding boxes.',
    aspectRatio: '1210/369',
    technicalNotes: [
      'Normalized Max Hotspot: 0.52 | Total Hotspot: 2.78',
      'Top hotspot #1: ex_stage_i [591.24 619.20 620.04 648.00] (score 0.87)',
      'Top hotspots #2-#3: ex_stage_i/lsu_i (scores 0.52 & 0.35)',
    ],
  },
  {
    id: 'cva6-final-overflow-report',
    title: 'Stage 07: Final Overflow & Remain Track Histogram',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p22_img1.jpg',
    tool: 'Cadence Innovus CLI',
    stage: 'Stage 07 · Final Post-Route & Signoff',
    description:
      'Final congestion distribution confirming 452 total overflow tracks (47 horizontal at 0.02% and 405 vertical at 0.15%).',
    aspectRatio: '506/296',
    technicalNotes: [
      'Overflow: 452 = 47 (0.02% H) + 405 (0.15% V)',
      'Remain >= 5: 276,158 H bins (99.63%) | 223,832 V bins (80.75%)',
    ],
  },
  {
    id: 'cva6-useful-skew-tree',
    title: 'Stage 07: Useful Skew Clock Tree Topology (CCOpt)',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p22_img2.png',
    tool: 'Cadence Innovus CCOpt',
    stage: 'Stage 07 · Final Post-Route & Signoff',
    description:
      'Final Post-Route Useful Skew CTS clock tree topology across ~23,675 sequential registers, balancing clock latency to close internal reg2reg setup slack to -0.022 ns WNS and hold to -0.006 ns WNS.',
    aspectRatio: '1216/583',
    technicalNotes: [
      'Target Clock: 1.500 ns (667 MHz) · Dual-Corner MMMC (ss125c_rcw / ssm40c_cw)',
      'Useful Skew CTS closure: Internal reg2reg Setup WNS -0.022 ns | Hold WNS -0.006 ns',
    ],
  },
  {
    id: 'cva6-final-setup-telemetry',
    title: 'Stage 07: Final Post-Route Setup Timing Summary',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p23_img1.png',
    tool: 'Cadence Innovus (AAE)',
    stage: 'Stage 07 · Final Post-Route & Signoff',
    description:
      'Final Post-Route setup timing summary across func_setup_ss125c_rcw and func_setup_ssm40c_cw: Internal reg2reg Setup WNS = -0.022 ns (-0.208 ns TNS across 41 paths), overall WNS = -0.063 ns (confined to in2out feedthroughs), Hold WNS = -0.006 ns, 0 DRC Violations, and 0 Glitch Violations.',
    aspectRatio: '1198/590',
    technicalNotes: [
      'Internal reg2reg Setup WNS: -0.022 ns | TNS: -0.208 ns (41 / 24,369 paths)',
      'Final Hold WNS: -0.006 ns | TNS: -0.027 ns (21 / 53,455 paths)',
      'in2reg (+0.015 ns), reg2out (+0.005 ns), default (+0.011 ns), mem2reg (0.000 ns), reg2mem (+0.007 ns): 0 violations',
      'Signoff Verification: 0 DRC Violations · 0 Glitch Violations · 0 max_cap · 0 max_length',
    ],
  },
  {
    id: 'cva6-final-hold-telemetry',
    title: 'Stage 07: Final Post-Route Hold Timing Summary',
    category: 'Timing Telemetry',
    imagePath: '/assets/cva6/stages/p23_img2.png',
    tool: 'Cadence Innovus (AAE)',
    stage: 'Stage 07 · Final Post-Route & Signoff',
    description:
      'Final Post-Route hold timing summary at 57.586% active density (100.000% with fillers): Hold WNS = -0.006 ns / TNS = -0.027 ns across 21 minor paths, alongside Internal reg2reg Setup WNS = -0.022 ns, 0 DRC Violations, and 0 Glitch Violations.',
    aspectRatio: '1185/433',
    technicalNotes: [
      'Hold WNS: -0.006 ns | Hold TNS: -0.027 ns | Violating Paths: 21 / 53,455',
      'reg2reg Hold: -0.006 ns WNS (-0.018 ns TNS, 18 paths) | reg2mem Hold: -0.005 ns (3 paths)',
      'Internal reg2reg Setup WNS: -0.022 ns | 0 DRC Violations | 0 Glitch Violations',
      'Filler Utilization: 100.000% (57.586% active standard-cell density)',
    ],
  },
  {
    id: 'cva6-final-drc-verification',
    title: 'Stage 07: Final DRC-Clean Signoff & Timing Summary',
    category: 'Congestion & Routing',
    imagePath: '/assets/cva6/stages/p23_img3.png',
    tool: 'Cadence Innovus verify_drc',
    stage: 'Stage 07 · Final Post-Route & Signoff',
    description:
      'Final verify_drc Signoff confirming Verification Complete : 0 Viols. (0 DRC Violations) and 0 Glitch Violations at 57.58% core utilization, paired with Internal reg2reg Setup WNS = -0.022 ns and Hold WNS = -0.006 ns.',
    aspectRatio: '672/76',
    technicalNotes: [
      '0 DRC Violations (Verification Complete : 0 Viols.) · 0 Glitch Violations',
      'Internal reg2reg Setup WNS: -0.022 ns (-0.208 ns TNS) | Hold WNS: -0.006 ns (-0.027 ns TNS)',
      'CPU Time: 0:05:00 · Elapsed Time: 0:05:02 · Memory: 94.6M',
    ],
  },

  // --- Supporting Console Telemetry Captures (Section 04 Diagnostics) ---
  {
    id: 'innovus-congestion-terminal',
    title: 'Diagnostic Capture: Innovus report_congestion Console',
    category: 'Congestion & Routing',
    imagePath: '/assets/congestion/congestion_overflow_report.jpeg',
    tool: 'Cadence Innovus CLI',
    stage: 'Diagnostic · Innovus CLI',
    description:
      'Early Cadence Innovus console capture documenting initial track usage (22.9% H / 38.5% V) and 2,972 overflow tracks before final optimization.',
    aspectRatio: '904/457',
    technicalNotes: [
      'Early overflow: 2,972 -> Final Post-Route overflow: 452',
    ],
  },
  {
    id: 'innovus-density-terminal',
    title: 'Diagnostic Capture: Innovus report_density_map Console',
    category: 'Density & Area',
    imagePath: '/assets/density/density_distribution_report.jpeg',
    tool: 'Cadence Innovus CLI',
    stage: 'Diagnostic · Innovus CLI',
    description:
      'Cadence Innovus console breakdown of standard-cell bins across 10,918 core grid tiles.',
    aspectRatio: '680/296',
    technicalNotes: [
      'Total evaluated core bins: 10,918 (64 sites x 10 rows)',
    ],
  },
];
