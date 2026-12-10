export const REQUIRED: Record<string, string[]> = {
  "addsub": [],
  "mult": [
    "addsub"
  ],
  "divi": [
    "mult"
  ],
  "negs": [
    "addsub",
    "mult"
  ],
  "powers": [
    "mult",
    "divi"
  ],
  "bidmas": [
    "powers",
    "negs",
    "divi"
  ],
  "hcflcm": [
    "divi"
  ],
  "fof": [
    "divi"
  ],
  "fsimp": [
    "fof",
    "divi"
  ],
  "fdp": [
    "fof"
  ],
  "fadd": [
    "fsimp",
    "hcflcm"
  ],
  "fmul": [
    "fsimp"
  ],
  "perc": [
    "fdp"
  ],
  "stdform": [
    "fdp",
    "powers"
  ],
  "ratio": [
    "fof",
    "fsimp"
  ],
  "pchg": [
    "perc",
    "ratio"
  ],
  "speed": [
    "fof",
    "fdp",
    "ratio"
  ],
  "subst": [
    "bidmas"
  ],
  "simplify": [
    "negs",
    "divi",
    "powers"
  ],
  "expand": [
    "simplify"
  ],
  "linear": [
    "simplify",
    "divi"
  ],
  "factorise": [
    "expand",
    "hcflcm"
  ],
  "quad": [
    "factorise",
    "linear"
  ],
  "simult": [
    "linear",
    "subst"
  ],
  "rearr": [
    "linear",
    "powers"
  ],
  "ineq": [
    "linear"
  ],
  "seq": [
    "subst",
    "simplify"
  ],
  "perim": [
    "mult",
    "fof"
  ],
  "angles": [
    "mult"
  ],
  "circle": [
    "perim",
    "powers"
  ],
  "pyth": [
    "angles",
    "powers",
    "linear"
  ],
  "trig": [
    "pyth",
    "rearr"
  ],
  "vol": [
    "perim"
  ],
  "plotpts": [
    "negs"
  ],
  "plotline": [
    "plotpts",
    "subst"
  ],
  "gradient": [
    "plotline",
    "fsimp"
  ],
  "plotroots": [
    "quad",
    "plotpts"
  ],
  "plotint": [
    "plotroots",
    "plotline",
    "simult"
  ],
  "average": [
    "divi",
    "fdp"
  ],
  "bars": [
    "negs"
  ],
  "prob": [
    "fof",
    "fsimp"
  ],
  "counting": [
    "mult"
  ],
  "surds": [
    "powers",
    "hcflcm",
    "simplify"
  ],
  "logs": [
    "powers",
    "fdp"
  ],
  "diff": [
    "gradient",
    "expand",
    "powers"
  ],
  "integ": [
    "diff",
    "fmul"
  ],
  "trigv": [
    "trig",
    "fsimp"
  ],
  "det": [
    "subst",
    "negs",
    "divi"
  ],
  "matmul": [
    "subst",
    "negs",
    "divi"
  ],
  "matinv": [
    "det",
    "matmul",
    "fmul"
  ],
  "vec": [
    "pyth"
  ],
  "proj": [
    "vec",
    "fmul"
  ],
  "eigen": [
    "det",
    "quad",
    "matmul"
  ],
  "rank": [
    "matmul",
    "simult",
    "fmul"
  ],
  "partial": [
    "diff",
    "subst"
  ],
  "dirder": [
    "partial",
    "vec"
  ],
  "critpt": [
    "partial",
    "simult"
  ],
  "classify": [
    "critpt",
    "det"
  ],
  "snf": [
    "det",
    "hcflcm"
  ],
  "limits": [
    "diff",
    "factorise",
    "trigv",
    "logs",
    "integ"
  ],
  "series": [
    "seq",
    "limits",
    "fadd",
    "fmul"
  ],
  "cplx": [
    "expand",
    "pyth"
  ],
  "carg": [
    "cplx",
    "trigv",
    "plotpts"
  ],
  "dint": [
    "integ"
  ],
  "dblint": [
    "dint",
    "partial"
  ],
  "taylor": [
    "diff",
    "series",
    "trigv",
    "logs",
    "integ",
    "counting"
  ],
  "ode": [
    "logs",
    "integ",
    "quad",
    "simult"
  ],
  "convint": [
    "series",
    "ineq"
  ],
  "improper": [
    "dint",
    "logs",
    "limits"
  ],
  "laplace": [
    "improper"
  ],
  "fourier": [
    "dint",
    "logs",
    "trigv"
  ],
  "residue": [
    "limits",
    "cplx",
    "fmul"
  ],
  "modpow": [
    "divi",
    "powers"
  ],
  "modinv": [
    "divi",
    "hcflcm"
  ],
  "totient": [
    "hcflcm",
    "powers"
  ],
  "crt": [
    "divi",
    "hcflcm"
  ],
  "quadres": [
    "modpow"
  ],
  "zorder": [
    "totient",
    "divi"
  ],
  "permord": [
    "counting",
    "hcflcm"
  ],
  "dihedral": [
    "divi",
    "counting",
    "permord",
    "angles"
  ],
  "grporder": [
    "det",
    "modinv",
    "counting"
  ],
  "abgroups": [
    "divi",
    "counting",
    "hcflcm",
    "powers"
  ],
  "stars": [
    "counting"
  ],
  "derange": [
    "counting"
  ],
  "stirling": [
    "counting"
  ],
  "necklace": [
    "permord",
    "powers",
    "hcflcm"
  ],
  "logic": [
    "counting"
  ],
  "bayes": [
    "prob",
    "fmul",
    "perc",
    "fadd"
  ],
  "expvar": [
    "prob",
    "fmul",
    "average",
    "powers",
    "fadd"
  ],
  "markov": [
    "prob",
    "linear",
    "fdp"
  ],
  "betti": [
    "addsub"
  ],
  "euler": [
    "perim",
    "linear"
  ]
};
