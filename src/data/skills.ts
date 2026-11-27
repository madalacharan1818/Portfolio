import { SkillCategory } from '../types/portfolio';

export const skillCategories: SkillCategory[] = [
  {
    id: 'eda-tools',
    name: 'EDA & Physical Design Tools',
    description: 'Industry-standard synthesis and physical design implementation suites for digital IC tapeouts.',
    skills: [
      {
        name: 'Cadence Innovus',
        details: 'Floorplanning, macro placement, power network design, standard-cell placement, CTS, global routing, congestion & density map extraction.',
      },
      {
        name: 'Cadence Genus',
        details: 'High-effort logic synthesis, RTL elaboration, area/timing/power optimization, SDC timing constraints, generated clock modeling.',
      },
      {
        name: 'Tcl Scripting',
        details: 'Design automation, constraint manipulation, flow customization, custom report parsing, and batch execution scripts.',
      },
      {
        name: 'Linux / Unix Environment',
        details: 'EDA runtime environment, shell scripting, regex stream processing (grep/awk/sed), job management, and tool licensing pipelines.',
      },
    ],
  },
  {
    id: 'pd-stages',
    name: 'RTL-to-GDSII Physical Design Stages',
    description: 'Hands-on practical execution across core physical implementation milestones.',
    skills: [
      {
        name: 'Logic Synthesis',
        details: 'Mapping RTL Verilog onto target technology standard-cell libraries while adhering to timing, area, and power budgets.',
      },
      {
        name: 'Floorplan & Macro Placement',
        details: 'Core aspect ratio selection, core-to-IO boundary margins, 24-macro SRAM clustering, channel sizing, and placement keepout halos.',
      },
      {
        name: 'Power Planning (PDN)',
        details: 'Core rings, mesh stripes across intermediate and top metal layers, standard-cell followpins, and 0-DRC power rails for low IR drop.',
      },
      {
        name: 'Physical-Aware Synthesis & Placement',
        details: 'Floorplan-guided synthesis (syn_map -physical / syn_opt -spatial), congestion-aware standard-cell placement, hotspot containment, and density balancing.',
      },
      {
        name: 'Useful Skew CTS & Post-Route Opt',
        details: 'Clock tree modeling, Useful Skew CTS insertion, Post-Route RC extraction, hold fixing, and DRV cleanup.',
      },
      {
        name: 'Congestion, DRC & Routability Analysis',
        details: 'Gcell track utilization analysis, overflow mitigation, hotspot normalization, pin access verification, and DRC Signoff.',
      },
    ],
  },
  {
    id: 'fundamentals',
    name: 'Hardware Design & Silicon Fundamentals',
    description: 'Theoretical grounding in solid-state devices, digital microarchitecture, and Signoff STA.',
    skills: [
      {
        name: 'Verilog HDL',
        details: 'RTL description of synchronous digital circuits, pipelined datapath design, state machines, and simulation testbenches.',
      },
      {
        name: 'Static Timing Analysis (STA)',
        details: 'Dual-corner MMMC setup and hold analysis, OCV derating, CPPR, clock uncertainty, and Post-Route WNS/TNS optimization.',
      },
      {
        name: 'Clock Domains & SDC Constraints',
        details: 'Master clocks, generated clocks, divide-by-N logic, asynchronous domain grouping, multicycle paths, and false-arc disables.',
      },
      {
        name: 'CMOS Circuit Fundamentals',
        details: 'MOSFET operation, CMOS inverter characteristics, propagation delay, transistor sizing, dynamic and leakage power dissipation.',
      },
    ],
  },
];
