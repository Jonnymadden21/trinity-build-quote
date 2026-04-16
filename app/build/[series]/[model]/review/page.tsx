import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StepProgress } from "@/components/StepProgress";
import { getSeries } from "@/lib/data/series";
import { getMachine } from "@/lib/data/machines";
import { getOptionsForMachine } from "@/lib/data/options";
import { ReviewClient } from "@/components/ReviewClient";
import type { SelectedOption } from "@/lib/types";

interface Props {
  params: Promise<{ series: string; model: string }>;
  searchParams: Promise<{ cnc?: string; opts?: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { model } = await params;
  const m = getMachine(model);
  return {
    title: m ? `Review ${m.name} Quote — Trinity` : "Trinity Build a Quote",
  };
}

export default async function ReviewPage({ params, searchParams }: Props) {
  const { series, model } = await params;
  const sp = await searchParams;
  const s = getSeries(series);
  const machine = getMachine(model);
  if (!s || !machine || machine.series !== series) notFound();

  const options = getOptionsForMachine(machine.id, machine.series);

  // Parse selections from URL
  const selections: SelectedOption[] = (sp.opts ?? "")
    .split(",")
    .filter(Boolean)
    .map((entry) => {
      const [optionId, qtyStr] = entry.split(":");
      return { optionId, qty: parseInt(qtyStr) || 1 };
    });

  const cncMachine = sp.cnc ?? "";

  return (
    <>
      <SiteHeader />
      <StepProgress current={5} />

      <main className="flex-1">
        <ReviewClient
          series={s}
          machine={machine}
          options={options}
          selections={selections}
          cncMachine={cncMachine}
        />
      </main>

      <SiteFooter />
    </>
  );
}
