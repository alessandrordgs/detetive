"use client";

import { useRouter } from "next/navigation";
import { CrimeScene } from "@/components/investigation/crime-scene";
import { useInvestigation } from "@/components/investigation/investigation-context";

export default function ScenePage() {
  const router = useRouter();
  const { investigation, closed, path, refreshInvestigation, setPresentedEvidenceIds } = useInvestigation();

  return (
    <>
      <h1 className="sr-only">Cena do crime, {investigation.case.title}</h1>
      <CrimeScene
        investigationId={investigation.investigationId}
        sceneTitle={investigation.case.sceneTitle}
        sceneTemplate={investigation.case.sceneTemplate}
        hotspots={investigation.case.hotspots}
        examinedHotspotIds={investigation.examinedHotspotIds}
        initialEvidence={investigation.discoveredEvidence}
        closed={closed}
        onPresentEvidence={(id) => {
          setPresentedEvidenceIds([id]);
          router.push(path("suspects"));
        }}
        onInvestigationChanged={refreshInvestigation}
      />
    </>
  );
}
