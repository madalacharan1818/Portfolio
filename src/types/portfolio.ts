export interface ProjectMetric {
  label: string;
  value: string;
  sublabel?: string;
  isAmber?: boolean;
}

export interface ProjectData {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  status:
    | 'Post-Route & 0-DRC Verified'
    | 'Synthesis & Placement Completed'
    | 'Synthesis & SDC Verification Completed';
  statusType: 'signoff' | 'progress' | 'completed';
  targetPeriod: string;
  targetFreq: string;
  scale: string;
  macros: number | string;
  clockDomains: string;
  tools: string[];
  summary: string;
  keyResponsibilities: string[];
  technicalHighlights: string[];
  metrics: ProjectMetric[];
  associatedImages: {
    title: string;
    description: string;
    path: string;
    category: string;
  }[];
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  skills: {
    name: string;
    level?: string;
    details: string;
  }[];
}

export interface CongestionData {
  usageH: number;
  usageV: number;
  overflowH: number;
  overflowHPercent: number;
  overflowV: number;
  overflowVPercent: number;
  totalOverflow: number;
  normalizedMaxHotspot: number;
  normalizedTotalHotspot: number;
  wirelengthH_um: string;
  wirelengthV_um: string;
  remainDistribution: {
    remain: number;
    cntH: number;
    pctH: number;
    cntV: number;
    pctV: number;
  }[];
}

export interface DensityData {
  threshold: number;
  binsAboveThreshold: number;
  totalBins: number;
  percentage: number;
  binSize: string;
  gridDimensions: string;
  densityRanges: {
    range: string;
    bins: number;
    percentage: number;
  }[];
}

export type GalleryCategory =
  | 'Timing Telemetry'
  | 'Floorplan & Physical Synth'
  | 'Congestion & Routing'
  | 'Density & Area'
  | 'CVA6 Floorplan'
  | 'Congestion'
  | 'Density'
  | 'Terminal Telemetry';

export interface CodeSnippetData {
  language: 'tcl' | 'sdc';
  filename: string;
  lines: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imagePath: string;
  codeSnippet?: CodeSnippetData;
  tool: string;
  stage: string;
  description: string;
  aspectRatio: string;
  technicalNotes: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  field: string;
  institution: string;
  location?: string;
  period: string;
  result: string;
  type: 'education' | 'training';
  highlights?: string[];
}

export interface TimingPathGroupRow {
  group: string;
  wns: string;
  tns: string;
  violatingPaths: string;
  allPaths?: string;
  highlight?: boolean;
}

export interface TimingReportBlock {
  id: string;
  title: string;
  subtitle: string;
  toolCommand: string;
  headers: string[];
  rows: TimingPathGroupRow[];
  footerNotes: string[];
}

export interface HotspotBboxRow {
  rank: number;
  bbox: string;
  score: string;
  module: string;
}

export interface StageImageArtifact {
  title: string;
  caption: string;
  path: string;
  tag: string;
  codeSnippet?: CodeSnippetData;
}

export interface BeforeAfterComparison {
  title: string;
  summary: string;
  beforeLabel: string;
  beforeMetric: string;
  beforeImage: string;
  beforeCaption: string;
  afterLabel: string;
  afterMetric: string;
  afterImage: string;
  afterCaption: string;
}

export interface CVA6StageData {
  id: string;
  stageNumber: number;
  shortTitle: string;
  title: string;
  pdfPages: string;
  edaTool: string;
  summary: string;
  whatPerformed: string[];
  challengesObserved: string[];
  transitionToNext: string;
  keyMetrics: {
    label: string;
    value: string;
    sublabel?: string;
    accent?: 'cyan' | 'amber' | 'emerald' | 'slate';
  }[];
  comparison?: BeforeAfterComparison;
  timingReports?: TimingReportBlock[];
  hotspotSummary?: {
    maxNormalized: string;
    totalNormalized: string;
    overflowSummary?: string;
    densitySummary?: string;
    bboxes: HotspotBboxRow[];
  };
  artifacts: StageImageArtifact[];
}
