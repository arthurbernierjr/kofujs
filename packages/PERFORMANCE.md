# Kofu browser and server performance

## Run the checks

After [workspace setup](README.md), install Chromium with `pnpm --dir packages/server exec playwright install chromium` from the repository root. Run `npm --prefix packages run benchmark`. The [runner](server/bench/run.mamba) writes all browser samples to `packages/dist/benchmark.json`. The [CI job](../.github/workflows/kofu-benchmark.yml) runs the same command and retains the JSON artifact. Reference libraries are development dependencies only.

Run [release:check](COMPATIBILITY.md#run-the-checks) for browser budgets plus application checks with MongoDB, Goat Cafe and the course sources. Search the output for `SSR` and `Goat Cafe` to find application measurements. Use isolated databases and keep the machine idle for repeatable comparisons.

## Browser budgets

One local Linux run used Node v24.13.0, Chromium 159.0.8154.6, MambaScript 2.0.1 and esbuild 0.25.12. The two enforced limits come from the [Kofu framework goals](https://mambascript.org/ecosystem/kofujs/). These checks use decimal KB and apply the hydration threshold to p95.

| Check | Limit | Result |
| --- | ---: | ---: |
| Complete browser core, minified and gzipped | ≤ 15,000 bytes | 14,680 bytes |
| Hydrate 500 server-rendered elements | < 50 ms | 0.70 ms median, 1.10 ms p95 |

The size check bundles the entire browser core with its dependencies and all public exports, using gzip level 9. The previous CommonJS graph measured 19,725 bytes. A separate installation of the preview package measured 14,678 bytes with all 16 exports. The browser graph now uses ES modules. Internal operations on known arrays use array methods so an app includes the MambaScript standard library only when needed.

The [fixture](server/bench/view.mamba) contains a main element and 499 spans with text. Chromium must paint server content before the test injects the browser code. Timing starts after HTML parsing and initial layout, then includes reading the snapshot, starting the router and adopting the elements. All 500 must retain identity. The loader must never run. The measurement excludes fetching, parsing, script evaluation and paint. Complex forms, a full Todo list and devices with slower CPUs may take longer.

## Keyed list workloads

Each cell is **median / p95 in milliseconds**. The [MambaScript harness](server/bench/rows.mamba) runs three warmups and 20 measured iterations per implementation. It sorts the samples, averages the two middle values and uses nearest-rank p95. Measurements use a single headless browser in a fixed order with fresh containers. Small differences can be timing noise.

| Operation | Kofu | React 19.3.1 | Preact 10.29.8 | Lit 3.3.3 | Svelte 5.61.0 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Create 1,000 | 7.50 / 9.30 | 7.40 / 8.20 | 6.95 / 7.40 | 7.40 / 9.60 | 8.40 / 9.40 |
| Update every tenth | 1.55 / 2.70 | 0.90 / 1.20 | 0.80 / 1.00 | 0.60 / 1.00 | 2.20 / 2.50 |
| Select one | 0.80 / 1.00 | 0.20 / 0.30 | 0.25 / 0.30 | 0.10 / 0.20 | 1.60 / 1.90 |
| Swap two | 1.10 / 1.60 | 8.25 / 8.90 | 0.50 / 0.80 | 0.30 / 0.60 | 1.90 / 2.00 |
| Remove first | 3.10 / 4.10 | 0.55 / 0.80 | 0.40 / 0.50 | 0.30 / 0.40 | 1.70 / 1.90 |
| Replace with 10,000 | 83.10 / 110.90 | 165.35 / 191.50 | 104.20 / 111.50 | 99.25 / 103.70 | 107.80 / 115.10 |
| Append 1,000 | 26.95 / 31.30 | 17.50 / 21.50 | 15.70 / 19.30 | 16.55 / 20.20 | 35.00 / 37.80 |
| Clear 11,000 | 12.20 / 16.10 | 15.30 / 18.10 | 11.80 / 13.30 | 13.60 / 16.50 | 16.55 / 18.60 |

All five implementations use keyed list items with a label, an ID and a selection class. React uses a production root with synchronous commits. The Svelte fixture uses the component compatibility API. Timing includes the update through synchronous layout, with data preparation and DOM checks outside the timer. Each step checks all rendered IDs, text and selection. The swap must move the original elements. This is a local workload inspired by the framework benchmark operations. Official benchmark scores require the upstream harness.

Kofu had the lowest median for replacing 10,000 rows in this run. React, Preact and Lit were quicker for changing a subset of rows, particularly removal and selection. The next optimization to investigate is the work done on unchanged siblings. Keep the identity, focus and rollback tests in place.

## Dynamic server rendering

Run `npm --prefix packages run benchmark:ssr` from the repository root. The [SSR comparison](server/bench/next.mamba) installs isolated production builds from the local preview and the npm registry. Next.js 16.4.6 uses the Pages Router with React 19.3.1 and a request-time loader. Both pages return 499 spans and a counter. Chromium checks the first click. Each response must contain all 499 spans and the final item.

After two warm-up batches the test alternates order over ten batches of eight concurrent local requests per server. The results from one run are in milliseconds, measured through reading the response body. The runner saves samples in `packages/dist/ssr.json`. External JavaScript bytes sum individual scripts gzipped at level 9. They exclude inline data, CSS and HTML.

| Implementation | Median | p95 | External JS gzip |
| --- | ---: | ---: | ---: |
| Kofu | 2.83 | 5.34 | 14,764 bytes |
| Next.js | 10.52 | 11.52 | 111,037 bytes |

These measurements describe the initial route on a single machine. They do not cover the App Router, streaming, caching, framework features outside this fixture, cold starts, mobile networks or hosting services. Repeat on an idle host before making a performance claim.

## Installed applications

The [HTTP runner](server/bench/report.mamba) warms each server with eight concurrent reads and measures ten more batches of eight. Times are milliseconds from starting the local HTTP request through reading the entire HTML body. Each response must succeed and include the Kofu snapshot. Todo uses the signed session of a viewer with an existing task in MongoDB, including after restart. The [catalog](examples/projects/README.md) uses fresh anonymous requests. The historical sample below covers the original 20 applications. The current acceptance run checks all 99 IDs. Their persistence and service limits still apply.

| App | Median ms | p95 ms | Client JS gzip bytes |
| --- | ---: | ---: | ---: |
| Todo with MongoDB | 3.83 | 6.31 | 20609 |
| Quiz | 1.17 | 4.72 | 18891 |
| Snippet manager | 1.38 | 2.29 | 20188 |
| Expense tracker | 1.26 | 2.31 | 19989 |
| Portfolio builder | 1.38 | 7.22 | 19754 |
| Image caption editor | 1.22 | 3.30 | 19810 |
| Bookstore | 1.29 | 2.85 | 19300 |
| Short links | 1.04 | 1.86 | 19684 |
| Weather | 1.17 | 4.55 | 19578 |
| Course player | 1.08 | 1.92 | 19961 |
| Recommendations | 1.22 | 3.48 | 19494 |
| Inventory | 1.41 | 5.12 | 19735 |
| Cinema seats | 1.24 | 2.23 | 19636 |
| Invoice editor | 1.09 | 2.13 | 19556 |
| Scheduling | 1.74 | 2.89 | 19399 |
| Offline store | 1.19 | 1.96 | 19916 |
| Live chat | 1.19 | 2.15 | 19790 |
| Kanban board | 1.20 | 2.11 | 19577 |
| Data dashboard | 1.33 | 2.82 | 19411 |
| Map explorer | 1.28 | 3.21 | 19436 |
| Music queue | 1.12 | 2.25 | 19753 |

Goat Cafe serves a separate webpack client. Both variants used the same backend source with isolated MongoDB databases and passed the browser workflows. The sum of independently gzipped production JavaScript assets was **28,565 bytes for Kofu** and **65,960 bytes for the React reference**, a 56.7% reduction for this particular app. These byte counts exclude styles, fonts, images, source maps and protocol overhead.

The measurements describe a local run with short bursts of reads. They do not predict throughput, failure rates or sustained load behind a proxy. Validate with a representative read/write mix, multiple workers, a durable data store and target devices before sizing an installation. See [HTTP serving limits](API.md#serving-requests) and [overload tests](server/tests/production.mamba).
