// Presentation only. The engine still receives its original strings and answer data.
export type MathLine = { text: string; kind?: 'formula' | 'ask' };

export function questionLayout(prompt: string): MathLine[] {
  const fourier = prompt.match(/^(The Fourier series of f\(x\) = x on \(−π, π\) is) .+\. (Find b_\d+\.)$/);
  if (fourier) return [
    { text: `${fourier[1]}:` },
    { text: '@(a_0|2) + @sum(n = 1|∞) @keep([a_n cos(nx)) @keep(+ b_n sin(nx)]).', kind: 'formula' },
    { text: fourier[2], kind: 'ask' },
  ];
  const simultaneous = prompt.match(/^(Solve the simultaneous equations:) (.+) and (.+)\.$/);
  if (simultaneous) return [{ text: simultaneous[1] }, { text: simultaneous[2], kind: 'formula' }, { text: simultaneous[3] + '.', kind: 'formula' }];

  const definition = prompt.match(/^(.+?)\. ((?:Find|What is|How many) .+[?.])$/);
  if (definition && /@|[=^≡≤≥⇔²³]|\b\([−\dπ]/.test(definition[1])) {
    return [{ text: definition[1] + '.' }, { text: definition[2], kind: 'ask' }];
  }
  // Function-heavy notation benefits from a separate line. Keep ordinary short
  // mental-arithmetic questions and prose in the original reading flow.
  const symbolic = prompt.match(/^((?:Find the interval of convergence of|Work out|Evaluate|Solve|Expand and simplify|Expand|Simplify|Factor fully|Factor|Find) )(.+)$/);
  if (symbolic && /^(?:@(?:int|lim|sum|mat|det)\(|∫ |\S+\s[+−×·÷=<>≤≥]\s)/.test(symbolic[2]) &&
      !/\b(?:where|when|from|of|for|as|with|in the|and|or)\b/.test(symbolic[2]) &&
      (symbolic[2].length > 19 || /@(?:int|lim|sum|mat|det)\(/.test(symbolic[2]))) {
    return [{ text: symbolic[1].trimEnd() }, { text: symbolic[2], kind: 'formula' }];
  }
  return [{ text: prompt }];
}

export function stepLayout(text: string): MathLine[] {
  if (text === 'bₙ = (1/π) ∫ x sin(nx) dx. Integrate by parts.') return [
    { text: 'Start with the sine coefficient:' },
    { text: 'b_n = @(1|π) @int(−π|π) x sin(nx) dx.', kind: 'formula' },
    { text: 'Integrate by parts.' },
  ];
  if (text === 'bₙ = 2(−1)^(n+1)/n.') return [{ text: 'b_n = @(2(−1)^(n + 1)|n).', kind: 'formula' }];
  if (text.startsWith('On the interval -π to π, the formulas are a_n')) return [
    { text: 'On the interval (−π, π), use cosine for a_n and sine for b_n:' },
    { text: 'a_n = @(1|π) @int(−π|π) f(x) cos(nx) dx', kind: 'formula' },
    { text: 'b_n = @(1|π) @int(−π|π) f(x) sin(nx) dx', kind: 'formula' },
  ];
  // Preserve the structure of worked steps: their operation first, then the line of maths.
  const split = text.match(/^([^:]{2,60}:) (.+)$/);
  if (split && /[=≈≡≤≥→]|@(?:mat|det|int|sum|lim)\(/.test(split[2]) &&
      (split[2].length > 19 || /@(?:mat|det|int|sum|lim)\(/.test(split[2])) &&
      /^(?:[\d(\[−+@=∫]|[\p{L}](?:[\s_^′″]|\())/u.test(split[2])) {
    return [{ text: split[1] }, { text: split[2], kind: 'formula' }];
  }
  return [{ text, kind: /^=\s/.test(text) ? 'formula' : undefined }];
}
