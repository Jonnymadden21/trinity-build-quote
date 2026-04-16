import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StepProgress } from "@/components/StepProgress";
import { getSeries } from "@/lib/data/series";
import { getMachine } from "@/lib/data/machines";
import { getOptionsForMachine } from "@/lib/data/options";
import { getCompatibleCNCs, getManufacturers } from "@/lib/data/compatible-cncs";
import { Configurator } from "@/components/Configurator";

interface Props {
  params: Promise<{ series: string; model: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { model } = await params;
  const m = getMachine(model);
  return {
    title: m ? `Configure ${m.name} — Trinity Build a Quote` : "Trinity Build a Quote",
  };
}

export default async function ConfigurePage({ params }: Props) {
  const { series, model } = await params;
  const s = getSeries(series);
  const machine = getMachine(model);
  if (!s || !machine || machine.series !== series) notFound();

  const options = getOptionsForMachine(machine.id, machine.series);
  const compatibleCNCs = getCompatibleCNCs(machine.series);
  const manufacturers = getManufacturers(machine.series);

  return (
    <>
      <SiteHeader />
      <StepProgress current={4} />

      <main className="flex-1">
        <Configurator
          series={s}
          machine={machine}
          options={options}
          compatibleCNCs={compatibleCNCs}
          manufacturers={manufacturers}
        />
      </main>

      <SiteFooter />
    </>
  );
}
