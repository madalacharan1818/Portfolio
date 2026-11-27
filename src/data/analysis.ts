import { CongestionData, DensityData } from '../types/portfolio';

export const congestionMetrics: CongestionData = {
  usageH: 21.2,
  usageV: 32.0,
  overflowH: 47,
  overflowHPercent: 0.02,
  overflowV: 405,
  overflowVPercent: 0.15,
  totalOverflow: 452,
  normalizedMaxHotspot: 0.52,
  normalizedTotalHotspot: 2.78,
  wirelengthH_um: '2.936e+06',
  wirelengthV_um: '2.443e+06',
  remainDistribution: [
    { remain: -5, cntH: 1, pctH: 0.00, cntV: 5, pctV: 0.00 },
    { remain: -4, cntH: 1, pctH: 0.00, cntV: 6, pctV: 0.00 },
    { remain: -3, cntH: 3, pctH: 0.00, cntV: 32, pctV: 0.01 },
    { remain: -2, cntH: 17, pctH: 0.01, cntV: 70, pctV: 0.03 },
    { remain: -1, cntH: 14, pctH: 0.01, cntV: 227, pctV: 0.08 },
    { remain: 0, cntH: 56, pctH: 0.02, cntV: 1505, pctV: 0.54 },
    { remain: 1, cntH: 82, pctH: 0.03, cntV: 11857, pctV: 4.28 },
    { remain: 2, cntH: 167, pctH: 0.06, cntV: 11831, pctV: 4.27 },
    { remain: 3, cntH: 269, pctH: 0.10, cntV: 13247, pctV: 4.78 },
    { remain: 4, cntH: 428, pctH: 0.15, cntV: 14584, pctV: 5.26 },
    { remain: 5, cntH: 276158, pctH: 99.63, cntV: 223832, pctV: 80.75 },
  ],
};

export const densityMetrics: DensityData = {
  threshold: 0.750,
  binsAboveThreshold: 7407,
  totalBins: 10918,
  percentage: 67.84,
  binSize: '64 sites by 10 row(s)',
  gridDimensions: '106 by 103 bins',
  densityRanges: [
    { range: '(0.750 - 0.800]', bins: 555, percentage: 5.08 },
    { range: '(0.800 - 0.850]', bins: 510, percentage: 4.67 },
    { range: '(0.850 - 0.900]', bins: 503, percentage: 4.61 },
    { range: '(0.900 - 0.950]', bins: 307, percentage: 2.81 },
    { range: '(0.950 - 1.000]', bins: 5185, percentage: 47.49 },
    { range: '(1.000 - 1.050]', bins: 93, percentage: 0.85 },
    { range: '(1.050 - 1.100]', bins: 77, percentage: 0.71 },
    { range: '(1.100 - 1.150]', bins: 57, percentage: 0.52 },
    { range: '(1.150 - 1.200]', bins: 43, percentage: 0.39 },
    { range: '> 1.200', bins: 77, percentage: 0.71 },
  ],
};
