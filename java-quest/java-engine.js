/**
 * JavaQuest Sandboxed Java-to-JS Engine
 * Supports Beginner -> Pro Java syntax:
 * - Primitives (int, double, boolean, char, String, var)
 * - Arrays (int[], String[], new int[n], {1,2,3})
 * - Control flow (if/else, for, enhanced for-each, while, do-while, switch, try/catch)
 * - Methods & Recursion
 * - Classes, Constructors, Fields, Inheritance (extends)
 * - ArrayList<T>, HashMap<K,V>, List.of(...)
 * - Java Streams (.stream().filter(...).map(...).toList(), .count(), .reduce())
 * - Infinite-loop protection & friendly Java compiler diagnostics
 */
(function (global) {
  'use strict';

  const JAVA_TYPES = [
    'int', 'double', 'float', 'long', 'short', 'byte', 'boolean', 'char', 'String', 'var', 'void'
  ];

  // Runtime Java-compatible helpers
  class JavaList extends Array {
    add(val) { this.push(val); return true; }
    get(i) {
      if (i < 0 || i >= this.length) throw new Error(`IndexOutOfBoundsException: Index ${i} out of bounds for length ${this.length}`);
      return this[i];
    }
    set(i, val) { this[i] = val; return val; }
    size() { return this.length; }
    isEmpty() { return this.length === 0; }
    contains(val) { return this.includes(val); }
    remove(i) { return this.splice(i, 1)[0]; }
    stream() { return new JavaStream(this); }
    static of(...items) { return new JavaList(...items); }
  }

  class JavaStream {
    constructor(arr) { this._arr = Array.from(arr); }
    filter(fn) { return new JavaStream(this._arr.filter(fn)); }
    map(fn) { return new JavaStream(this._arr.map(fn)); }
    sorted(fn) {
      const copy = [...this._arr];
      copy.sort(fn || ((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
      return new JavaStream(copy);
    }
    distinct() { return new JavaStream([...new Set(this._arr)]); }
    limit(n) { return new JavaStream(this._arr.slice(0, n)); }
    toList() { return new JavaList(...this._arr); }
    count() { return this._arr.length; }
    forEach(fn) { this._arr.forEach(fn); }
    reduce(init, fn) { return this._arr.reduce(fn, init); }
  }

  class JavaMap {
    constructor() { this._map = new Map(); }
    put(k, v) { this._map.set(k, v); return v; }
    get(k) { return this._map.has(k) ? this._map.get(k) : null; }
    getOrDefault(k, def) { return this._map.has(k) ? this._map.get(k) : def; }
    containsKey(k) { return this._map.has(k); }
    remove(k) { return this._map.delete(k); }
    size() { return this._map.size; }
    isEmpty() { return this._map.size === 0; }
    keySet() { return new JavaList(...this._map.keys()); }
    values() { return new JavaList(...this._map.values()); }
  }

  const JavaArrays = {
    sort(arr) { arr.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)); },
    toString(arr) { return '[' + arr.join(', ') + ']'; },
    copyOf(arr, len) {
      const res = arr.slice(0, len);
      while (res.length < len) res.push(0);
      return res;
    }
  };

  const JavaCollections = {
    sort(list) { list.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)); },
    reverse(list) { list.reverse(); }
  };

  const JavaInteger = {
    parseInt(s) {
      const n = Number.parseInt(s, 10);
      if (Number.isNaN(n)) throw new Error(`NumberFormatException: For input string "${s}"`);
      return n;
    },
    MAX_VALUE: 2147483647,
    MIN_VALUE: -2147483648
  };

  // String & Array polyfill helpers inside sandbox
  function attachStringHelpers() {
    if (!String.prototype.equals) {
      Object.defineProperty(String.prototype, 'equals', {
        value: function (other) { return String(this) === String(other); },
        enumerable: false
      });
    }
    if (!String.prototype.equalsIgnoreCase) {
      Object.defineProperty(String.prototype, 'equalsIgnoreCase', {
        value: function (other) { return String(this).toLowerCase() === String(other).toLowerCase(); },
        enumerable: false
      });
    }
    if (!String.prototype.contains) {
      Object.defineProperty(String.prototype, 'contains', {
        value: function (sub) { return this.includes(sub); },
        enumerable: false
      });
    }
    if (!String.prototype.isEmpty) {
      Object.defineProperty(String.prototype, 'isEmpty', {
        value: function () { return this.length === 0; },
        enumerable: false
      });
    }
    if (!Array.prototype.stream) {
      Object.defineProperty(Array.prototype, 'stream', {
        value: function () { return new JavaStream(this); },
        enumerable: false
      });
    }
  }

  /**
   * Check balanced delimiters & missing semicolons
   */
  function validateSyntax(code) {
    const errors = [];
    const stack = [];
    let inStr = false;
    let strChar = '';
    let inLineComment = false;
    let inBlockComment = false;
    let line = 1;

    for (let i = 0; i < code.length; i++) {
      const ch = code[i];
      const next = code[i + 1];

      if (ch === '\n') {
        line++;
        inLineComment = false;
        continue;
      }
      if (inLineComment) continue;
      if (inBlockComment) {
        if (ch === '*' && next === '/') { inBlockComment = false; i++; }
        continue;
      }
      if (inStr) {
        if (ch === '\\') { i++; continue; }
        if (ch === strChar) inStr = false;
        continue;
      }
      if (ch === '/' && next === '/') { inLineComment = true; i++; continue; }
      if (ch === '/' && next === '*') { inBlockComment = true; i++; continue; }
      if (ch === '"' || ch === "'") { inStr = true; strChar = ch; continue; }

      if (ch === '{' || ch === '(' || ch === '[') {
        stack.push({ ch, line });
      } else if (ch === '}' || ch === ')' || ch === ']') {
        const expected = ch === '}' ? '{' : ch === ')' ? '(' : '[';
        const top = stack.pop();
        if (!top || top.ch !== expected) {
          errors.push(`Line ${line}: Unexpected '${ch}' — check your matching '${expected}'.`);
          return errors;
        }
      }
    }

    if (inStr) {
      errors.push(`Line ${line}: Unclosed string literal.`);
      return errors;
    }
    if (stack.length > 0) {
      const unclosed = stack[stack.length - 1];
      errors.push(`Line ${unclosed.line}: Unclosed '${unclosed.ch}' — missing closing bracket.`);
      return errors;
    }

    // Check missing semicolons on obvious single-line statements
    const lines = code.split('\n');
    let blockDepth = 0;
    for (let idx = 0; idx < lines.length; idx++) {
      const raw = lines[idx].replace(/\/\/.*$/, '').trim();
      if (!raw || raw.startsWith('/*') || raw.startsWith('*')) continue;
      const openParens = (raw.match(/\(/g) || []).length;
      const closeParens = (raw.match(/\)/g) || []).length;
      if (openParens !== closeParens) continue; // multi-line call

      const endsOk = /[;{},:]$/.test(raw);
      const isControl = /^(if|else|for|while|switch|try|catch|finally|class|public|private|protected|import|package|@)\b/.test(raw);
      const isMethodHeader = /\)\s*$/.test(raw) && /^(public|private|protected|static|void|int|double|boolean|String|char|var)\b/.test(raw);
      if (!endsOk && !isControl && !isMethodHeader && blockDepth >= 0) {
        // Check if next non-empty line starts with { or .
        const nextLine = (lines[idx + 1] || '').trim();
        if (!nextLine.startsWith('{') && !nextLine.startsWith('.')) {
          errors.push(`Line ${idx + 1}: Missing ';' at end of statement -> "${raw}"`);
          return errors;
        }
      }
      blockDepth += (raw.match(/\{/g) || []).length - (raw.match(/\}/g) || []).length;
    }

    return errors;
  }

  /**
   * Transpile Java-subset source to guarded JS
   */
  function transpileJava(source) {
    // Protect string literals
    const strings = [];
    let code = source.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
    code = code.replace(/\/\/[^\n]*/g, '');
    code = code.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (m) => {
      const id = `___STR_${strings.length}___`;
      strings.push(m);
      return id;
    });

    // Remove import / package declarations
    code = code.replace(/^\s*(?:import|package)\s+[^;]+;\s*$/gm, '');

    // Strip access modifiers (public, private, protected, final) outside class/method names
    code = code.replace(/\b(?:public|private|protected|final)\s+/g, '');

    // Convert ArrayList / List / HashMap instantiations
    code = code.replace(/new\s+ArrayList\s*<[^>]*>\s*\(\s*\)/g, 'new JavaList()');
    code = code.replace(/new\s+HashMap\s*<[^>]*>\s*\(\s*\)/g, 'new JavaMap()');
    code = code.replace(/\bList\.of\s*\(/g, 'JavaList.of(');

    // Convert new Type[size] -> new Array(size).fill(0/null)
    code = code.replace(/new\s+(int|double|float|long)\s*\[\s*([^\]]+)\s*\]/g, 'new Array($2).fill(0)');
    code = code.replace(/new\s+boolean\s*\[\s*([^\]]+)\s*\]/g, 'new Array($1).fill(false)');
    code = code.replace(/new\s+String\s*\[\s*([^\]]+)\s*\]/g, 'new Array($1).fill("")');

    // Convert array literal {1, 2, 3} when assigned (Type[] name = { ... })
    code = code.replace(/(?:(?:int|double|String|boolean|char)\s*\[\s*\]|var)\s+(\w+)\s*=\s*\{([^}]*)\}/g, 'let $1 = [$2]');

    // Convert enhanced for-each: for (Type item : collection)
    code = code.replace(/for\s*\(\s*(?:[\w<>[\]]+)\s+(\w+)\s*:\s*([^)]+)\)/g, 'for (let $1 of $2)');

    // Convert classic for-loop init: for (int i = 0; ...)
    code = code.replace(/for\s*\(\s*(?:int|double|long|var)\s+/g, 'for (let ');

    // Convert catch (Exception e) -> catch (e)
    code = code.replace(/catch\s*\(\s*[\w.]+\s+(\w+)\s*\)/g, 'catch ($1)');

    // Convert Java lambdas: (a, b) -> expr  or  x -> expr
    code = code.replace(/\(([^()]*)\)\s*->/g, '($1) =>');
    code = code.replace(/\b(\w+)\s*->/g, '($1) =>');

    // Convert .length() on strings to .length (keep .length on arrays)
    code = code.replace(/\.length\(\)/g, '.length');

    // Convert class definitions & constructors
    code = transformClasses(code);

    // Convert method declarations: static? ReturnType methodName(Type p1, Type p2) {
    code = code.replace(
      /(?:static\s+)?(?:void|int|double|float|long|boolean|char|String|var|[\w]+(?:<[^>]+>)?(?:\[\s*\])?)\s+(\w+)\s*\(([^)]*)\)\s*\{/g,
      (match, fnName, params) => {
        if (['if', 'for', 'while', 'switch', 'catch'].includes(fnName)) return match;
        const cleanParams = params
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => {
            const parts = p.split(/\s+/);
            return parts[parts.length - 1].replace(/\[\s*\]/, '');
          })
          .join(', ');
        return `function ${fnName}(${cleanParams}) {`;
      }
    );

    // Convert variable declarations: Type[]? name = expr; or Type<...> name = expr;
    const typePattern = `(?:${JAVA_TYPES.join('|')}|ArrayList|List|HashMap|Map)(?:\\s*<[^>]*>)?(?:\\s*\\[\\s*\\])?`;
    const varDeclRegex = new RegExp(`\\b(${typePattern})\\s+(\\w+)\\s*(=|;)`, 'g');
    code = code.replace(varDeclRegex, (m, type, name, tail) => {
      if (name === 'function' || name === 'class') return m;
      if (tail === ';') {
        const defVal = type.includes('int') || type.includes('double') ? '0' : type.includes('boolean') ? 'false' : 'null';
        return `let ${name} = ${defVal}; __trackVar("${name}", "${type.trim()}", ${name});`;
      }
      return `let ${name} =`;
    });

    // Handle custom class variable declarations: CyberBot bot = new CyberBot(...);
    code = code.replace(/\b([A-Z]\w*)\s+(\w+)\s*=\s*(new\s+[A-Z]\w*)/g, 'let $2 = $3');

    // Inject loop guard into while / for loops
    code = code.replace(/(while\s*\([^)]+\)\s*\{)/g, '$1 __tick();');
    code = code.replace(/(for\s*\([^)]+\)\s*\{)/g, '$1 __tick();');

    // Track top-level/local variable assignments for Memory Inspector
    code = code.replace(/\blet\s+(\w+)\s*=\s*([^;]+);/g, 'let $1 = $2; __trackVar("$1", "var", $1);');

    // Restore string literals
    code = code.replace(/___STR_(\d+)___/g, (_, idx) => strings[Number(idx)]);

    return code;
  }

  /**
   * Transform Java class blocks into JS classes
   */
  function transformClasses(code) {
    // Simple state machine to find `class Name (extends Base)? { ... }`
    const classHeader = /\bclass\s+(\w+)(?:\s+extends\s+(\w+))?\s*\{/g;
    let match;
    let result = code;
    const replacements = [];

    while ((match = classHeader.exec(code)) !== null) {
      const className = match[1];
      const baseClass = match[2] || '';
      const bodyStart = match.index + match[0].length;
      let depth = 1;
      let i = bodyStart;
      while (i < code.length && depth > 0) {
        if (code[i] === '{') depth++;
        else if (code[i] === '}') depth--;
        i++;
      }
      const body = code.slice(bodyStart, i - 1);
      const transformedBody = transformClassBody(className, body);
      const header = baseClass ? `class ${className} extends ${baseClass} {` : `class ${className} {`;
      replacements.push({
        start: match.index,
        end: i,
        text: `${header}\n${transformedBody}\n}`
      });
    }

    // Apply from end to start
    for (let k = replacements.length - 1; k >= 0; k--) {
      const r = replacements[k];
      result = result.slice(0, r.start) + r.text + result.slice(r.end);
    }
    return result;
  }

  function transformClassBody(className, body) {
    // Extract field declarations at top of class (outside methods)
    const fields = [];
    let out = '';
    let depth = 0;
    const lines = body.split('\n');

    for (const line of lines) {
      const trimmed = line.trim();
      const opens = (trimmed.match(/\{/g) || []).length;
      const closes = (trimmed.match(/\}/g) || []).length;

      if (depth === 0 && !trimmed.includes('(') && trimmed.endsWith(';')) {
        // Field declaration: int hp = 100; or String name;
        const fm = trimmed.match(/^(?:static\s+)?[\w<>[\]]+\s+(\w+)(?:\s*=\s*([^;]+))?;$/);
        if (fm) {
          fields.push({ name: fm[1], init: fm[2] || 'null' });
          continue;
        }
      }
      depth += opens - closes;
      out += line + '\n';
    }

    // Constructor: ClassName(Type a, Type b) {
    const ctorRegex = new RegExp(`\\b${className}\\s*\\(([^)]*)\\)\\s*\\{`);
    if (ctorRegex.test(out)) {
      out = out.replace(ctorRegex, (_, params) => {
        const cleanParams = params
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => p.split(/\s+/).pop())
          .join(', ');
        const fieldInits = fields.map((f) => `this.${f.name} = ${f.init};`).join(' ');
        return `constructor(${cleanParams}) { ${fieldInits}`;
      });
    } else if (fields.length > 0) {
      const fieldInits = fields.map((f) => `this.${f.name} = ${f.init};`).join(' ');
      out = `constructor() { ${fieldInits} }\n` + out;
    }

    // Methods inside class: (static)? ReturnType methodName(Type a) {
    out = out.replace(
      /(static\s+)?(?:void|int|double|float|long|boolean|char|String|var|[\w]+(?:<[^>]+>)?(?:\[\s*\])?)\s+(\w+)\s*\(([^)]*)\)\s*\{/g,
      (m, isStatic, fnName, params) => {
        if (['if', 'for', 'while', 'switch', 'catch', 'constructor'].includes(fnName)) return m;
        const cleanParams = params
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => p.split(/\s+/).pop().replace(/\[\s*\]/, ''))
          .join(', ');
        return `${isStatic ? 'static ' : ''}${fnName}(${cleanParams}) {`;
      }
    );

    return out;
  }

  /**
   * Execute Java code against a world API
   */
  function run(javaCode, worldApi = {}) {
    attachStringHelpers();
    const syntaxErrors = validateSyntax(javaCode);
    if (syntaxErrors.length > 0) {
      return {
        ok: false,
        errors: syntaxErrors,
        logs: [],
        vars: {},
        events: []
      };
    }

    const logs = [];
    const vars = {};
    let ticks = 0;
    const MAX_TICKS = 4000;

    const __tick = () => {
      ticks++;
      if (ticks > MAX_TICKS) {
        throw new Error('InfiniteLoopException: Execution exceeded 4,000 loop iterations.');
      }
    };

    const __trackVar = (name, type, val) => {
      if (typeof val === 'function') return;
      vars[name] = { type, value: formatVal(val) };
    };

    const System = {
      out: {
        println: (...args) => {
          const text = args.map((a) => formatVal(a)).join(' ');
          logs.push({ type: 'out', text });
          if (worldApi.onPrint) worldApi.onPrint(text);
        },
        print: (...args) => {
          const text = args.map((a) => formatVal(a)).join(' ');
          logs.push({ type: 'out', text });
          if (worldApi.onPrint) worldApi.onPrint(text);
        }
      }
    };

    let jsCode;
    try {
      jsCode = transpileJava(javaCode);
    } catch (e) {
      return {
        ok: false,
        errors: [`CompileError: ${e.message}`],
        logs,
        vars,
        events: []
      };
    }

    // Auto-call main() if user defined `void main(...)` or `class Main { ... main ... }`
    const hasMainClass = /\bclass\s+Main\b/.test(jsCode);
    const hasMainFn = /\bfunction\s+main\s*\(/.test(jsCode);
    let invocation = '';
    if (hasMainClass) {
      invocation = '\nif (typeof Main.main === "function") { Main.main([]); }';
    } else if (hasMainFn) {
      invocation = '\nmain([]);';
    }

    const envKeys = [
      'System', 'Math', 'JavaList', 'JavaMap', 'JavaArrays', 'Arrays',
      'JavaCollections', 'Collections', 'Integer', '__tick', '__trackVar',
      ...Object.keys(worldApi.globals || {})
    ];
    const envVals = [
      System, Math, JavaList, JavaMap, JavaArrays, JavaArrays,
      JavaCollections, JavaCollections, JavaInteger, __tick, __trackVar,
      ...Object.values(worldApi.globals || {})
    ];

    try {
      const runner = new Function(...envKeys, `${jsCode}\n${invocation}`);
      runner(...envVals);
      return { ok: true, errors: [], logs, vars, jsCode };
    } catch (err) {
      return {
        ok: false,
        errors: [`RuntimeException: ${err.message}`],
        logs,
        vars,
        jsCode
      };
    }
  }

  function formatVal(v) {
    if (v === null || v === undefined) return 'null';
    if (Array.isArray(v)) return '[' + v.map(formatVal).join(', ') + ']';
    if (v instanceof JavaMap) {
      const entries = [];
      v._map.forEach((val, key) => entries.push(`${key}=${formatVal(val)}`));
      return '{' + entries.join(', ') + '}';
    }
    if (typeof v === 'object') {
      try {
        return JSON.stringify(v);
      } catch {
        return String(v);
      }
    }
    return String(v);
  }

  global.JavaEngine = { run, transpileJava, validateSyntax };
})(window);
