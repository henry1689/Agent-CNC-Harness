# v0.1.0-harness

## Summary

This release marks the first internal stable checkpoint of Agent CNC Harness.

It covers the R1-R18 harness work and completes the R19 release-candidate verification flow, including local verification, GitHub main synchronization, and clean-directory fresh checkout verification.

## Verification

```
TypeScript: PASS
Agent CNC tests: 202/202 PASS (14 test files)
CLI doctor: PASS
CLI scan smoke: PASS
CLI guard smoke: PASS
Secrets check: PASS
Working tree clean: PASS
Clean directory fresh checkout: PASS
```

## Highlights

- CLI harness testability completed through R18
- Full coverage for Agent CNC CLI command paths (5/5 subcommands)
- Command runner injection (`runTypeCheck` / `runVitest`)
- Git changed-files provider injection (`getChangedFiles` / `getChangedFilesSince`)
- cwd-aware git environment checks (`isGitRepo` / `isGitAvailable`)
- Guard meter result injection (`runMeters`)
- Split CLI command tests by subcommand (`cli-commands/validate|scan|guard|report|doctor.test.ts`)
- Fresh checkout reproducibility verified

## Status

This is an internal stable checkpoint, not a public production release.

It is suitable for:

- Real project validation
- Internal harness testing
- Future CI integration
- Continued iteration

## Remaining Risks

- `cmdReport` JSON parse errors do not yet have friendly try/catch handling
- CI workflow is not yet added
- `better-sqlite3` is optional — uuid-meter gracefully degrades when unavailable

## Next

- R20: Friendlier `cmdReport` JSON parse error handling
- GitHub Actions CI workflow
- Real-world project validation
