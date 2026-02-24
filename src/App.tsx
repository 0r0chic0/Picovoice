import { useState, useEffect } from 'react';
import { levenshtein, type LevenshteinStep } from './levenshtein';

const STEP_DELAY_MS = 500;

function App() {
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  const [steps, setSteps] = useState<LevenshteinStep[]>([]);
  const [visibleCount, setVisibleCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [iscompleted, setIscompleted] = useState(false);

  function handleCompare() {
    const nextSteps = levenshtein(text1, text2);
    setSteps(nextSteps);
    setVisibleCount(0);
    setIscompleted(false);
  }

  function handleReset() {
    setSteps([]);
    setVisibleCount(0);
    setIsPaused(false);
  }

  useEffect(() => {
    if (steps.length === 0 || isPaused == true || iscompleted == true) return;
    if (visibleCount >= steps.length) {
      setIscompleted(true);
      return;
    }
    const t = setTimeout(() => setVisibleCount((c) => c + 1), STEP_DELAY_MS);
    return () => clearTimeout(t);
  }, [steps, visibleCount, steps.length, isPaused, iscompleted]);

  return (
    <main className="app">
      <h1 className="app__title">Picovoice</h1>
      <p className="app__subtitle">Word alignment</p>

      <div className="app__fields">
        <label className="app__label">
          <span className="app__label-text">Sentence 1</span>
          <textarea
            className="app__input"
            value={text1}
            onChange={(e) => setText1(e.target.value)}
            placeholder="Enter first sentence..."
            rows={2}
          />
        </label>
        <label className="app__label">
          <span className="app__label-text">Sentence 2</span>
          <textarea
            className="app__input"
            value={text2}
            onChange={(e) => setText2(e.target.value)}
            placeholder="Enter second sentence..."
            rows={2}
          />
        </label>
      </div>

      <button type="button" className="app__btn" onClick={handleCompare}>
        Compare
      </button>
      
      {steps.length > 0 && iscompleted == false && (
        <div className="app__controls">
          <button type="button" className="app__btn" onClick={() => setIsPaused((p) => !p)}>
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          <button type="button" className="app__btn" onClick={handleReset}>
            Reset
          </button>
        </div>
      )}

      {steps.length > 0 && (() => (
            <div className="app__alignment">
              <span className="app__label-text">Comparison (sentence 1 vs sentence 2)</span>
              <div
            className="app__alignment-box"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${visibleCount}, minmax(0, auto))`,
              gridTemplateRows: 'auto auto',
            }}
          >
            {steps.slice(0, visibleCount).map((step, i) => {
              if (step.op === 'insert') {
                return <span key={`1-${i}`} className="app__alignment-cell app__alignment-cell--empty" />;
              }
              if (step.op === 'match') {
                return (
                  <span key={`1-${i}`} className="app__alignment-cell app__alignment-cell--match">
                    {step.word}
                  </span>
                );
              }
              if (step.op === 'substitute') {
                return (
                  <span key={`1-${i}`} className="app__alignment-cell app__alignment-cell--removed">
                    {step.from}
                  </span>
                );
              }
              return (
                <span key={`1-${i}`} className="app__alignment-cell app__alignment-cell--removed">
                  {step.word}
                </span>
              );
            })}
            {steps.slice(0, visibleCount).map((step, i) => {
              if (step.op === 'delete') {
                return <span key={`2-${i}`} className="app__alignment-cell app__alignment-cell--empty" />;
              }
              if (step.op === 'match') {
                return (
                  <span key={`2-${i}`} className="app__alignment-cell app__alignment-cell--match">
                    {step.word}
                  </span>
                );
              }
              if (step.op === 'substitute') {
                return (
                  <span key={`2-${i}`} className="app__alignment-cell app__alignment-cell--substitute">
                    {step.to}
                  </span>
                );
              }
              return (
                <span key={`2-${i}`} className="app__alignment-cell app__alignment-cell--added">
                  {step.word}
                </span>
              );
            })}
          </div>
        </div>
      ))()}

      {steps.length > 0 && iscompleted && (() => {
        const insertions = steps.filter((s) => s.op === 'insert').length;
        const substitutions = steps.filter((s) => s.op === 'substitute').length;
        const deletions = steps.filter((s) => s.op === 'delete').length;
        const referenceWords = steps.length - insertions;
        const wer = referenceWords > 0
          ? (substitutions + deletions + insertions) / referenceWords
          : 0;
        return (
          <div className="app__stats">
            <div className="app__stat app__stat--wer">
              <span className="app__stat-label">WER</span>
              <span className="app__stat-value">{(wer * 100).toFixed(1)}%</span>
            </div>
            <div className="app__stat">
              <span className="app__stat-label">Additions</span>
              <span className="app__stat-value">{insertions}</span>
            </div>
            <div className="app__stat">
              <span className="app__stat-label">Substitutions</span>
              <span className="app__stat-value">{substitutions}</span>
            </div>
            <div className="app__stat">
              <span className="app__stat-label">Deletions</span>
              <span className="app__stat-value">{deletions}</span>
            </div>
          </div>
        );
      })()}
    </main>
  );
}

export default App;
