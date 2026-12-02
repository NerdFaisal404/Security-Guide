/**
 * A toy evaluator for the WHERE clause of the SQL injection lab. It runs in
 * the browser against an in-memory array; there is no database anywhere.
 * It understands just enough SQL for the lab to behave like the real thing:
 * quoted strings, numbers, column names, =, !=, AND, OR, NOT, brackets and
 * "--" comments.
 */

export type Row = Record<string, string>;

type Token =
  | { type: "string"; value: string }
  | { type: "number"; value: number }
  | { type: "ident"; value: string }
  | { type: "op"; value: "=" | "!=" | "(" | ")" }
  | { type: "kw"; value: "AND" | "OR" | "NOT" | "TRUE" | "FALSE" };

type Value = string | number | boolean;

export class SqlError extends Error {}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      i++;
    } else if (source.startsWith("--", i) || ch === "#" || ch === ";") {
      break;
    } else if (ch === "'") {
      let value = "";
      i++;
      for (;;) {
        if (i >= source.length) throw new SqlError("unterminated quoted string");
        if (source[i] === "'") {
          if (source[i + 1] === "'") {
            value += "'";
            i += 2;
            continue;
          }
          i++;
          break;
        }
        value += source[i++];
      }
      tokens.push({ type: "string", value });
    } else if (/\d/.test(ch)) {
      const match = /^\d+/.exec(source.slice(i))!;
      tokens.push({ type: "number", value: Number(match[0]) });
      i += match[0].length;
    } else if (/[A-Za-z_]/.test(ch)) {
      const match = /^[A-Za-z_][A-Za-z0-9_]*/.exec(source.slice(i))!;
      const upper = match[0].toUpperCase();
      if (upper === "AND" || upper === "OR" || upper === "NOT" || upper === "TRUE" || upper === "FALSE") {
        tokens.push({ type: "kw", value: upper });
      } else {
        tokens.push({ type: "ident", value: match[0].toLowerCase() });
      }
      i += match[0].length;
    } else if (ch === "=" || ch === "(" || ch === ")") {
      tokens.push({ type: "op", value: ch });
      i++;
    } else if (source.startsWith("!=", i) || source.startsWith("<>", i)) {
      tokens.push({ type: "op", value: "!=" });
      i += 2;
    } else {
      throw new SqlError(`syntax error near "${source.slice(i, i + 12)}"`);
    }
  }
  return tokens;
}

function truthy(value: Value): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  const asNumber = Number(value);
  return !Number.isNaN(asNumber) && asNumber !== 0;
}

function evaluate(tokens: Token[], row: Row): boolean {
  let position = 0;
  const peek = () => tokens[position];
  const isKeyword = (word: string) => peek()?.type === "kw" && peek().value === word;
  const isOp = (op: string) => peek()?.type === "op" && peek().value === op;

  function primary(): Value {
    const token = tokens[position++];
    if (!token) throw new SqlError("unexpected end of query");
    if (token.type === "string" || token.type === "number") return token.value;
    if (token.type === "kw" && (token.value === "TRUE" || token.value === "FALSE")) {
      return token.value === "TRUE";
    }
    if (token.type === "ident") {
      if (!(token.value in row)) throw new SqlError(`unknown column "${token.value}"`);
      return row[token.value];
    }
    if (token.type === "op" && token.value === "(") {
      const inner = or();
      if (!isOp(")")) throw new SqlError("missing closing bracket");
      position++;
      return inner;
    }
    throw new SqlError(`syntax error near "${token.value}"`);
  }

  function comparison(): Value {
    const left = primary();
    if (isOp("=") || isOp("!=")) {
      const negate = tokens[position++].value === "!=";
      const right = primary();
      const equal = String(left) === String(right);
      return negate ? !equal : equal;
    }
    return left;
  }

  function not(): Value {
    if (isKeyword("NOT")) {
      position++;
      return !truthy(not());
    }
    return comparison();
  }

  function and(): Value {
    let left = not();
    while (isKeyword("AND")) {
      position++;
      const right = not();
      left = truthy(left) && truthy(right);
    }
    return left;
  }

  function or(): Value {
    let left = and();
    while (isKeyword("OR")) {
      position++;
      const right = and();
      left = truthy(left) || truthy(right);
    }
    return left;
  }

  const result = or();
  if (position < tokens.length) {
    const extra = tokens[position];
    throw new SqlError(`syntax error near "${extra.value}"`);
  }
  return truthy(result);
}

/** Rows for which the WHERE clause is true. Throws SqlError on bad syntax. */
export function selectWhere(rows: Row[], where: string): Row[] {
  const tokens = tokenize(where);
  if (tokens.length === 0) throw new SqlError("unexpected end of query");
  return rows.filter((row) => evaluate(tokens, row));
}
