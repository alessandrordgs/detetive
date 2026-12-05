export type EvidenceCategory = "physical" | "documentary" | "testimonial" | "temporal" | "behavioral";
export type SceneTemplate = "library" | "hotel-room" | "office" | "lobby" | "hallway";
export type GenerationAttemptStatus = "accepted" | "rejected" | "failed";
export type TheoryField = "motive" | "method" | "crimeLocation";
export type SolutionTheoryField = "culprit" | TheoryField;
export type MethodCategory = "blunt-force" | "sharp-force" | "firearm" | "poisoning" | "asphyxiation" | "other";
export type TimelineEventKind = "crime" | "movement" | "observation" | "alibi" | "discovery";
export type FactDisclosure = "open" | "guarded" | "hidden";
export type TheorySource = { type: "evidence" | "dialogue"; id: string };
export type TheorySupport = Record<SolutionTheoryField, TheorySource[]>;
export type TheoryAssessment = Record<SolutionTheoryField, { correct: boolean; supported: boolean; refuted: boolean; confronted: boolean; relevantSources: number; irrelevantSources: number; coveredSupport?: number; requiredSupport?: number; points?: number; maxPoints?: number }>;

export type CaseFact = {
  id: string;
  statement: string;
  knownBy: readonly string[];
  evidenceId?: string;
  disclosure?: FactDisclosure;
  revealConditions?: readonly { presentedEvidenceIds: readonly string[]; confrontedLieId?: string }[];
};

export type ProceduralCaseFact = CaseFact & {
  source: { type: "event" | "evidence"; referenceId: string };
};

export type ProceduralTimelineEvent = {
  id: string;
  kind: TimelineEventKind;
  time: string;
  endTime: string;
  location: string;
  participantIds: readonly string[];
  description: string;
};

export type ProceduralEvidence = CaseWorldState["evidences"][number] & {
  compatibleMethodCategories: readonly MethodCategory[];
};

export type TheoryOptionRule = {
  value: string;
  label: string;
  requires: readonly (readonly string[])[];
};

export type CaseWorldState = {
  gameplayVersion?: 2;
  solutionGraph?: readonly { theoryField: SolutionTheoryField; value: string; supportIds: readonly string[]; refutationIds: readonly string[] }[];
  lies?: readonly { id: string; suspectId: string; statement: string; contradictedByFactIds: readonly string[]; contradictedByEvidenceIds: readonly string[] }[];
  sceneTemplate: SceneTemplate;
  victim: { id: string; name: string; foundLocation: string };
  culpritId: string;
  motive: string;
  method: string;
  crimeLocation: string;
  timeline: readonly { id: string; time: string; description: string }[];
  suspects: readonly {
    id: string;
    name: string;
    relationship: string;
    alibi: string;
    tone: string;
  }[];
  facts: readonly CaseFact[];
  evidences: readonly {
    id: string;
    name: string;
    description: string;
    category: EvidenceCategory;
    decisive: boolean;
  }[];
  hotspots: readonly {
    id: string;
    label: string;
    description: string;
    evidenceId: string;
    position: { x: number; y: number };
  }[];
  theoryOptions: Record<TheoryField, readonly TheoryOptionRule[]>;
};

export type ProceduralWorldState = Omit<CaseWorldState, "timeline" | "facts" | "evidences"> & {
  title: string;
  briefing: string;
  methodCategory: MethodCategory;
  timeline: readonly ProceduralTimelineEvent[];
  facts: readonly ProceduralCaseFact[];
  evidences: readonly ProceduralEvidence[];
  secrets: readonly {
    id: string;
    suspectId: string;
    statement: string;
    revealedByFactIds: readonly string[];
  }[];
  lies: readonly {
    id: string;
    suspectId: string;
    statement: string;
    contradictedByFactIds: readonly string[];
    contradictedByEvidenceIds: readonly string[];
  }[];
  solutionGraph: readonly {
    theoryField: SolutionTheoryField;
    value: string;
    supportIds: readonly string[];
    refutationIds: readonly string[];
  }[];
};
