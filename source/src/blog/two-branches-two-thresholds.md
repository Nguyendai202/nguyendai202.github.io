---
title: "Two branches, two thresholds: each detector needs its own operating point"
description: "Two self-trained detectors for video, tile and full, need different thresholds: choosing them separately keeps 3.5–5.1 more points of recall than a shared threshold. And once tuned, the tile branch adds no recall on video. Part 3 of the series."
date: 2026-12-15
lang: en
translationKey: face-count-two-branches
tags: [computer-vision, content-moderation]
---
<nav class="toc" aria-label="Contents"><a href="#s1">Two questions</a><a href="#s2">The rule and how we measure</a><a href="#s3">Labels first</a><a href="#s4">One threshold per branch</a><a href="#s5">Is tile worth keeping?</a><a href="#s6">Limits and takeaways</a></nav>
<aside class="series"><b>Series · Counting faces to review model releases · Part 3 of 4</b><ol><li><a href="/blog/fake-recall-face-detector/">The 93.75% recall was an illusion</a></li><li><a href="/blog/from-data-to-loss/">From data to loss function</a></li><li class="cur">Two branches, two thresholds <span>(you are here)</span></li><li><a href="/blog/counting-people-not-faces/">Counting people, not faces</a></li></ol></aside>
<h2 id="s1">Two questions</h2>
<p>After Part 2 we had two self-trained checkpoints: the tile branch (YOLOv12s) and the full branch (DEIMv2-S). Part 1 showed that a whole-system number can hide a lot, so here we measure only the <em>decision layer</em> on video, meaning thresholds, the counting rule and how the two branches are merged, and not the models. Two questions:</p>
<ol>
<li><strong>The two branches give confidence on different scales, so is a shared threshold still right?</strong> This is costly because the rule rejects an item as soon as <em>one</em> of about 17 sampled frames has more faces than releases, so a single confident false box in one frame is enough for a false catch.</li>
<li><strong>Is the tile branch really worth keeping</strong> once the full branch is tuned properly?</li>
</ol>
<p>The short answer: each branch needs its own threshold (3.5–5.1 more points of recall than a shared one, with fewer false catches), and on video, once tuned properly, the tile branch adds no meaningful recall.</p>
<h2 id="s2">The counting rule and how we measure</h2>
<p>For each frame k, the two branches produce boxes that merge into n<sub>k</sub> faces, and an item is rejected if max<sub>k</sub> n<sub>k</sub> is greater than its release count m(x). Figure 1 is that path.</p>
<figure class="fig"><svg viewBox="0 0 720 236" role="img" aria-label="Decision pipeline" style="font-size:12px;width:100%;height:auto;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px">
<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--muted)"/></marker></defs>
<g style="fill:var(--bg);stroke:var(--muted);stroke-width:1.2">
<rect x="6" y="92" width="92" height="60" rx="8"/>
<rect x="126" y="22" width="170" height="64" rx="8" style="fill:var(--chip)"/>
<rect x="126" y="158" width="170" height="64" rx="8" style="fill:var(--chip)"/>
<rect x="322" y="32" width="104" height="44" rx="8"/>
<rect x="322" y="168" width="104" height="44" rx="8"/>
<rect x="452" y="84" width="104" height="76" rx="8" style="fill:var(--chip)"/>
<rect x="582" y="56" width="134" height="132" rx="8"/>
</g>
<g style="stroke:var(--muted);stroke-width:1.4;fill:none" marker-end="url(#ah)">
<path d="M98 112 L126 66" marker-end="url(#ah)"/>
<path d="M98 132 L126 178" marker-end="url(#ah)"/>
<path d="M296 54 L322 54" marker-end="url(#ah)"/>
<path d="M296 190 L322 190" marker-end="url(#ah)"/>
<path d="M426 54 L452 104" marker-end="url(#ah)"/>
<path d="M426 190 L452 140" marker-end="url(#ah)"/>
<path d="M556 122 L582 122" marker-end="url(#ah)"/>
</g>
<g style="fill:var(--ink)" text-anchor="middle">
<text x="52" y="119">K sampled</text><text x="52" y="136">frames</text>
<text x="211" y="44" style="font-weight:600">Tile branch</text><text x="211" y="61">YOLOv12s · 640² tiles</text><text x="211" y="77" style="fill:var(--muted)">20% overlap</text>
<text x="211" y="180" style="font-weight:600">Full branch</text><text x="211" y="197">DEIMv2-S · resized 1280²</text>
<text x="374" y="51">keep boxes with</text><text x="374" y="67">conf ≥ τ<tspan dy="3" font-size="9">tile</tspan></text>
<text x="374" y="187">keep boxes with</text><text x="374" y="203">conf ≥ τ<tspan dy="3" font-size="9">full</tspan></text>
<text x="504" y="115" style="font-weight:600">Merge by</text><text x="504" y="132">size</text><text x="504" y="148" style="fill:var(--muted)">(IoS)</text>
<text x="649" y="92">count n<tspan dy="3" font-size="9">k</tspan><tspan dy="-3"> per frame</tspan></text>
<text x="649" y="114" style="font-weight:600">max n<tspan dy="3" font-size="9">k</tspan><tspan dy="-3"> &gt; m(x) ?</tspan></text>
<text x="649" y="136" style="fill:var(--muted)">m(x): releases</text>
<text x="649" y="158" style="fill:var(--accent);font-weight:600">yes → reject</text><text x="649" y="174" style="fill:var(--accent);font-weight:600">no → approve</text>
</g>
</svg><figcaption>Figure 1. The decision path. Both branches store raw boxes down to confidence 0.05, so the two thresholds (τ<sub>tile</sub>, τ<sub>full</sub>) can be changed after the models have run. An item is rejected when the largest number of faces in any one frame exceeds the release count m(x).</figcaption></figure>
<p>The two branches describe the same faces at two scales, so they must be merged before counting. We merge by the <strong>intersection over the smaller box</strong> (IoS, threshold 0.5) instead of IoU, because IoU scores low when one box sits entirely inside the other. If two or more tile boxes match one full box, they are fragments of a face larger than a tile and we keep the full box. If only one tile box matches, we use the tile box when the normalized area is below 0.0012 (the point where, on 7,490 labeled validation boxes, the full branch starts to beat tile on recall) and the full box otherwise. Every merged box comes from exactly one branch, with no averaging of coordinates or scores.</p>
<p>The most valuable technical detail is that <strong>both branches store every box with confidence from 0.05</strong>, and the two thresholds are only applied afterwards. That way the whole analysis below runs on saved predictions, sweeping hundreds of threshold pairs without re-running any model.</p>
<p>We measure two things, separately: <em>recall on violating items</em> and the <em>false-catch rate</em> (FC) on valid items, the complement of accept recall in Part 2. To compare fairly, we compare at the <strong>same false-catch budget</strong> b: on validation we choose the threshold pair with the highest recall subject to FC ≤ b, then report that pair's result on the separate test set.</p>
<div class="scroll"><table>
<thead>
<tr><th>Domain</th><th>Set</th><th>Items</th><th>Violating</th><th>Valid</th></tr>
</thead>
<tbody>
<tr><td>Video</td><td>validation</td><td>17,751</td><td>2,710</td><td>13,586</td></tr>
<tr><td>Video</td><td>test</td><td>18,833</td><td>2,672</td><td>14,422</td></tr>
</tbody>
</table></div>
<p>The rest of each set is items rejected for other reasons. The labels here are the cleaned ones, so these sets do not match the numbers in Parts 1 and 2.</p>
<h2 id="s3">Labels first</h2>
<p>As Part 1 warned, we cross-checked the labels against the marketplace's source tables before measuring. On validation, <strong>174 items carried a stale release count</strong> (recorded as 0, actual records from 1 to 12) and 4 items had a wrong rejection code. On test, 5 items had a wrong release count and <strong>292 items labeled "valid" had in fact been rejected by another module</strong> (a still-image motion check, unrelated to faces).</p>
<div class="scroll"><table>
<thead>
<tr><th>Set</th><th>Labels</th><th>False catches</th><th>FC (%)</th><th>Caught</th><th>Recall (%)</th></tr>
</thead>
<tbody>
<tr><td>Validation</td><td>original</td><td>809</td><td>5.95</td><td>2,202</td><td>81.28</td></tr>
<tr><td>Validation</td><td><strong>corrected</strong></td><td>662</td><td><strong>4.87</strong></td><td>2,200</td><td>81.18</td></tr>
<tr><td>Test</td><td>original</td><td>723</td><td>4.91</td><td>2,124</td><td>79.49</td></tr>
<tr><td>Test</td><td><strong>corrected</strong></td><td>722</td><td><strong>5.01</strong></td><td>2,120</td><td>79.34</td></tr>
</tbody>
</table></div>
<p>At the deployed pair (0.8; 0.3), correcting the labels takes validation FC from 5.95% to 4.87%: <strong>147 of 809 "false catches" (18%) were label errors</strong>, while recall barely moved. On test, 292 items left the valid denominator so FC inched up from 4.91% to 5.01%. Reviewing samples proposed by the model showed the same pattern: of 879 items suspected to be misses on validation only 200 (23%) were confirmed, and of 851 boxes called false positives, 457 turned out to be real faces (both numbers are from project records and were not re-run).</p>
<h2 id="s4">Finding 1: each branch needs its own threshold</h2>
<p>Figure 2 plots recall against false-catch rate for 142 threshold pairs of the video detector. The orange line is the case of <em>one shared threshold</em> for both branches: it sits clearly below the best frontier on both sets.</p>
<figure><img alt="Recall versus false-catch rate for the video detector" src="/blog/img/hai-nhanh-hai-nguong/ex_frontier_footage_en.png" /><figcaption>Figure 2. Recall on violating items against false-catch rate on valid items, for 142 threshold pairs of the video detector (gray dots), one shared threshold (orange), the full branch alone on a finer 35-threshold grid (green, dashed), the frontier of all pairs (blue) and the deployed pair (0.8; 0.3) (star). The shared threshold sits below the frontier, while the full branch alone hugs it.</figcaption></figure>
<p>The table below quantifies this on the test set. Each (tile; full) pair is chosen on validation to have the same FC that the shared threshold has there. The middle columns read <em>shared threshold → chosen pair</em>; Δ is pair minus shared, in percentage points:</p>
<div class="scroll"><table>
<thead>
<tr><th>Shared τ</th><th>Chosen pair</th><th>FC (%)</th><th>Recall (%)</th><th>Δ FC</th><th>Δ recall</th></tr>
</thead>
<tbody>
<tr><td>0.40</td><td>(0.70; 0.05)</td><td>34.48 → 27.49</td><td>92.93 → 96.74</td><td>−6.99</td><td>+3.81</td></tr>
<tr><td>0.50</td><td>(0.80; 0.10)</td><td>18.87 → 15.23</td><td>86.86 → 91.92</td><td>−3.64</td><td>+5.06</td></tr>
<tr><td>0.58</td><td>(0.80; 0.20)</td><td>10.98 → 8.03</td><td>81.44 → 84.96</td><td>−2.95</td><td>+3.52</td></tr>
<tr><td>0.70</td><td>(0.85; 0.40)</td><td>4.88 → 2.86</td><td>70.85 → 70.81</td><td>−2.02</td><td>−0.04</td></tr>
</tbody>
</table></div>
<p>At the first three thresholds, the separate pair keeps <strong>3.5–5.1 more points of recall</strong> and has <strong>2.9–7.0 points fewer</strong> false catches. At 0.70 it keeps recall unchanged with FC lower by 2.0 points. In all four pairs, <strong>the tile threshold is higher than the full threshold</strong> (for example 0.8 and 0.2 against a shared 0.58), and the deployed pair (0.8; 0.3) sits right on the frontier of both sets.</p>
<p>One reading: because the rule takes a max over frames and boxes, every false box is expensive, and the tile branch proposes boxes in <em>every tile of every frame</em>. Project records agree: among 1,151 items that a new checkpoint rejected while the old one approved (at the shared threshold 0.58), 763 were valid items, and in 91.7% of those 1,151 items the extra boxes involved the tile branch (numbers from records, not re-run).</p>
<h2 id="s5">Finding 2: is the tile branch worth keeping?</h2>
<p>At a fixed threshold, the tile branch looks useful: adding it to the full branch (τ = 0.3, FC 3.64%, test recall 75.37%) gives the deployed pair (0.8; 0.3) with recall 79.34% and FC 5.01%. But that comparison keeps the full branch's threshold fixed, so it only moves along a trade-off curve instead of shifting the curve. The right comparison is <strong>at the same FC</strong>, with the full branch tuned over a 35-threshold grid. In the table, the "Two branches" and "Full only" columns are test recall (%), and Δ is the difference of the two, in points:</p>
<div class="scroll"><table>
<thead>
<tr><th>Budget</th><th>Two-branch pair</th><th>Test FC</th><th>Two branches</th><th>Full only</th><th>Δ</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>(0.85; 0.70)</td><td>1.29</td><td>54.34</td><td>57.37</td><td>−3.03</td></tr>
<tr><td>2</td><td>(0.85; 0.50)</td><td>2.07</td><td>64.22</td><td>65.71</td><td>−1.49</td></tr>
<tr><td>3</td><td>(0.85; 0.40)</td><td>2.86</td><td>70.81</td><td>71.96</td><td>−1.15</td></tr>
<tr><td>4</td><td>(0.80; 0.40)</td><td>3.74</td><td>74.59</td><td>75.71</td><td>−1.13</td></tr>
<tr><td>5</td><td>(0.80; 0.30)</td><td>5.01</td><td>79.34</td><td>79.30</td><td>+0.04</td></tr>
<tr><td>8</td><td>(0.80; 0.20)</td><td>8.03</td><td>84.96</td><td>84.98</td><td>−0.02</td></tr>
<tr><td>10</td><td>(0.70; 0.20)</td><td>10.41</td><td>86.94</td><td>88.04</td><td>−1.10</td></tr>
<tr><td>15</td><td>(0.80; 0.10)</td><td>15.23</td><td>91.92</td><td>91.79</td><td>+0.13</td></tr>
</tbody>
</table></div>
<p>At all eight budgets from 1% to 15%, the two-branch pair and the full branch's own curve differ by <strong>−3.0 to +0.1 points of recall</strong>. In other words, <strong>once the full branch is tuned properly, the tile branch adds no recall on this set.</strong></p>
<p>At the level of individual items, the two branches overlap a lot. Of the 2,120 violating items the deployed pair catches correctly, 1,416 are caught by both branches, 598 by the full branch only, 104 by the tile branch only and 2 appear only after merging. Of the 722 false catches the corresponding numbers are 85, 440, 179 and 18; the full branch alone causes 525 of them and the tile branch alone 264. Tile has a few items of its own, but they are offset by the false catches of its own.</p>
<h2 id="s6">Limits and takeaways</h2>
<p>This is an empirical analysis of one system, not a new algorithm, so the limits need saying:</p>
<ul>
<li>The conclusion covers only the "faces only" layer of the video system, on two sets from one marketplace. We have no labeled subset of very small faces, so we cannot say tile is redundant for very small faces, or for later stages of the system.</li>
<li>Comparing at the same FC uses linear interpolation on the 35-point curve; the full branch's grid is finer than the pairs' grid, which slightly favors the full branch.</li>
</ul>
<p>Three things worth taking away: <strong>one threshold per branch</strong> (and report the whole frontier instead of one point); <strong>compare at the same false-catch budget</strong>, because fixing a threshold and adding a branch always looks beneficial; and <strong>store raw outputs at a low threshold</strong>, so every later threshold analysis is cheap and repeatable. The first reflex when a system gives odd results is to retrain. A better reflex is to open up the thresholds and see where the signal sits.</p>
<p class="next"><span>Next part</span><a href="/blog/counting-people-not-faces/">Counting people, not faces →</a> The rule that takes the largest number of faces in one frame cannot count two people who never share a frame, so we count people instead of faces.</p>
<p class="data-note">Figures come from internal evaluation sets of a stock-content marketplace (two video sets), after label cleaning, so they do not match Parts 1 and 2. The numbers on sample review and label cleaning come from project records and were not re-run for this post.</p>
