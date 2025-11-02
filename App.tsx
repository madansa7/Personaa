import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { ResultsDisplay } from './components/ResultsDisplay';
import { LoadingSpinner } from './components/LoadingSpinner';
import { analyzePersonality } from './services/geminiService';
import type { FormData, AnalysisResult } from './types';
import { SparklesIcon } from './components/icons';

const loadingMessages = [
  "Analyzing personality based on the Big Five model...",
  "Correlating experience with personality traits...",
  "Calibrating trait scores...",
  "Generating actionable insights...",
  "Finalizing your personalized report...",
];

export default function App() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [loadingText, setLoadingText] = useState(loadingMessages[0]);
  
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isLoading) {
      intervalRef.current = window.setInterval(() => {
        setLoadingText(currentText => {
          const currentIndex = loadingMessages.indexOf(currentText);
          const nextIndex = (currentIndex + 1) % loadingMessages.length;
          return loadingMessages[nextIndex];
        });
      }, 2500);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      setLoadingText(loadingMessages[0]);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isLoading]);

  const handleFormSubmit = useCallback(async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzePersonality(formData);
      setAnalysisResult(result);
    } catch (err) {
      if (err instanceof Error) {
        setError(`An error occurred: ${err.message}. Please try again.`);
      } else {
        setError('An unknown error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleReset = useCallback(() => {
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-5xl mx-auto">
        <Header />
        <main className="mt-8">
          {!analysisResult && !isLoading && !error && (
            <InputForm onSubmit={handleFormSubmit} />
          )}

          {isLoading && (
            <div className="text-center p-8 bg-gray-800 rounded-xl shadow-2xl">
              <LoadingSpinner />
              <p className="mt-4 text-lg text-gray-300">{loadingText}</p>
            </div>
          )}

          {error && (
            <div className="text-center p-8 bg-red-900/20 border border-red-500 rounded-xl shadow-lg">
              <p className="text-red-400 font-semibold">Analysis Failed</p>
              <p className="mt-2 text-gray-300">{error}</p>
              <button
                onClick={handleReset}
                className="mt-6 px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-500 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-gray-900"
              >
                Try Again
              </button>
            </div>
          )}

          {analysisResult && (
            <div>
               <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-gray-700 rounded-full">
                    <SparklesIcon className="w-8 h-8 text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">{analysisResult.name}</h2>
                    <p className="text-gray-400">{analysisResult.jobTitle}</p>
                  </div>
                </div>
                <button
                    onClick={handleReset}
                    className="px-5 py-2.5 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                >
                    New Analysis
                </button>
              </div>
              <ResultsDisplay result={analysisResult} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}