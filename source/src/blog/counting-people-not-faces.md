---
title: "Counting people, not faces: person re-ID for video"
description: "The rule that takes the largest face count in one frame cannot count two people who never share a frame. The last part of the series: using person re-identification, combining an embedding with a colour feature, to count people instead of faces, with a modest but honest result."
date: 2026-12-15
lang: en
translationKey: face-count-4-ceiling
tags: [computer-vision, content-moderation, person-reid]
---
<nav class="toc" aria-label="Contents"><a href="#s1">A structural hole</a><a href="#s2">Counting people, not just faces</a><a href="#s3">Lessons from the series</a><a href="#s4">Wrap-up</a></nav>
<aside class="series"><b>Series · Counting faces to review model releases · Part 4 of 4</b><ol><li><a href="/blog/fake-recall-face-detector/">The 93.75% recall was an illusion</a></li><li><a href="/blog/from-data-to-loss/">From data to loss function</a></li><li><a href="/blog/two-branches-two-thresholds/">Two branches, two thresholds</a></li><li class="cur">Counting people, not faces <span>(you are here)</span></li></ol></aside>
<h2 id="s1">A structural hole</h2>
<p>The first three parts went from a suspicious number (Part 1), to a carefully trained two-branch detector (Part 2), to choosing an operating point for each branch (Part 3). This last part takes one more step within video: <strong>going beyond the unit of "face"</strong>. When two people never appear in the same frame, the rule "take the largest number of faces in any one frame" cannot count two. Then we need to count people, not faces.</p>
<h2 id="s2">Counting people, not just faces</h2>
<p>Our counting rule takes the largest number of faces in one frame and compares it with mrc. It has a structural hole: <strong>two people who never appear in the same frame are never counted as two.</strong> Picture a 16-frame video with mrc = 1: in the early frames only person A is in view, then A leaves and in the later frames only person B is. The largest face count in every frame is 1, so the current rule approves. But the video contains two different real people, so it should be rejected.</p>
<p>The remedy is <em>person re-identification</em>: working out whether two crops in two different frames are the same person or two different people.</p>
<h3>Scale: about 13% of items</h3>
<p>Not every item needs this step. We filter the full 18,180 validation items down by three conditions: the item has a constraint on people (mrc greater than 0); the existing logic does not catch it (the largest face count in any one frame still does not exceed mrc); and faces appear in at least two different frames after merging.</p>
<div class="scroll"><table>
<thead>
<tr><th>Step</th><th>Condition</th><th>Remaining</th></tr>
</thead>
<tbody>
<tr><td>0</td><td>Whole validation set</td><td>18,180</td></tr>
<tr><td>1</td><td>mrc greater than 0</td><td>3,673</td></tr>
<tr><td>2</td><td>Max faces per frame ≤ mrc</td><td>3,432</td></tr>
<tr><td>3</td><td>Faces in 2+ frames</td><td><strong>2,372</strong></td></tr>
</tbody>
</table></div>
<p>Condition 3 has a reason: if every face sits in exactly one frame there is nothing to "separate", and the per-frame check already covers it. For example, a 6-frame video with merged face counts per frame of [1, 0, 0, 0, 1, 0] and mrc = 1 passes this condition, because two frames contain a face, and we need to verify whether those two faces are the same person. 2,372 of 18,180 items, about 13%, is the scale we have to handle.</p>
<h3>Faces first, people second</h3>
<p>We did not jump straight into person re-ID. We tried face re-ID first because intuitively it is simpler. It failed for exactly the reason we were trying to solve.</p>
<ul>
<li><strong>First attempt: face re-ID.</strong> Use ArcFace (via InsightFace, the <code>buffalo_s</code> pack, MobileFaceNet backbone) to re-detect and embed faces in each frame, match them to the face-counting model's boxes by IoU and cluster by embedding. The problem: the pipeline has to <em>re-detect and align the face</em> before embedding, and the hardest cases (small, turned, far, poorly lit faces) are exactly the faces its detector also misses. The rate of "unmatched embeddings" (the detector misses a box the counting model had found) is considerably high on hard poses.</li>
<li><strong>The pivot: person re-ID.</strong> Instead of embedding the face, we link the face box to a person box (from Detic, by overlap with a threshold of 0.5) and embed the whole <em>person region</em> with TransReID (trained on MSMT17). The crop is fed directly from the known box, with no separate detector or alignment step for the embedding model. Body shape, clothing and colour can still be recognized even when the face is small, turned or blurred.</li>
</ul>
<h3>The proposed method</h3>
<p>Using only the TransReID embedding has a clear weakness. Each person crop is fed to the model on its own to get one vector, and in many videos the same person <strong>changes posture</strong> between frames: turning their back then facing the camera, standing up then bending down, partly occluded, far away then close. An embedding based only on the shape and texture of the crop can then drift a lot, so two crops of the same person are treated as two different people and the cluster is wrongly split.</p>
<p>What often stays the same across frames is <strong>clothing colour</strong>. So we added a colour feature of our own alongside the embedding. This part is ours and is not in a standard re-ID pipeline: the embedding handles shape and texture, colour handles stability when posture changes. The proposed method combines the two as a cheap, high-recall filter:</p>
<ul>
<li><strong>Distance:</strong> combine 0.8 parts embedding and 0.2 parts colour correlation on the torso region, then cluster with single linkage at a threshold of 0.32. Every pair of crops with a distance below 0.32 is linked; two crops need not be similar directly, they only need to connect through an intermediate one to land in the same cluster.</li>
<li><strong>Colour (our own addition):</strong> take the band from 20% to 70% of the crop height (dropping head and feet), convert to HSV, compute a two-dimensional histogram over hue (H) and saturation (S) with 30×32 bins, normalize, and compare the two histograms with the Pearson correlation coefficient. The brightness channel (V) is dropped entirely because lighting changes constantly between frames: with V kept, the same shirt in a dark and a bright corner would count as two colours.</li>
<li><strong>Gemini verification:</strong> this is the most important improvement. Only when the algorithm decides on rejection do we send the representative image of each cluster to Gemini to confirm that they really are different people, and not split by a change of lighting or posture.</li>
</ul>
<p>We also tried four clustering algorithms and seven other improvement ideas (motion, ensembling, position and so on). Most did not help, or did worse when tried on the whole item set.</p>
<h3>The real result: modest, and we should say so</h3>
<p>Numbers measured on the pre-filtered set, meaning items the first stage already flagged as rejections, usually look better than reality. The effect on the full 18,180 validation items is:</p>
<div class="scroll"><table>
<thead>
<tr><th>Metric, whole system</th><th>Change</th><th>Equivalent</th></tr>
</thead>
<tbody>
<tr><td>NG15 recall</td><td>+1.1%</td><td>29 more correct catches</td></tr>
<tr><td>Accept recall</td><td>−0.03%</td><td>about 3 more wrongful rejections</td></tr>
</tbody>
</table></div>
<p>A small but trustworthy improvement: 29 more correct catches for about 3 mistakes. What matters is that this number was measured on the whole production set, and it explains why in Part 1 we set the principle of measuring on the whole set instead of on a hand-picked subset.</p>
<h3>Cost and deployment</h3>
<p>Measured on 2,357 candidate items, running on one GPU with a pipeline not yet parallelized:</p>
<div class="scroll"><table>
<thead>
<tr><th>Step</th><th>Per item</th><th>Note</th></tr>
</thead>
<tbody>
<tr><td>Load frames, crop people</td><td>≈ 1.45 s</td><td>mostly network I/O</td></tr>
<tr><td>Embed and cluster</td><td>≈ 0.23 s</td><td>batched per item</td></tr>
<tr><td>Gemini verification</td><td>≈ 2 s</td><td>only ≈ 4% of items (94/2,357)</td></tr>
<tr><td><strong>Total, normal item</strong></td><td>≈ 1.7 s</td><td>96% of items, no Gemini</td></tr>
<tr><td><strong>Total, flagged item</strong></td><td>≈ 3.7 s</td><td>4% of items, with Gemini</td></tr>
</tbody>
</table></div>
<p>The Gemini cost is estimated at about 1 to 2 US dollars for all 2,372 candidates, which touches about 0.5% of all production items. Architecturally, the filter conditions are checked at the orchestrator level so only about 13% of traffic reaches the new module. The module downloads and crops on its own instead of sharing the existing crop module, to avoid cropping every item that contains a person.</p>
<h2 id="s3">Five lessons from the series</h2>
<ol>
<li><strong>Know what the number measures.</strong> 93.75% recall was for the whole system, partly thanks to statues being detected as faces and partly thanks to Detic (Part 1).</li>
<li><strong>Check the labels before improving anything.</strong> Almost a third of the "missed" cases were just labels not yet updated, and almost a fifth of "false catches" on validation were data errors (Parts 1 and 3).</li>
<li><strong>Data is necessary, the loss function decides.</strong> With the same hard-negative data, BCE gave −1.4 points while Varifocal gave +3.06 points (Part 2).</li>
<li><strong>One threshold per branch, compared at the same false-catch budget.</strong> A shared threshold is a bad compromise for both (Part 3).</li>
<li><strong>Measure on all the production data.</strong> Numbers on a pre-filtered set always look better than reality, as with person re-ID (Part 4).</li>
</ol>
<h2 id="s4">Wrap-up</h2>
<p>The whole series has one rhythm: every time a number looked good or bad, we opened it up to see what it really measured. The 93.75% recall turned out to be an illusion. Eight points of recall came from a loss function, not only from data. Two branches need two thresholds. And the face-counting rule has a structural hole that counting people patches modestly but measurably: 29 more correct catches for about 3 mistakes on the whole production set.</p>
<p class="data-note">The person re-ID figures come from an internal experiment report measured on the validation set. The numbers on sample review and mining come from project records and were not re-run for this series.</p>
