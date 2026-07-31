import { useState } from 'react';

function ScoreGauge({ score }) {
  const color =
    score >= 75 ? 'text-green-500' : score >= 50 ? 'text-yellow-500' : 'text-red-500';
  const bgColor =
    score >= 75
      ? 'bg-green-50 border-green-200'
      : score >= 50
      ? 'bg-yellow-50 border-yellow-200'
      : 'bg-red-50 border-red-200';
  const label =
    score >= 75 ? 'Strong Match' : score >= 50 ? 'Partial Match' : 'Poor Match';
  const strokeColor =
    score >= 75 ? '#22c55e' : score >= 50 ? '#eab308' : '#ef4444';

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className={`flex flex-col items-center justify-center p-8 rounded-2xl border-2 ${bgColor}`}>
      <div className="relative w-40 h-40">
        <svg className="w-40 h-40 -rotate-90" viewBox="0 0 128 128">
          <circle cx="64" cy="64" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="12" />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold ${color}`}>{score}</span>
          <span className="text-sm text-gray-500">/ 100</span>
        </div>
      </div>
      <span className={`mt-3 font-semibold text-lg ${color}`}>{label}</span>
    </div>
  );
}

export default function MatchResults({ results, onReset }) {
  const [jdExpanded, setJdExpanded] = useState(false);

  const { match_score, matched_requirements, missing_requirements, risk_flags, reasoning, jobDescription } = results;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Match Analysis</h1>
            <p className="text-gray-500 text-sm mt-1">AI-powered candidate fit assessment</p>
          </div>
          <button
            onClick={onReset}
            className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            ← Analyze Another
          </button>
        </div>

        <div className="space-y-4">
          {/* Score gauge */}
          <ScoreGauge score={match_score} />

          {/* Reasoning */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-700 mb-2">Summary</h2>
            <p className="text-gray-600 leading-relaxed">{reasoning}</p>
          </div>

          {/* Matched requirements */}
          {matched_requirements.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <span className="text-green-500">✓</span> Matched Requirements
                <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                  {matched_requirements.length}
                </span>
              </h2>
              <ul className="space-y-2">
                {matched_requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <svg className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Missing requirements */}
          {missing_requirements.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <span className="text-red-500">✗</span> Missing Requirements
                <span className="ml-auto text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                  {missing_requirements.length}
                </span>
              </h2>
              <ul className="space-y-2">
                {missing_requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <svg className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Risk flags */}
          {risk_flags.length > 0 && (
            <div className="bg-yellow-50 rounded-2xl border border-yellow-200 p-6">
              <h2 className="text-base font-semibold text-yellow-800 mb-3 flex items-center gap-2">
                <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.07 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                Risk Flags
                <span className="ml-auto text-xs bg-yellow-200 text-yellow-800 px-2 py-0.5 rounded-full">
                  {risk_flags.length}
                </span>
              </h2>
              <ul className="space-y-2">
                {risk_flags.map((flag, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-yellow-800">
                    <svg className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" />
                    </svg>
                    {flag}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Collapsible job description */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <button
              className="w-full p-6 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
              onClick={() => setJdExpanded(!jdExpanded)}
            >
              <h2 className="text-base font-semibold text-gray-700">Job Description Analyzed</h2>
              <svg
                className={`w-5 h-5 text-gray-400 transition-transform ${jdExpanded ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {jdExpanded && (
              <div className="px-6 pb-6 border-t border-gray-100">
                <pre className="text-sm text-gray-600 whitespace-pre-wrap font-sans mt-4 leading-relaxed">
                  {jobDescription}
                </pre>
              </div>
            )}
          </div>

          {/* Bottom CTA */}
          <button
            onClick={onReset}
            className="w-full py-3 px-6 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
          >
            Analyze Another Candidate
          </button>
        </div>
      </div>
    </div>
  );
}
