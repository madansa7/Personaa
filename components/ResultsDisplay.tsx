import React from 'react';
import type { AnalysisResult, TraitAnalysis } from '../types';
import { 
  LightbulbIcon, 
  UsersIcon, 
  CheckCircleIcon, 
  HandshakeIcon, 
  ShieldCheckIcon,
  TrendingUpIcon,
  TrendingDownIcon
} from './icons';

interface ResultsDisplayProps {
  result: AnalysisResult;
}

const traitDetails = {
  openness: { 
    icon: <LightbulbIcon className="w-6 h-6 text-yellow-400" />, 
    name: 'Openness', 
    gradient: 'from-yellow-500 to-orange-500' 
  },
  conscientiousness: { 
    icon: <CheckCircleIcon className="w-6 h-6 text-green-400" />, 
    name: 'Conscientiousness',
    gradient: 'from-green-500 to-emerald-500'
  },
  extraversion: { 
    icon: <UsersIcon className="w-6 h-6 text-sky-400" />, 
    name: 'Extraversion',
    gradient: 'from-sky-500 to-blue-500'
  },
  agreeableness: { 
    icon: <HandshakeIcon className="w-6 h-6 text-rose-400" />, 
    name: 'Agreeableness',
    gradient: 'from-rose-500 to-pink-500'
  },
  neuroticism: { 
    icon: <ShieldCheckIcon className="w-6 h-6 text-purple-400" />, 
    name: 'Emotional Stability',
    gradient: 'from-purple-500 to-violet-500'
  },
};

const TraitCard: React.FC<{ traitKey: keyof typeof traitDetails; trait: TraitAnalysis }> = ({ traitKey, trait }) => {
  const details = traitDetails[traitKey];
  
  return (
    <div className="bg-gray-800/60 p-6 rounded-xl border border-gray-700 h-full flex flex-col">
      <div className="flex items-center gap-4 mb-4">
        <div className="bg-gray-700 p-2 rounded-full">{details.icon}</div>
        <h3 className="text-xl font-bold text-white">{details.name}</h3>
      </div>
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1 text-sm text-gray-300">
          <span>Score</span>
          <span className="font-semibold">{trait.score}/100</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2.5">
          <div 
            className={`bg-gradient-to-r ${details.gradient} h-2.5 rounded-full`} 
            style={{ width: `${trait.score}%` }}
            role="progressbar"
            aria-valuenow={trait.score}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${details.name} score`}
          ></div>
        </div>
      </div>
      <p className="text-gray-300 mb-4 text-sm flex-grow">{trait.summary}</p>
      <ul className="space-y-2 text-sm">
        {trait.points.map((point, index) => (
          <li key={index} className="flex items-start gap-2">
            <span className="text-indigo-400 mt-1">✓</span>
            <span className="text-gray-400">{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result }) => {
  return (
    <div className="space-y-8">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <h3 className="text-2xl font-bold text-white mb-3">Overall Summary</h3>
        <p className="text-gray-300">{result.overallSummary}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <TraitCard traitKey="openness" trait={result.bigFiveTraits.openness} />
        <TraitCard traitKey="conscientiousness" trait={result.bigFiveTraits.conscientiousness} />
        <TraitCard traitKey="extraversion" trait={result.bigFiveTraits.extraversion} />
        <TraitCard traitKey="agreeableness" trait={result.bigFiveTraits.agreeableness} />
        <TraitCard traitKey="neuroticism" trait={result.bigFiveTraits.neuroticism} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800/60 p-6 rounded-xl border border-gray-700">
           <div className="flex items-center gap-4 mb-4">
              <div className="bg-gray-700 p-2 rounded-full">
                <TrendingUpIcon className="w-6 h-6 text-teal-400"/>
              </div>
              <h3 className="text-xl font-bold text-white">Key Strengths</h3>
            </div>
          <ul className="space-y-2">
            {result.strengths.map((strength, index) => (
               <li key={index} className="flex items-start gap-3">
                <span className="text-teal-400 font-bold mt-1">◆</span>
                <span className="text-gray-300">{strength}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-gray-800/60 p-6 rounded-xl border border-gray-700">
           <div className="flex items-center gap-4 mb-4">
              <div className="bg-gray-700 p-2 rounded-full">
                <TrendingDownIcon className="w-6 h-6 text-amber-400"/>
              </div>
              <h3 className="text-xl font-bold text-white">Growth Areas</h3>
            </div>
          <ul className="space-y-2">
            {result.growthAreas.map((area, index) => (
               <li key={index} className="flex items-start gap-3">
                <span className="text-amber-400 font-bold mt-1">◆</span>
                <span className="text-gray-300">{area}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
