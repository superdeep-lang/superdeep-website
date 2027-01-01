# Superdeep frontend

[Lexer](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/selfhost/lexer.sd) → [recursive descent parser](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/selfhost/parser.sd) → [formatter](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/selfhost/main.sd).
All three run in the generated native executable. The Rust bootstrap
compiler is needed to build it and serves as the independent parity oracle.

```sh
mkdir -p build
deep build selfhost/main.sd --release -o build/sdfmt
build/sdfmt std/fs.sd apps/sdeepdb/main.sd > build/formatted.txt
deep fmt --stdout std/fs.sd apps/sdeepdb/main.sd > build/bootstrap.txt
cmp build/formatted.txt build/bootstrap.txt
cargo test --offline --test language step19_selfhost_formatter_parity
```

Each argument names one module. Output is concatenated in argument order.
Comments, literal spellings and significant newlines survive. A second
tokenization checks for accidental token merges or newline changes.
The formatter leaves inputs untouched. On syntax errors it reports the file,
one-based line and column to stderr and exits nonzero. Earlier modules
may already have reached stdout.

The parser recognizes declarations, generics, methods, contracts, control
flow, lambdas, matches, async operations and precedence-based expressions.
The lexer stores 32-bit start and end offsets plus token kind, tag and
newline information. The parser owns the source once. Rendering appends
slices to a pre-reserved `std.bytes.Buf` and takes one final snapshot.
The frontend performs no type checking, import
resolution or verification. The corpus parity test covers valid modules.
The recognizer can accept some invalid programs, including inconsistent
generic parameters and invalid value branches. Use `deep check` for
bootstrap diagnostics.
