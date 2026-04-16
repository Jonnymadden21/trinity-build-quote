import type { CompatibleCNC } from "@/lib/types";

/**
 * CNC compatibility list from the 2025 Trinity AX Product Line brochure.
 * Ai-1 compatibility from the Trinity ROI Calculator (customer-roi/script.js).
 */

// Shared compatibility for AX-2, AX-DUO
const AX2_COMPAT: string[][] = [
  ["Haas", "UMC-350 HD"],
  ["Haas", "DM1 / DT1"],
  ["Haas", "DM2 / DT2"],
  ["Haas", "DC1"],
  ["Haas", "UMC-500"],
  ["Haas", "UMC-750"],
  ["Haas", "VF-1"],
  ["Haas", "VF-1 + TRT160"],
  ["Haas", "VF-1 + TRT210"],
  ["Haas", "VF-2"],
  ["Haas", "VF-2 + TRT160"],
  ["Haas", "VF-2 + TRT210"],
  ["Haas", "VF-3"],
  ["Haas", "VF-3 + TRT160"],
  ["Haas", "VF-3 + TRT210"],
  ["Haas", "VF-4"],
  ["Haas", "VF-4 + TRT160"],
  ["Haas", "VF-4 + TRT210"],
  ["Brother", "Speedio S300X1"],
  ["Doosan", "DNM 4500"],
  ["Doosan", "DVF 5000"],
  ["YCM", "CX4"],
  ["YCM", "RX65"],
  ["YCM", "NFX CX4"],
  ["Hwacheon", "D2-5AX"],
  ["Fanuc", "Robodrill"],
];

const AX4_COMPAT: string[][] = [
  ["Haas", "UMC-500"],
  ["Haas", "UMC-750"],
  ["Doosan", "DNM 4500"],
  ["Doosan", "DVF 5000"],
  ["Kitamura", "Mytrunnion-4G"],
  ["Matsuura", "MX-520"],
  ["Matsuura", "MX-850"],
  ["Hwacheon", "D2-5AX"],
  ["YCM", "RX65"],
  ["Mitsui Seiki", "VERTEX 55X III"],
];

const AX5_COMPAT: string[][] = [
  ["Haas", "UMC-500"],
  ["Haas", "UMC-750"],
  ["Haas", "UMC-1000"],
  ["Haas", "VF-1"],
  ["Haas", "VF-2"],
  ["Haas", "VF-3"],
  ["Haas", "VF-4"],
  ["Haas", "VF-1 + TRT160"],
  ["Haas", "VF-1 + TRT210"],
  ["Haas", "VF-2 + TRT160"],
  ["Haas", "VF-2 + TRT210"],
  ["Haas", "VF-3 + TRT160"],
  ["Haas", "VF-3 + TRT210"],
  ["Haas", "VF-4 + TRT160"],
  ["Haas", "VF-4 + TRT210"],
  ["Brother", "Speedio S300X1"],
  ["Doosan", "DNM 4500"],
  ["Doosan", "DVF 5000"],
  ["YCM", "NFX CX4"],
  ["YCM", "RX65"],
  ["Hwacheon", "D2-5AX"],
  ["Methods", "MB-650U"],
];

const AX1_COMPAT: string[][] = [
  ["Haas", "UMC-350 HD"],
  ["Haas", "DM1 / DT1"],
  ["Haas", "DM2 / DT2"],
  ["Haas", "DC1"],
  ["Haas", "UMC-500"],
  ["Haas", "VF-1"],
  ["Haas", "VF-2"],
  ["Haas", "VF-2 + TRT160"],
  ["Haas", "VF-2 + TRT210"],
  ["Haas", "VF-3"],
  ["Brother", "Speedio S300"],
  ["Brother", "Speedio S500"],
  ["Doosan", "DNM 4500"],
  ["YCM", "NFX CX4"],
  ["Fanuc", "Robodrill"],
];

const AI1_COMPAT: string[][] = [
  ["Haas", "VF-1"],
  ["Haas", "VF-2"],
  ["Haas", "DM-2"],
  ["Haas", "DM-2 + TRT160"],
  ["YCM", "NVX560A"],
];

function toRecords(seriesId: string, list: string[][]): CompatibleCNC[] {
  return list.map(([manufacturer, model]) => ({
    machineId: seriesId as CompatibleCNC["machineId"],
    manufacturer,
    model,
  }));
}

export const COMPATIBLE_CNCS: CompatibleCNC[] = [
  ...toRecords("ai", AI1_COMPAT),
  ...toRecords("ax1", AX1_COMPAT),
  ...toRecords("ax2", AX2_COMPAT),
  ...toRecords("ax-duo", AX2_COMPAT),
  ...toRecords("ax4", AX4_COMPAT),
  ...toRecords("ax5", AX5_COMPAT),
];

export function getCompatibleCNCs(seriesId: string): CompatibleCNC[] {
  return COMPATIBLE_CNCS.filter((c) => c.machineId === seriesId);
}

export function getManufacturers(seriesId: string): string[] {
  const set = new Set(
    COMPATIBLE_CNCS.filter((c) => c.machineId === seriesId).map(
      (c) => c.manufacturer,
    ),
  );
  return [...set].sort();
}
