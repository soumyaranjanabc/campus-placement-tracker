export default function ReadinessRing({ score = 0, size = 96 }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="readiness-ring-wrap">
      <svg width={size} height={size} viewBox="0 0 100 100" className="readiness-ring">
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5b6ef5" />
            <stop offset="100%" stopColor="#35d6a6" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={radius} className="readiness-ring-track" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          className="readiness-ring-progress"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="stack">
        <span className="readiness-score">{score}%</span>
        <span className="helper-text">Placement readiness</span>
      </div>
    </div>
  );
}
