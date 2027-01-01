# Fairness and repair policies

`explore.strong` searches a finite pending-state graph for a cycle
compatible with strong fairness on one selected action. The search
distinguishes a cycle with no enabling state, an enabled action that
never fires and a cycle that takes the action. Weak fairness remains
available through `exhaust`. Both report exhausted budgets as inconclusive.
`refinement` checks a nonempty sequential trace of concrete observations,
including projected before/after state, against a reference specification.
It requires at least one visible transition. Silent steps must stutter.

`qa --verify-repair` accepts the existing schema 1 or a schema 2 wrapper.
See [the executable example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step43.py). Supply the schema 1
`policy`, 1–15 `additional` changes with individual mutation thresholds
and 1–32 `providers` with distinct names and pinned receipt paths.
Require a nonzero proof floor and baseline mutation budget. The candidate
digest in a campaign result binds the loaded source snapshot. A receipt
must describe the same candidate and provider, declare completion and
contain positive passes with zero failures and skips. Recheck pins after
running all six gates and mutations. Keep the policy digest outside the
editable worktree. The reviewer must obtain and approve provider results
independently. Digests cannot establish who ran a provider.

The public-in-repo fixtures are controlled regression cases. No external
reviewer has supplied a blinded campaign. The measured false acceptance
and rejection counts apply only to the nine cases in this script.
