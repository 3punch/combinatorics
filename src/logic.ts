/*─────────────────────────────────────────────────────────────────────────────
  منطق و نظریه مجموعه‌ها — موتور محاسباتی قطعی (بدون LLM)
  پشتیبانی از منطق قضایی وrename؟ Operations پایهٔ مجموعه‌ها
─────────────────────────────────────────────────────────────────────────────*/

/*─────────── انواع AST ───────────*/

export type LogicExpr =
  | { type: 'var'; name: string }
  | { type: 'const'; value: boolean }
  | { type: 'not'; operand: LogicExpr }
  | { type: 'and'; left: LogicExpr; right: LogicExpr }
  | { type: 'or'; left: LogicExpr; right: LogicExpr }
  | { type: 'implies'; left: LogicExpr; right: LogicExpr }
  | { type: 'iff'; left: LogicExpr; right: LogicExpr }

/*─────────── parser برای عبارت‌های منطقی ───────────*/

const SYMBOLS: Record<string, string> = {
  '∧': 'and', 'و': 'and', '&': 'and',
  '∨': 'or', 'یا': 'or', '|': 'or',
  '¬': 'not', '~': 'not', '!': 'not', 'ن': 'not',
  '→': 'implies', '=>': 'implies', 'ـ>': 'implies',
  '↔': 'iff', '<=>': 'iff', '==': 'iff',
  '(': '(', ')': ')',
}

function tokenize(input: string): string[] {
  const tokens: string[] = []
  let i = 0
  while (i < input.length) {
    const ch = input[i]
    if (ch === ' ' || ch === '\t' || ch === '\n') { i++; continue }
    // دو کاراکتری
    if (i + 1 < input.length) {
      const two = input.slice(i, i + 2)
      if (two in SYMBOLS) { tokens.push(two); i += 2; continue }
    }
    if (ch in SYMBOLS) { tokens.push(ch); i++; continue }
    // متغیر (حرف یا عدد)
    if (/[a-zA-Z۰-۹0-9]/.test(ch)) {
      let j = i
      while (j < input.length && /[a-zA-Z۰-۹0-9_]/.test(input[j])) j++
      tokens.push(input.slice(i, j))
      i = j
      continue
    }
    throw new Error(`نماد نامشخص: "${ch}"`)
  }
  return tokens
}

class Parser {
  private tokens: string[]
  private pos = 0

  constructor(tokens: string[]) {
    this.tokens = tokens
  }

  private peek(): string | null {
    return this.pos < this.tokens.length ? this.tokens[this.pos] : null
  }

  private consume(): string | null {
    return this.pos < this.tokens.length ? this.tokens[this.pos++] : null
  }

  parse(): LogicExpr {
    const expr = this.parseIff()
    if (this.peek() !== null) {
      throw new Error('بقیهٔ نامشخص در انتهای عبارت')
    }
    return expr
  }

  private parseIff(): LogicExpr {
    let left = this.parseImplies()
    while (this.peek() === '↔' || this.peek() === '<=>' || this.peek() === '==') {
      this.consume()
      const right = this.parseImplies()
      left = { type: 'iff', left, right }
    }
    return left
  }

  private parseImplies(): LogicExpr {
    let left = this.parseOr()
    while (this.peek() === '→' || this.peek() === '=>' || this.peek() === 'ـ>') {
      this.consume()
      const right = this.parseOr()
      left = { type: 'implies', left, right }
    }
    return left
  }

  private parseOr(): LogicExpr {
    let left = this.parseAnd()
    while (this.peek() === '∨' || this.peek() === 'یا' || this.peek() === '|') {
      this.consume()
      const right = this.parseAnd()
      left = { type: 'or', left, right }
    }
    return left
  }

  private parseAnd(): LogicExpr {
    let left = this.parseNot()
    while (this.peek() === '∧' || this.peek() === 'و' || this.peek() === '&') {
      this.consume()
      const right = this.parseNot()
      left = { type: 'and', left, right }
    }
    return left
  }

  private parseNot(): LogicExpr {
    if (this.peek() === '¬' || this.peek() === '~' || this.peek() === '!' || this.peek() === 'ن') {
      this.consume()
      const operand = this.parseNot()
      return { type: 'not', operand }
    }
    return this.parsePrimary()
  }

  private parsePrimary(): LogicExpr {
    const t = this.peek()
    if (t === null) throw new Error('عبارت ناقص')
    if (t === '(') {
      this.consume()
      const expr = this.parse()
      if (this.peek() !== ')') throw new Error('پرانتز بسته نشده')
      this.consume()
      return expr
    }
    if (t === 'true' || t === 'درست' || t === '۱' || t === '1') {
      this.consume()
      return { type: 'const', value: true }
    }
    if (t === 'false' || t === 'غلط' || t === '۰' || t === '0') {
      this.consume()
      return { type: 'const', value: false }
    }
    if (/[a-zA-Z۰-۹0-9_]/.test(t!)) {
      this.consume()
      return { type: 'var', name: t }
    }
    throw new Error(`توکن نامشخص: "${t}"`)
  }
}

export function parseLogic(input: string): LogicExpr {
  const tokens = tokenize(input)
  return new Parser(tokens).parse()
}

/*─────────── ارزیابی عبارت ───────────*/

export function getVariables(expr: LogicExpr): string[] {
  const vars = new Set<string>()
  function collect(e: LogicExpr) {
    if (e.type === 'var') vars.add(e.name)
    else if (e.type === 'not') collect(e.operand)
    else if (e.type === 'and' || e.type === 'or' || e.type === 'implies' || e.type === 'iff') {
      collect(e.left); collect(e.right)
    }
  }
  collect(expr)
  return [...vars].sort()
}

export function evaluate(expr: LogicExpr, assignment: Record<string, boolean>): boolean {
  switch (expr.type) {
    case 'var': return assignment[expr.name] ?? false
    case 'const': return expr.value
    case 'not': return !evaluate(expr.operand, assignment)
    case 'and': return evaluate(expr.left, assignment) && evaluate(expr.right, assignment)
    case 'or': return evaluate(expr.left, assignment) || evaluate(expr.right, assignment)
    case 'implies': return !evaluate(expr.left, assignment) || evaluate(expr.right, assignment)
    case 'iff': return evaluate(expr.left, assignment) === evaluate(expr.right, assignment)
  }
}

/*─────────── جدول صدق ───────────*/

export type TruthRow = { assignment: Record<string, boolean>; result: boolean }

export function truthTable(expr: LogicExpr): { variables: string[]; rows: TruthRow[] } {
  const vars = getVariables(expr)
  const rows: TruthRow[] = []
  const n = vars.length
  for (let i = 0; i < (1 << n); i++) {
    const assignment: Record<string, boolean> = {}
    for (let j = 0; j < n; j++) {
      assignment[vars[j]] = Boolean(i & (1 << (n - 1 - j)))
    }
    rows.push({ assignment, result: evaluate(expr, assignment) })
  }
  return { variables: vars, rows }
}

/*─────────── معادلگی منطقی ───────────*/

export function areEquivalent(e1: LogicExpr, e2: LogicExpr): boolean {
  const vars = [...new Set([...getVariables(e1), ...getVariables(e2)])].sort()
  const n = vars.length
  for (let i = 0; i < (1 << n); i++) {
    const assignment: Record<string, boolean> = {}
    for (let j = 0; j < n; j++) assignment[vars[j]] = Boolean(i & (1 << (n - 1 - j)))
    if (evaluate(e1, assignment) !== evaluate(e2, assignment)) return false
  }
  return true
}

export function isTautology(expr: LogicExpr): boolean {
  const { rows } = truthTable(expr)
  return rows.every(r => r.result)
}

export function isContradiction(expr: LogicExpr): boolean {
  const { rows } = truthTable(expr)
  return rows.every(r => !r.result)
}

/*─────────── عملیات مجموعه‌ها ───────────*/

export type SetOp = 'union' | 'intersect' | 'difference' | 'complement' | 'subset' | 'element'

export type SetCalculation = {
  op: SetOp
  a: string[]
  b: string[]
  universe: string[]
  result: string[]
  explanation: string
}

export function setOperation(op: SetOp, a: string[], b: string[], universe: string[]): SetCalculation {
  const setA = new Set(a)
  const setB = new Set(b)
  let result: string[]
  let explanation: string

  switch (op) {
    case 'union':
      result = [...new Set([...a, ...b])].sort()
      explanation = 'همهٔ اعضای A یا B (A ∪ B)'
      break
    case 'intersect':
      result = a.filter(x => setB.has(x)).sort()
      explanation = 'اعضای مشترک A و B (A ∩ B)'
      break
    case 'difference':
      result = a.filter(x => !setB.has(x)).sort()
      explanation = 'اعضای A که در B نیستند (A \\ B)'
      break
    case 'complement':
      result = universe.filter(x => !setA.has(x)).sort()
      explanation = 'اعضای punched که در A نیستند (Aᶜ)'
      break
    case 'subset':
      result = [...setA].filter(x => setB.has(x))
      explanation = result.length === setA.size ? 'A زیرمجموعه B است (A ⊆ B)' : 'A زیرمجموعه B نیست'
      break
    case 'element':
      result = [setB.has(a[0] ?? '') ? a[0] : ''].filter(Boolean)
      explanation = setB.has(a[0] ?? '') ? `${a[0]} عضو B است` : `${a[0]} عضو B نیست`
      break
  }
  return { op, a, b, universe, result, explanation }
}

/*─────────── نمادها برای نمایش ───────────*/

export const LOGIC_SYMBOLS: Record<string, string> = {
  'and': '∧',
  'or': '∨',
  'not': '¬',
  'implies': '→',
  'iff': '↔',
}

export function exprToString(expr: LogicExpr): string {
  switch (expr.type) {
    case 'var': return expr.name
    case 'const': return expr.value ? 'درست' : 'غلط'
    case 'not': return `¬(${exprToString(expr.operand)})`
    case 'and': return `(${exprToString(expr.left)} ∧ ${exprToString(expr.right)})`
    case 'or': return `(${exprToString(expr.left)} ∨ ${exprToString(expr.right)})`
    case 'implies': return `(${exprToString(expr.left)} → ${exprToString(expr.right)})`
    case 'iff': return `(${exprToString(expr.left)} ↔ ${exprToString(expr.right)})`
  }
}

export const SAMPLE_EXPRESSIONS = [
  { label: 'p ∧ q', expr: 'p ∧ q' },
  { label: 'p ∨ ¬p (قاعدهٔ خارجِ intermediates)', expr: 'p ∨ ¬p' },
  { label: 'p → q معادل ¬p ∨ q', expr: 'p → q' },
  { label: '(p → q) ∧ (q → r) ⇒ (p → r)', expr: '((p → q) ∧ (q → r)) → (p → r)' },
  { label: 'د مورگان: ¬(p ∧ q) ⇔ ¬p ∨ ¬q', expr: '¬(p ∧ q) ↔ (¬p ∨ ¬q)' },
]