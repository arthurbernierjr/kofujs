# Kofu production rehearsal

## Run it locally

Use the [workspace setup](README.md) with Chromium and the npm registry available. The [MambaScript runner](server/deployment/run.mamba) also needs OpenSSL, an NGINX binary with TLS support and a standalone MongoDB server executable. Set `KOFU_NGINX` or `KOFU_MONGOD` when the corresponding executable is outside PATH. Run from the repository root.

```sh
npm --prefix packages run audit
npm --prefix packages run deployment
```

The default is 120 seconds. Set `KOFU_LOAD_SECONDS` to an integer between 10 and 3600. A short run is useful for troubleshooting. The runner creates its own loopback listeners, fresh signing key, temporary certificate, workers and data directory. It cannot target an existing database or a remote URL. It terminates the processes it launched and removes its temporary files on exit through the normal cleanup path.

For the full review, configure the [acceptance fixtures](COMPATIBILITY.md#run-the-checks) and run `npm --prefix packages run production:check`. This runs the dependency audit, full release suite and isolated rehearsal against the resulting packages. A failure stops the command. Inspect the exit status before using the last successful summary at `packages/dist/deployment.json`. No command publishes or deploys a release.

## What the rehearsal checks

1. **Package and build.** Verify the local preview digests. Install the framework in a clean copy of the full Todo project, then run its production build.
2. **Stage a runtime.** Copy only the server bundle, asset manifest, client script and stylesheet. Pin Express and the MongoDB driver to the tested versions. Require every external package integrity hash to match the build inventory. Install with `npm ci` and scripts disabled. Validate the tree and run the production npm audit. The server uses the compiled code without the framework toolchain installed.
3. **Serve through HTTPS.** Use a temporary NGINX instance and two Node workers sharing a database and signing key. The HTTP client trusts the test certificate. Chromium uses a temporary public key exception in its isolated browser. Verify secure cookie attributes, private file exclusions and Todo creation, toggling and reload in the browser.
4. **Exercise signed sessions.** Each of eight users owns a single task. The [load driver](server/deployment/traffic.mamba) alternates HTML and action reads with versioned writes. Each user waits 40 ms after a request. Assert the full task and revision on every response, including the HTML transfer. A response with the wrong user's data fails even if its status is 200.
5. **Replace a worker during traffic.** Leave the [proxy](server/deployment/proxy.mamba) running. Terminate one Node worker, require a successful alternate connection, start a replacement and wait for successful traffic on both workers. The test uses fresh upstream connections and does not enable replay of non-idempotent requests. Reloading the proxy itself under traffic remains a separate deployment concern.
6. **Recover from database loss.** After the timed workload, verify a stale write returns 409. Stop the disposable database. Both readiness responses must return 503 while the process remains live. A write must fail with only a generic error. Restart the same data directory, verify every session, issue a new write per user, compare each rendered page and repeat the browser journey.

## Local rehearsal results

The three-minute run used two Node workers behind one NGINX TLS listener and a standalone MongoDB process. The test validated **32,869 responses** in 180.01 seconds at 182.6 requests per second. The acceptance suite ran alongside part of this rehearsal.

| Operation | Requests | Median ms | p95 ms |
| --- | ---: | ---: | ---: |
| Render signed viewer page | 13,147 | 3.67 | 6.82 |
| Read tasks | 13,148 | 3.23 | 6.31 |
| Toggle with revision check | 6,574 | 3.34 | 6.50 |

One worker shut down cleanly during the workload. The proxy switched to the other worker and subsequently sent successful traffic to both. All eight users retained their task and revision. After stopping the database, the runner verified the expected failed write separately from the timed workload. Database startup through successful readiness, reads, writes and rendered state verification for all users took 0.56 seconds. The browser journey passed again afterward.

The surviving worker used 80.8 MiB of resident memory at the first sample, peaked at 197.0 MiB in the samples and ended at 195.8 MiB.

A separate 100-second diagnostic run completed 17,839 requests and repeated both recovery checks. The surviving worker's heap after forced collection measured 17.6 MiB at ten seconds and 18.0 MiB at 100 seconds. Resident memory after collection stayed between 133 and 134 MiB from 60 through 100 seconds. Repeat with a longer workload before drawing conclusions about memory growth.

## Interpreting results

For a separate diagnostic run, set `KOFU_HEAP_CHECK=1`. A temporary preload in the surviving test worker requests garbage collection twice every ten seconds and logs resident, heap and external byte counts. It does not open a debugging port. The summary goes to `packages/dist/deployment-diagnostic.json`. Keep these measurements separate from timings collected without forced garbage collection.

This is a paced functional load test. Timings cover local HTTPS plus client-side response validation. It does not measure saturation throughput. On Linux the runner samples the surviving worker's resident memory every five seconds. A few minutes of samples cannot establish long-term memory stability.

The rehearsal uses a shared durable Todo store. The [99 project examples](examples/projects/README.md) and both Goat Cafe clients have separate acceptance checks. Process-local examples remain single-worker teaching applications. Long-lived connections, a hosted certificate, external load balancers, replica elections, restoring from backup and rollback across different schema versions need separate validation in the target environment.

## Dependency scope

Run `npm --prefix packages run audit` from the repository root. It checks the shared pnpm lock and the five npm locks for the original demo, core, server, documentation and editor. Development tools are included. Audit Goat Cafe separately in its own checkout. A development dependency can still reach a bundled browser client, so the Goat Cafe tests also check the Kofu bundle for React and React Router.

The server's coverage tool uses `test-exclude` to select files. Keep the `glob` and `minimatch` overrides aligned in `server/package.json` and `pnpm-workspace.yaml` until the upstream ranges include the fixes. When changing either lock, run `npm --prefix packages run coverage:runtime` and check that the report still includes core, router, server and view.

Keep a tested artifact and its exact lock together when promoting a build. Verify the new worker directly before sending it traffic. Keep the previous compatible artifact available until application checks, including an authenticated write and reload, succeed. If a mutation's response is lost, check the stored revision before retrying.
