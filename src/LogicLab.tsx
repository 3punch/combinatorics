import { useState } from 'react'
import {
  FlaskConical, Play, ChevronLeft, X, Table, Scale, Calculator,
  Square, Code,
} from 'lucide-react'
import {
  parseLogic, truthTable, areEquivalent, isTautology, isContradiction,
  exprToString, setOperation, SAMPLE_EXPRESSIONS,
} from './logic'
import type { SetOp } from './logic'

const fa = (n: number) => n.toLocaleString('fa-IR')

type LogicView = 'expression' | 'truth-table' | 'equivalence' | 'sets'

const SET_OPS: SetOp[] = ['union', 'intersect', 'difference', 'complement', 'subset', 'element']

function LogicLogo() {
  return (
    <div className="brand">
      <div className="brand-mark"><Square size={26} strokeWidth={2.2} /></div>
      <div>
        <strong>تَرکیب</strong>
        <span>آزمایشگاه منطق</span>
      </div>
    </div>
  )
}

export default function LogicLab({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<LogicView>('expression')
  const [expr1, setExpr1] = useState('')
  const [expr2, setExpr2] = useState('')
  const [parseError, setParseError] = useState('')
  const [parsed1, setParsed1] = useState<ReturnType<typeof parseLogic> | null>(null)
  const [truthResult, setTruthResult] = useState<{ variables: string[]; rows: { assignment: Record<string, boolean>; result: boolean }[] } | null>(null)
  const [equivalent, setEquivalent] = useState<boolean | null>(null)
  const [tautology, setTautology] = useState<boolean | null>(null)
  const [contradiction, setContradiction] = useState<boolean | null>(null)

  /*─────────── Set theory state ───────────*/
  const [setA, setSetA] = useState('')
  const [setB, setSetB] = useState('')
  const [universe, setUniverse] = useState('')
  const [setOp, setSetOp] = useState<SetOp>('union')
  const [setResult, setSetResult] = useState<ReturnType<typeof setOperation> | null>(null)

  const parseAndAnalyze = () => {
    setParseError('')
    try {
      const parsed = parseLogic(expr1)
      setParsed1(parsed)
      const tt = truthTable(parsed)
      setTruthResult(tt)
      setTautology(isTautology(parsed))
      setContradiction(isContradiction(parsed))
      if (expr2.trim()) {
        const parsed2 = parseLogic(expr2)
        setEquivalent(areEquivalent(parsed, parsed2))
      } else {
        setEquivalent(null)
      }
    } catch (e) {
      setParseError(e instanceof Error ? e.message : 'خطا در پارس عبارت')
      setParsed1(null)
      setTruthResult(null)
      setTautology(null)
      setContradiction(null)
      setEquivalent(null)
    }
  }

  const runSetOp = () => {
    const a = setA.split(/[,،\s]+/).filter(Boolean)
    const b = setB.split(/[,،\s]+/).filter(Boolean)
    const u = universe.split(/[,،\s]+/).filter(Boolean)
    setSetResult(setOperation(setOp, a, b, u))
  }

  const opLabels: Record<SetOp, string> = {
    union: 'جمع (A ∪ B)',
    intersect: 'مشترک (A ∩ B)',
    difference: 'تفاضل (A ∖ B)',
    complement: 'مکمل (Aᶜ)',
    subset: 'زیرمجموعه (A ⊆ B)',
    element: 'عضویت (x ∈ B)',
  }

  return (
    <div className="automata-lab-page">
      <aside className="automata-sidebar">
        <div className="sidebar-top">
          <LogicLogo />
          <button className="sidebar-close" onClick={onBack}><X size={20} /></button>
        </div>
        <div className="nav-label">پلتفرم</div>
        <nav>
          <button className={`nav-item ${view === 'expression' ? 'active' : ''}`} onClick={() => setView('expression')}>
            <Code size={17} /><span>عبارت منطقی</span>
          </button>
          <button className={`nav-item ${view === 'truth-table' ? 'active' : ''}`} onClick={() => { if (expr1.trim()) parseAndAnalyze(); setView('truth-table') }}>
            <Table size={17} /><span>جدول صدق</span>
          </button>
          <button className={`nav-item ${view === 'equivalence' ? 'active' : ''}`} onClick={() => setView('equivalence')}>
            <Scale size={17} /><span>معادلگی منطقی</span>
          </button>
          <button className={`nav-item ${view === 'sets' ? 'active' : ''}`} onClick={() => setView('sets')}>
            <Calculator size={17} /><span>نظریه مجموعه‌ها</span>
          </button>
        </nav>
        <div className="sidebar-spacer" />
        <div className="weekly-card">
          <div className="weekly-icon"><FlaskConical size={19} /></div>
          <strong>محاسبات قطعی</strong>
          <p>بدون LLM</p>
        </div>
      </aside>

      <main className="automata-main">
        <div className="page-heading">
          <div>
            <div className="eyebrow"><span /> منطق قضایی و نظریه مجموعه‌ها</div>
            <h1>آزمایشگاه منطق</h1>
            <p>عبارت وارد کنید، جدول صدق ببینید، معادلگی بررسی کنید و عمليات مجموعه انجام دهید.</p>
          </div>
          <div className="page-actions">
            <button className="secondary-btn" onClick={onBack}><ChevronLeft size={14} /> بازگشت</button>
          </div>
        </div>

        <div className="workspace">
          {view === 'expression' && (
            <section className="canvas-card">
              <div className="card-head">
                <div>
                  <Code size={19} /><h2>عبارت منطقی</h2>
                </div>
              </div>
              <div className="control-panel">
                <div className="input-group">
                  <label>عبارت منطقی</label>
                  <div className="input-wrap">
                    <input
                      value={expr1}
                      onChange={e => setExpr1(e.target.value)}
                      placeholder="مثل: p → q یا ¬(p ∧ q) ↔ ¬p ∨ ¬q"
                    />
                    <button className="primary-btn compact" onClick={parseAndAnalyze}>
                      <Play size={15} fill="currentColor" />
                    </button>
                  </div>
                </div>
                {SAMPLE_EXPRESSIONS.map((s, i) => (
                  <button key={i} className="text-btn" onClick={() => setExpr1(s.expr)}>
                    {s.label}
                  </button>
                ))}
                {parseError && <div className="regex-error">{parseError}</div>}
                {parsed1 && (
                  <div className="result-box">
                    <strong>تجزیه:</strong> <span>{exprToString(parsed1)}</span>
                  </div>
                )}
              </div>
            </section>
          )}

          {view === 'truth-table' && truthResult && (
            <section className="canvas-card">
              <div className="card-head">
                <div>
                  <Table size={19} /><h2>جدول صدق</h2>
                </div>
              </div>
              <div className="control-panel">
                <div className={`result-box ${tautology ? 'accepted' : contradiction ? 'rejected' : ''}`}>
                  {tautology ? (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                      <strong>توتال‌وجی (همیشه درست)</strong>
                    </>
                  ) : contradiction ? (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                      <strong>متضاد (همیشه غلط)</strong>
                    </>
                  ) : (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                      <strong>منتظری (در برخی موارد درست، در برخی غلط)</strong>
                    </>
                  )}
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table className="truth-table">
                    <thead>
                      <tr>
                        {truthResult.variables.map(v => <th key={v}>{v}</th>)}
                        <th>نتيجة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {truthResult.rows.map((row, i) => (
                        <tr key={i}>
                          {truthResult.variables.map(v => (
                            <td key={v} className={row.assignment[v] ? 'true' : 'false'}>
                              {row.assignment[v] ? '۱' : '۰'}
                            </td>
                          ))}
                          <td className={row.result ? 'true' : 'false'}>
                            {row.result ? '۱' : '۰'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="table-caption">
                  تعداد سطرها: {fa(truthResult.rows.length)} · متغیرها: {fa(truthResult.variables.length)}
                </p>
              </div>
            </section>
          )}

          {view === 'equivalence' && (
            <section className="canvas-card">
              <div className="card-head">
                <div>
                  <Scale size={19} /><h2>معادلگی منطقی</h2>
                </div>
              </div>
              <div className="control-panel">
                <div className="input-group">
                  <label>عبارت اول</label>
                  <input value={expr1} onChange={e => setExpr1(e.target.value)} placeholder="مثل: p → q" />
                </div>
                <div className="input-group">
                  <label>عبارت دوم</label>
                  <input value={expr2} onChange={e => setExpr2(e.target.value)} placeholder="مثل: ¬p ∨ q" />
                </div>
                <button className="primary-btn" onClick={parseAndAnalyze}>
                  <Play size={15} fill="currentColor" />
                  {' '}بررسی معادلگی
                </button>
                {equivalent !== null && (
                  <div className={`result-box ${equivalent ? 'accepted' : 'rejected'}`}>
                    {equivalent ? (
                      <>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                        <strong>معادل هستند ✓</strong>
                        <p>هر دو عبارت در همهٔ ارزیابی‌ها یک مقدار صدق دارند.</p>
                      </>
                    ) : (
                      <>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                        <strong>معادل نیستند ✗</strong>
                        <p>حداقل یک ارزیابی با نتایج متفاوت وجود دارد.</p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {view === 'sets' && (
            <section className="canvas-card">
              <div className="card-head">
                <div>
                  <Calculator size={19} /><h2>نظریه مجموعه‌ها</h2>
                </div>
              </div>
              <div className="control-panel">
                <div className="input-group">
                  <label>مجموعه A</label>
                  <input value={setA} onChange={e => setSetA(e.target.value)} placeholder="مثل: 1, 2, 3" />
                </div>
                <div className="input-group">
                  <label>مجموعه B</label>
                  <input value={setB} onChange={e => setSetB(e.target.value)} placeholder="مثل: 2, 3, 4" />
                </div>
                <div className="input-group">
                  <label>فحشا (Universe)</label>
                  <input value={universe} onChange={e => setUniverse(e.target.value)} placeholder="مثل: 1, 2, 3, 4, 5" />
                </div>
                <div className="input-group">
                  <label>عملیات</label>
                  <div className="segmented">
                    {SET_OPS.map(op => (
                      <button key={op} className={setOp === op ? 'selected' : ''} onClick={() => setSetOp(op)}>
                        {opLabels[op]}
                      </button>
                    ))}
                  </div>
                </div>
                <button className="primary-btn" onClick={runSetOp}>
                  <Play size={15} fill="currentColor" />
                  {' '}انجام عملیات
                </button>
                {setResult && (
                  <div className="result-box">
                    <strong>{opLabels[setResult.op]}</strong>
                    <p>{setResult.explanation}</p>
                    <p><strong>Result:</strong> {setResult.result.length ? `{${setResult.result.join(', ')}}` : '∅'}</p>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        <footer className="page-footer">
          <span><LogicLogo /> <i>منطق با دقت کامپیوتری، نه حدس و گمان.</i></span>
        </footer>
      </main>
    </div>
  )
}
