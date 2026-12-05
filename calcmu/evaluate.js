export class CalcError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

const TOKEN = /\s*(?:(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|(\S))/y;

export function createEvaluator({ aliases, constants, functions, limits }) {
  const constantValue = new Map(constants.map((item) => [item.id, Math[item.math]]));
  const functionOf = new Map(functions.map((item) => [item.id, item]));

  const tokenize = (text) => {
    const spaced = [...text].map((character) => (aliases[character] === undefined ? character : ` ${aliases[character]} `)).join("");
    const tokens = [];
    TOKEN.lastIndex = 0;
    while (TOKEN.lastIndex < spaced.length) {
      const start = TOKEN.lastIndex;
      const match = TOKEN.exec(spaced);
      if (!match) {
        if (!spaced.slice(start).trim()) break;
        throw new CalcError("syntax");
      }
      if (match[1] !== undefined) tokens.push({ type: "number", value: Number(match[1]) });
      else if (match[2] !== undefined) tokens.push({ type: "name", value: match[2].toLowerCase() });
      else tokens.push({ type: "symbol", value: match[3] });
    }
    return tokens;
  };

  const factorial = (value) => {
    if (!Number.isInteger(value) || value < 0 || value > limits.factorialMax) throw new CalcError("domain");
    let product = 1;
    for (let index = 2; index <= value; index++) product *= index;
    return product;
  };

  return function evaluate(text, { radians = 1, ans = 0 } = {}) {
    const tokens = tokenize(text);
    if (!tokens.length) return null;
    let position = 0;
    const peek = () => tokens[position];
    const isSymbol = (token, ...symbols) => token?.type === "symbol" && symbols.includes(token.value);
    const closeParenthesis = () => {
      if (isSymbol(peek(), ")")) position++;
      else if (peek()) throw new CalcError("syntax");
    };

    const expression = () => {
      let value = term();
      while (isSymbol(peek(), "+", "-")) value = tokens[position++].value === "+" ? value + term() : value - term();
      return value;
    };

    const term = () => {
      let value = unary();
      for (;;) {
        const token = peek();
        if (isSymbol(token, "*")) {
          position++;
          value *= unary();
        } else if (isSymbol(token, "/")) {
          position++;
          const divisor = unary();
          if (divisor === 0) throw new CalcError("divide");
          value /= divisor;
        } else if (token && (token.type !== "symbol" || token.value === "(")) value *= unary();
        else return value;
      }
    };

    const unary = () => {
      if (isSymbol(peek(), "-")) {
        position++;
        return -unary();
      }
      if (isSymbol(peek(), "+")) {
        position++;
        return unary();
      }
      return power();
    };

    const power = () => {
      const base = postfix();
      if (!isSymbol(peek(), "^")) return base;
      position++;
      return base ** unary();
    };

    const postfix = () => {
      let value = primary();
      while (isSymbol(peek(), "!", "%")) value = tokens[position++].value === "!" ? factorial(value) : value / 100;
      return value;
    };

    const primary = () => {
      const token = tokens[position++];
      if (!token) throw new CalcError("syntax");
      if (token.type === "number") return token.value;
      if (isSymbol(token, "(")) {
        const value = expression();
        closeParenthesis();
        return value;
      }
      if (token.type !== "name") throw new CalcError("syntax");
      if (token.value === "ans") return ans;
      if (constantValue.has(token.value)) return constantValue.get(token.value);
      const definition = functionOf.get(token.value);
      if (!definition || !isSymbol(peek(), "(")) throw new CalcError("syntax");
      position++;
      const input = expression();
      closeParenthesis();
      const result = Math[definition.math](definition.angle === "in" ? input * radians : input);
      return definition.angle === "out" ? result / radians : result;
    };

    const value = expression();
    if (position < tokens.length) throw new CalcError("syntax");
    if (Number.isNaN(value)) throw new CalcError("domain");
    if (!Number.isFinite(value)) throw new CalcError("big");
    return Math.abs(value) < limits.zeroBelow ? 0 : value;
  };
}
