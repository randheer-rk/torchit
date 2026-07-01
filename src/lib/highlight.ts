
export type TokenType =
  | 'kw'
  | 'str'
  | 'num'
  | 'com'
  | 'fn'
  | 'builtin'
  | 'decorator'
  | 'plain'

export interface Token {
  value: string
  type: TokenType
}

const PY_KEYWORDS = new Set([
  'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not',
  'and', 'or', 'is', 'import', 'from', 'as', 'with', 'try', 'except', 'finally',
  'raise', 'yield', 'lambda', 'None', 'True', 'False', 'pass', 'break', 'continue',
  'global', 'nonlocal', 'assert', 'del', 'async', 'await', 'self',
])

const PY_BUILTINS = new Set([
  'print', 'len', 'range', 'enumerate', 'zip', 'int', 'float', 'str', 'list',
  'dict', 'tuple', 'set', 'bool', 'super', 'isinstance', 'sum', 'min', 'max',
  'abs', 'open', 'map', 'filter', 'sorted', 'torch', 'nn', 'np',
])

const PY_SCANNER =
  /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?''')|(?:[rfb]{0,2})("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(@[A-Za-z_][\w.]*)|(\b\d[\d_]*\.?\d*(?:e[-+]?\d+)?\b)|([A-Za-z_]\w*)/gi

export function tokenize(code: string, lang: string = 'python'): Token[] {
  if (lang !== 'python') {
    const out: Token[] = []
    for (const line of code.split(/(\n)/)) {
      if (line.startsWith('#') || line.startsWith('$')) out.push({ value: line, type: 'com' })
      else out.push({ value: line, type: 'plain' })
    }
    return out
  }

  const tokens: Token[] = []
  let last = 0
  let m: RegExpExecArray | null
  PY_SCANNER.lastIndex = 0
  while ((m = PY_SCANNER.exec(code)) !== null) {
    if (m.index > last) tokens.push({ value: code.slice(last, m.index), type: 'plain' })
    const [full, comment, triple, string, decorator, num, ident] = m
    if (comment) tokens.push({ value: full, type: 'com' })
    else if (triple) tokens.push({ value: full, type: 'str' })
    else if (string) tokens.push({ value: full, type: 'str' })
    else if (decorator) tokens.push({ value: full, type: 'decorator' })
    else if (num) tokens.push({ value: full, type: 'num' })
    else if (ident) {
      if (PY_KEYWORDS.has(ident)) tokens.push({ value: ident, type: 'kw' })
      else if (PY_BUILTINS.has(ident)) tokens.push({ value: ident, type: 'builtin' })
      else {
        const after = code.slice(m.index + full.length).match(/^\s*\(/)
        tokens.push({ value: ident, type: after ? 'fn' : 'plain' })
      }
    }
    last = m.index + full.length
  }
  if (last < code.length) tokens.push({ value: code.slice(last), type: 'plain' })
  return tokens
}

export const tokenClass: Record<TokenType, string> = {
  kw: 'tok-kw',
  str: 'tok-str',
  num: 'tok-num',
  com: 'tok-com',
  fn: 'tok-fn',
  builtin: 'tok-builtin',
  decorator: 'tok-decorator',
  plain: '',
}
