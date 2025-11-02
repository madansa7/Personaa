export interface FormData {
  name: string;
  jobTitle: string;
  bio: string;
  linkedinUrl: string;
}

export interface TraitAnalysis {
  score: number;
  summary: string;
  points: string[];
}

export interface AnalysisResult {
  name: string;
  jobTitle: string;
  overallSummary: string;
  bigFiveTraits: {
    openness: TraitAnalysis;
    conscientiousness: TraitAnalysis;
    extraversion: TraitAnalysis;
    agreeableness: TraitAnalysis;
    neuroticism: TraitAnalysis;
  };
  strengths: string[];
  growthAreas: string[];
}
