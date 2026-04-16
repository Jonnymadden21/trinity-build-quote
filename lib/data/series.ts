import type { Series } from "@/lib/types";

export const SERIES: Series[] = [
  {
    id: "ai",
    name: "Trinity Ai",
    tagline: "AI-Powered Machine Tending",
    description:
      "Intelligent robot tending with no programming required. AI-driven motion control and automatic gripper finger changeovers. Built for high-mix, unattended production on small VMCs.",
    image: "/machines/ai-1.png",
    order: 1,
  },
  {
    id: "ax1",
    name: "Trinity AX-1",
    tagline: "Compact Pallet System",
    description:
      "Compact automated pallet system for small vertical machining centers. Up to 18 pallet locations. Max 35 lbs, ideal for Drill/Tap machines and small VMCs.",
    image: "/machines/ax1.png",
    order: 2,
  },
  {
    id: "ax2",
    name: "Trinity AX-2",
    tagline: "Small/Medium VMC Pallet System",
    description:
      "Our most popular pallet system for small and medium vertical machining centers. Up to 24 pallets, 55 lb max capacity, 16\" max part diameter.",
    image: "/machines/ax2.png",
    order: 3,
  },
  {
    id: "ax-duo",
    name: "Trinity AX-DUO",
    tagline: "Dual-Machine Pallet System",
    description:
      "Serve two CNC machines from one automated pallet system. Maximizes spindle utilization and floor efficiency for small/medium VMCs.",
    image: "/machines/ax-duo.png",
    order: 4,
  },
  {
    id: "ax4",
    name: "Trinity AX-4",
    tagline: "Large Pallet System (Front Load)",
    description:
      "Large-capacity pallet system for medium/large 5-axis machines. Front-loading design, up to 180 lbs HD capacity, 21.65\" max part diameter.",
    image: "/machines/ax4.png",
    order: 5,
  },
  {
    id: "ax5",
    name: "Trinity AX-5",
    tagline: "Large Pallet System (Side Load)",
    description:
      "Large-capacity pallet system for medium/large 5-axis machines. Side-loading design, 20-pallet storage, up to 180 lbs HD capacity.",
    image: "/machines/ax5.png",
    order: 6,
  },
];

export function getSeries(id: string): Series | undefined {
  return SERIES.find((s) => s.id === id);
}
