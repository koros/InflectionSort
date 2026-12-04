# Inflection Sort

An experimental progression from natural merge sort to direction-aware multi-way merging. This is an educational research prototype, not a claim of algorithmic novelty.

## Evolution

| Version | Idea | Worst-case time |
|---|---|---|
| V1 | Detect monotonic runs, reverse descending runs, merge into growing prefix | O(n²) |
| V2 | Pair adjacent runs in balanced passes | O(n log r + n) |
| V3 | Traverse descending runs backwards, avoid reversal before merges | O(n log r + n) |
| V4 | Dual-pivot: fuse up to four monotonic paths with a tournament | O(n log r + n) |
| V5 | N-pivot: merge all detected paths with a tournament | O(n log r + n) |

Here r is the number of disjoint natural runs, and n is the input length. All versions have linear best-case sorting work. The animated implementation emits snapshots, which add overhead and are unsuitable for timing benchmarks.

## Animations

[Open the live demo](https://koros.github.io/InflectionSort/) or [view the animation source](docs/index.html). To run locally:

```sh
python3 -m http.server 8000 --directory docs
```

Visit http://localhost:8000. Choose a version, edit the array, and use Play, Pause, Previous or Next.

## GitHub Pages deployment

The [Pages workflow](.github/workflows/pages.yml) tests all five algorithms and publishes `docs/` on every push to `main`. No build step or dependencies are needed. Asset URLs are relative so the demo works under the repository's `/InflectionSort/` path.

In repository **Settings → Pages**, set **Source** to **GitHub Actions** once. The **Deploy demo to GitHub Pages** workflow can also be run manually from the Actions tab on `main`. A failed test prevents deployment; the previous successful deployment stays live. The deployment job exposes the published demo URL in its `github-pages` environment.

## Principles

Scan left to right. A descending run uses strict comparisons; equal values belong to ascending runs. At a direction change, the next run starts at the next unconsumed element. This partitions input without sharing or duplicating a pivot.

V1 merges each newly found run into the prefix (the demo discovers runs first, then merges). V2 pairs neighboring runs. V3 stores direction as metadata and starts at the smallest end of each run. V4 treats two one-turn structures as up to four disjoint runs, merging their heads directly. A peak is read from its outer ends inward; a valley is read from its minimum outward. V5 generalizes to all runs. A balanced winner tree compares run heads and updates only the selected path. Ties choose the earlier run; strict descending runs prevent reversing equal items.

The algorithms return ascending output. A single descending run is reversed as a fast path. Four-way merging reduces intermediate output writes compared with two binary levels, but tournament updates and cache behavior also matter. V5 uses one final output merge and copy-back; no claim is made that it reduces total CPU memory traffic.

## Tests

```sh
npm test
```

No dependencies. Node.js 22 recommended. Tests compare all five versions with numeric sorting on exhaustive ternary arrays of lengths 0–7 and seeded arrays of lengths 0–99, and verify that the caller's array is unchanged.

## Research roadmap

1. Preserve the five versions as baselines.
2. Separate instrumented traces from production sorting loops.
3. Compare against standard merge sort, natural merge sort, and native sort; investigate TimSort, Powersort and multi-way merging literature.
4. Measure comparisons, array writes, elapsed time and memory across random, monotonic, zigzag and unequal-run data.
5. Experiment with merge width, ping-pong buffers and C++/Rust implementations.

Related established concepts: natural merge sort, bitonic sequences, k-way merge and tournament trees. Novelty and runtime gains are unverified.
