---
title: "A model that can't see a 2-pixel line: when classic ML beats a foundation model in image review"
description: "5.5× fewer false alarms than a production DINOv3 model, using only the outermost 16 pixel rows, synthetic defects and gradient boosting, on CPU."
date: 2026-12-15
lang: en
translationKey: border-artifact
tags: [computer-vision, content-moderation]
---
<figure class="hero" aria-label="Illustration: a thin line on the top edge of a photo, enlarged through a magnifying glass to show the outermost 16 rows of pixels">
<svg viewBox="0 20 720 300" role="img">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb3cf"/><stop offset="1" stop-color="#e9d6b8"/></linearGradient>
<linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d6b5a"/><stop offset="1" stop-color="#2f4639"/></linearGradient>
<clipPath id="photo"><rect x="24" y="40" width="380" height="260"/></clipPath>
<clipPath id="lens"><circle cx="560" cy="172" r="118"/></clipPath>
<pattern id="px2" x="440" y="68" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="none" stroke="#000" stroke-opacity=".12"/></pattern>
</defs>
<rect x="30" y="46" width="380" height="260" fill="#000" opacity=".12"/>
<g clip-path="url(#photo)">
<rect x="24" y="40" width="380" height="260" fill="url(#sky)"/>
<circle cx="300" cy="120" r="30" fill="#f6e7c4"/>
<path d="M24 230 L110 160 L170 205 L250 140 L330 200 L404 170 L404 300 L24 300Z" fill="url(#hill)"/>
<path d="M24 260 L140 230 L260 262 L404 238 L404 300 L24 300Z" fill="#23352b"/>
<rect x="24" y="40" width="380" height="2.5" fill="#fff"/>
</g>
<rect x="24" y="40" width="380" height="260" fill="none" stroke="currentColor" stroke-opacity=".35"/>
<rect x="150" y="34" width="70" height="16" fill="none" stroke="#e4002b" stroke-width="2"/>
<line x1="220" y1="42" x2="452" y2="76" stroke="#e4002b" stroke-width="1.5" stroke-dasharray="4 4"/>
<g clip-path="url(#lens)">
<rect x="440" y="40" width="240" height="260" fill="var(--chip)"/>
<rect x="440" y="68" width="240" height="24" fill="#fff"/>
<rect x="440" y="92" width="240" height="12" fill="#a2bfd5"/>
<rect x="440" y="104" width="240" height="12" fill="#9fbcd3"/>
<rect x="440" y="116" width="240" height="12" fill="#a4c0d5"/>
<rect x="440" y="128" width="240" height="12" fill="#a0bdd3"/>
<rect x="440" y="140" width="240" height="12" fill="#a2bfd5"/>
<rect x="440" y="152" width="240" height="12" fill="#9fbcd3"/>
<rect x="440" y="164" width="240" height="12" fill="#a4c0d5"/>
<rect x="440" y="176" width="240" height="12" fill="#a0bdd3"/>
<rect x="440" y="188" width="240" height="12" fill="#a2bfd5"/>
<rect x="440" y="200" width="240" height="12" fill="#9fbcd3"/>
<rect x="440" y="212" width="240" height="12" fill="#a4c0d5"/>
<rect x="440" y="224" width="240" height="12" fill="#a0bdd3"/>
<rect x="440" y="236" width="240" height="12" fill="#a2bfd5"/>
<rect x="440" y="248" width="240" height="12" fill="#9fbcd3"/>
<rect x="440" y="260" width="240" height="20" fill="#8aa9c2"/>
<rect x="440" y="68" width="240" height="200" fill="url(#px2)"/>
<line x1="440" y1="68" x2="680" y2="68" stroke="currentColor" stroke-width="1.5"/>
<line x1="440" y1="260" x2="680" y2="260" stroke="#e4002b" stroke-width="2" stroke-dasharray="6 4"/>
<line x1="450" y1="80" x2="672" y2="80" stroke="#e4002b" stroke-width="0"/>
</g>
<circle cx="560" cy="172" r="118" fill="none" stroke="currentColor" stroke-width="6"/>
<line x1="644" y1="256" x2="686" y2="300" stroke="currentColor" stroke-width="12" stroke-linecap="round"/>
</svg>
<div class="legend"><span><b>Original image, 5,000 px.</b> After resizing to 224 px, a 2 px line on the top edge shrinks to about 0.15 px.</span><span class="r"><b>In the magnifier:</b> 2 white rows at the edge; the red line is the 16-row limit that EdgeGBM reads.</span></div>
</figure>
<nav class="toc" aria-label="Contents"><a href="#s1">The first reflex of 2026</a><a href="#s2">The problem: border artifacts</a><a href="#s3">Why it is hard</a><a href="#s4">The running solution and its problem</a><a href="#s5">The key idea: read only the border</a><a href="#s6">Four design decisions</a><a href="#s7">Results</a><a href="#s8">What did not work</a><a href="#s9">Lesson: when to try classic ML</a><a href="#s10">Wrapping up</a></nav>
<h2 id="s1">The first reflex of 2026</h2>
<p>These days, when we meet a computer vision problem, the first reflex of most of us is to grab a foundation model and fine-tune it. DINOv3, CLIP, some VLM, add LoRA, a few epochs, done. That reflex is usually right, and we have followed it ourselves many times.</p>
<p>This post is about one time the reflex was <strong>wrong</strong>. The point is not that deep learning is bad. The point is that when you understand <em>where the signal lives</em>, a small model on hand-designed features can beat a backbone with tens of millions of parameters, on the very task that backbone was trained for.</p>
<h2 id="s2">The problem: border artifacts</h2>
<p>Every day, PIXTA's review system receives more than ten thousand images from contributors. Before an image can be sold, it goes through a series of automated checks and human review. One common reason for rejection is the <strong>border artifact</strong>:</p>
<ul>
<li>a leftover frame from scanning a photo;</li>
<li>a white or black band from an imperfect crop;</li>
<li>an image rotated by a few degrees and placed on a white background, leaving triangles in the corners;</li>
<li>or simply <strong>a 1-pixel line</strong> running along the edge.</li>
</ul>
<figure><img alt="Four real border defects" src="/blog/img/duong-ke-2-pixel/ex_defect_types.png" /><figcaption>Figure 1. Four real border defects from the evaluation set. Top row: thumbnails, with a red box marking the area enlarged in the bottom row (native resolution; the checkerboard is outside the image). Left to right: a 5 px white band on an image 9,504 px wide; a 43 px gray band on the top edge; a 32 px white band covering only part of the left edge; a 16 px white band with a "step" at the corner. At thumbnail size the defects are almost impossible to see. Image source: contributor-submitted photos in PIXTA's review queue, cropped and enlarged for illustration.</figcaption></figure>
<p>Buyers will not accept these defects, so they must be rejected. But what matters more is that the automated check <strong>must not reject good images</strong>. Every wrong rejection costs the contributor a resubmission and costs a reviewer time handling the appeal.</p>
<p>This requirement is harsher because border defects are <strong>extremely rare</strong>. From May to September 2026, before the new solution was deployed, only about 4.5 in 100,000 approved images were rejected for this reason. At that rate, a filter that raises a false alarm on just 1% of good images, which sounds excellent, still produces <strong>more than 200 false alarms for every real defect</strong>. So the first metric we look at is the <em>false-alarm rate on good images</em>, and only then the number of defects caught.</p>
<h2 id="s3">Why it is hard</h2>
<p><strong>1. The defect is tiny relative to the image.</strong> A line 1–3 pixels wide on a 5,000-pixel image shrinks to less than 0.15 pixel after resizing to 224×224, the usual input size of backbones. Most of its contrast is "averaged away".</p>
<figure><img alt="A thin line disappears after resizing" src="/blog/img/duong-ke-2-pixel/fig_resolution_loss.png" /><figcaption>Figure 2. (a) A real defective image: the bright 1–2 px line on the top edge is clearly visible at native resolution, but nearly vanishes after resizing the whole image to 224×224. (b) Across 48 real defective images, edge contrast after resizing to 224 px is only 31% of the original (median). At 1024 px it is 97%. Source: contributor-submitted photos in PIXTA's review queue; numbers from the internal evaluation set.</figcaption></figure>
<p><strong>2. Almost no positive data.</strong> Our whole validation and test set has nearly 40,000 images, but only <strong>84 with a clear defect</strong>. Even that ratio is far higher than reality, because the evaluation set is sampled toward rejected images: almost half are rejected, versus about 4% in production. Fine-tuning a deep network on 84 examples will almost surely memorize them. Besides, those 84 images must be kept for <em>measuring</em>, so they cannot all be used for training.</p>
<p><strong>3. Labels are unreliable on both sides.</strong> When we asked reviewers to re-check 148 images that an old detector flagged but whose label said "pass", we found that <strong>33 of them (22%) had a real defect</strong>. So part of the old detector's "false alarms" were label errors, not model errors. The opposite also happened: later, when we re-examined 7 "defective" images that the new model missed, reviewers concluded that 4 of them were actually fine. On top of that, some thin, faint lines are ones reviewers themselves cannot agree on rejecting.</p>
<figure><img alt="A real defect and a good image look almost the same" src="/blog/img/duong-ke-2-pixel/ex_real_vs_false_alarm.png" /><figcaption>Figure 3. Left: a real defect, a 4 px white band along the bottom edge. Right: an image confirmed as fine by a reviewer, even though its outermost pixel column on the right edge is about 40 brightness levels darker than the inside. To an algorithm, both are "edge differs from inside". The line between them is a review policy, not a contrast number. Image source: contributor-submitted photos in PIXTA's review queue, cropped and enlarged for illustration.</figcaption></figure>
<h2 id="s4">The running solution and its problem</h2>
<p>The production solution at the time was exactly the reflex above: a <strong>DINOv3-based image classifier</strong>, fine-tuned with LoRA, looking at the image through 5 resized views.</p>
<p>That is a sensible design for plenty of problems. But for border artifacts it has two inherent drawbacks:</p>
<ul>
<li><strong>The model is trained to understand content.</strong> A border defect has nothing to do with whether the photo shows a cat or a building.</li>
<li><strong>The input resolution is fixed by pre-training.</strong> A signal that lives in 2 rows of pixels is already diluted before the model gets to see it.</li>
</ul>
<p>As a result, on the evaluation set this module <strong>raises a false alarm on 1.30% of good images</strong>, which means more than 200 false alarms per real defect at the real defect rate. In production, border artifacts became the single most common reason the system rejected an image, even though the defect itself is extremely rare.</p>
<h2 id="s5">The key idea: read only the border</h2>
<p>Instead of asking <em>"how do we make the big model see better?"</em>, we turned the question around:</p>
<blockquote>
<p>A border defect is a <strong>local signal</strong>, living in the outermost few rows of pixels and <strong>independent of image content</strong>. So why look at the content at all?</p>
</blockquote>
<p>From that observation, the design of the detector, which we call <strong>EdgeGBM</strong>, has two branches running in parallel:</p>
<figure><img alt="The two branches of EdgeGBM" src="/blog/img/duong-ke-2-pixel/ex_pipeline_en.png" /><figcaption>Figure 4. The two branches of EdgeGBM, illustrated on two real defective images. Branch 1: an image with a 5 px white band on the top edge; of the 4 border strips, only the "Top" strip has a white row at the very edge, and it is also the only edge whose score crosses the threshold. Branch 2: an image rotated by 1.2° and placed on a white background, satisfying all three geometric conditions. Image source: contributor-submitted photos in PIXTA's review queue, cropped and enlarged for illustration.</figcaption></figure>
<p><strong>Branch 1, reading the border,</strong> handles most defects: lines, colored bands, frames. For each edge, this branch cuts only the 16 pixel rows next to the edge, summarizes them as 126 numbers, and a gradient boosting model gives that edge a score from 0 to 1. The score of the whole image is the score of its "worst" edge. In the example in Figure 4, the top edge has a white band and scores 1.00, while the other three edges all score below 0.1.</p>
<p><strong>Branch 2, a geometric rule,</strong> is dedicated to one kind of defect that branch 1 cannot see well: an image rotated by a few degrees and placed on a white or black background. This branch learns nothing; it only measures the rotation angle and how much of the frame the content fills (details later).</p>
<p>An image is flagged if <strong>either branch</strong> flags it.</p>
<p>The rest of the post covers the four design decisions that turned this simple idea into something usable.</p>
<h2 id="s6">Four design decisions</h2>
<h3>1. Representation: 126 numbers per edge</h3>
<p>For each edge, we cut a strip of 16 pixel rows and <strong>sample it twice</strong>: once at native resolution (so 1–3 px lines survive intact) and once on a 1024 px thumbnail (where 5–12 px bands stand out more clearly from their surroundings). There is also a "depth profile" that goes into the image up to 30% of its size, to recognize thick border bands.</p>
<p>From these strips we compute the statistics an image-processing person would think of first:</p>
<ul>
<li>the brightness difference between the outermost 1–2 rows and the rows further in;</li>
<li><strong>the "break"</strong>: whether the jump at the edge is bigger than every deeper jump in the strip;</li>
<li>the roughness of the inner region, color difference, and the number of consecutive "flat" rows counted from the edge.</li>
</ul>
<p>Two small but important tricks:</p>
<ul>
<li><strong>Relative features.</strong> Each statistic has the median of the other three edges subtracted from it. Most images are clean on most edges, so an edge that "differs from the other three" is a strong signal.</li>
<li><strong>Local features.</strong> The maximum over a window equal to 5% of the edge length, which catches defects covering only a segment of an edge.</li>
</ul>
<p>Each statistic depends on at most 16 pixel rows, so the compute cost barely grows with image size. Feature computation takes only about <strong>25 ms</strong>. Most of the remaining time is JPEG decoding.</p>
<h3>2. No real data? Make the defects yourself</h3>
<p>This is the part we found most "worth the money". Border defects are a very narrow family of shapes: <strong>lines</strong>, <strong>bands</strong>, or corner <strong>wedges</strong>, with varying thickness and color. So we wrote a defect generator with explicit parameters:</p>
<ul>
<li><em>lines</em> 0.8–3.5 px wide, <em>bands</em> 2–300 px wide, <em>wedges</em> up to 3–60 px thick and tapering from a corner;</li>
<li>black, white, brightness shifts of ±10–45 levels relative to the area just inside, or random colors;</li>
<li>sometimes covering only 20–70% of the edge length, with blending and noise.</li>
</ul>
<p>The generator was applied to about <strong>3,450 clean images</strong>, producing more than <strong>41,000 edges</strong>, of which about 16,000 contain a defect.</p>
<figure><img alt="Examples of synthetic defects" src="/blog/img/duong-ke-2-pixel/fig_synthetic.png" /><figcaption>Figure 5. The kinds of synthetic defects inserted into the top edge of the same clean image. The red dashed line marks the 16-row limit the model reads. Thin lines and slight brightness-shift bands are deliberately hard to see. Image source: contributor-submitted photos in PIXTA's review queue; defects inserted by our generator.</figcaption></figure>
<p>The benefit is clear: positive data is <strong>unlimited</strong>, the position and thickness of each defect are <strong>known exactly</strong>, and <strong>the 84 real defective images are kept intact for evaluation</strong>. No real defective image gets "burned" on training the classifier.</p>
<h3>3. Synthetic defects are not identical to real ones, so reweight them</h3>
<p>Synthetic data always has a gap from reality. To measure that gap, we trained an auxiliary classifier to tell 135 real defective edges from 4,000 synthetic ones. It reached an AUC of 0.945, meaning the two groups are <em>fairly easy to tell apart</em>. Real defects tend to have much stronger contrast: the color distance between the edge and the inside has a median of 59 for real defects versus 18 for synthetic ones.</p>
<p>If we treated all synthetic defects equally, the model would spend its effort on easy but unrealistic samples. Our fix is to use that same auxiliary classifier to <strong>score how "real-looking"</strong> each synthetic sample is, then upweight the realistic ones and downweight the unrealistic ones.</p>
<p>The nice thing about this approach is that real defects still influence training, but only indirectly through the weights, not directly as training data. Those 135 real defective edges were also taken from other batches of data, not from the evaluation set, so the 84 defective images used to measure results stay separate.</p>
<h3>4. Learn from the false alarms themselves</h3>
<p>The first version of the model, trained only on synthetic defects, still wrongly flagged some good images. We sent the flagged images to reviewers for a re-check, and they confirmed that <strong>218 images actually had no defect</strong>. Most were "natural borders": wood grain, paper backgrounds, skies that darken toward the edge. This is exactly the kind of negative the generator cannot produce, so we added them to training with high weights.</p>
<p>The trap is that these images sit inside the evaluation set itself. Without care, the model would be scored on images it has already seen, and the chosen threshold would look artificially good. We handled this with <strong>cross-fitting</strong>: split the set into 5 folds, group by upload batch so images from the same batch are not split across two sides, and score each image only with a model that was <em>not</em> trained on its fold. The threshold is chosen on these "unseen" scores. When we pick the threshold on the validation set and apply it to the test set, the false-alarm rate stays almost the same (for example 0.50% on validation becomes 0.51% on test).</p>
<h3>A small extra piece: the geometric rule</h3>
<p>When an image is rotated by a few degrees and placed on a white background, four background triangles show up in the corners. Each triangle is tens of pixels thick at one end and tapers to 0 at the other, so looking at the outermost 16 rows, most of the edge length still looks "normal". Instead of forcing the model to learn this kind of defect, we wrote a geometric rule that runs on a 640 px thumbnail (branch 2 in Figure 4):</p>
<ol>
<li>Find the <strong>padding</strong>: regions of nearly pure white (or pure black) connected to the image edge.</li>
<li>The rest is <strong>content</strong>. Fit the smallest <strong>rotated rectangle</strong> around the content.</li>
<li>Flag the image when all three conditions hold:</li>
<li>the content is rotated by 0.5° to 45°;</li>
<li>the content fills at least 90% of that rectangle, meaning it really is a rotated rectangular photo and not an object of arbitrary shape;</li>
<li>the content comes close to all four image edges (margin under 2%).</li>
</ol>
<p>The last condition avoids false alarms on product photos shot on a white backdrop. In those images the white background also connects to the edge, but the object sits in the middle with wide margins, so the rule skips it.</p>
<figure><img alt="Geometric rule: two images flagged and one skipped" src="/blog/img/duong-ke-2-pixel/ex_layout_rule_en.png" /><figcaption>Figure 6. The geometric rule on three images. Orange is the padding, the red box is the rotated rectangle fitted to the content. Left and middle: two images rotated and placed on a white background, satisfying all three conditions, so they are flagged. Right: a product photo on a white backdrop (a good image). The measured angle happens to fall within 0.5–45°, but the umbrella fills only 69% of its box and the margin is 17.8% (black box), so the rule skips it. Image source: contributor-submitted photos in PIXTA's review queue.</figcaption></figure>
<p>On the evaluation set, this rule raised no false alarms among more than 20,000 good images and caught all 4 of the 4 known rotated-image defects. To be clear, the thresholds were tuned on 3 of those 4 images, so 4/4 is not an independent measurement.</p>
<p>Not everything needs machine learning. Sometimes 20 lines of geometry are enough.</p>
<h2 id="s7">Results</h2>
<h3>On the evaluation set</h3>
<p>The evaluation set has <strong>20,367 good images</strong> and <strong>84 clearly defective images</strong>, with labels cleaned once before the experiments.</p>
<div class="scroll"><table>
<thead>
<tr>
<th></th>
<th>False alarms on good images</th>
<th>Defects caught</th>
</tr>
</thead>
<tbody>
<tr>
<td>Production system (DINOv3 + LoRA)</td>
<td>265 images (<strong>1.30%</strong>)</td>
<td>79/84</td>
</tr>
<tr>
<td><strong>EdgeGBM</strong> (default threshold)</td>
<td>48 images (<strong>0.24%</strong>)</td>
<td>77/84</td>
</tr>
</tbody>
</table></div>
<p>False alarms drop <strong>5.5×</strong>. In exchange, by the original labels EdgeGBM misses 7 images, 2 more than the old solution. When we sent all 7 back to reviewers to re-check the labels, only <strong>3 images really needed rejecting</strong>; the other 4 were accepted as fine. So in practice EdgeGBM misses only 3 defects. To compare fairly with the old system (whose misses were not re-reviewed), the tables and charts in this post still use the original labels.</p>
<p>The table above is not the most interesting comparison. More interesting is to put the methods <strong>at the same number of false alarms</strong>:</p>
<figure><img alt="Recall versus false-alarm rate" src="/blog/img/duong-ke-2-pixel/fig_recall_fpr.png" /><figcaption>Figure 7. Defects caught versus false-alarm rate (log axis). The star is the actual operating point of the old solution in production. Data source: PIXTA's internal evaluation set.</figcaption></figure>
<p>At 48 false alarms, the DINOv3 module catches <strong>at most 38 of the 84 defects</strong>. EdgeGBM catches <strong>74</strong>, and <strong>77</strong> with the geometric rule added. The DINOv3 threshold in this comparison was even chosen directly on the evaluation set, which favors DINOv3.</p>
<p>One detail worth noting: <strong>the AUC of all the models is almost identical (0.978–0.989)</strong>. If you look only at AUC, you would conclude the models are equivalent. The difference only shows in the low-false-alarm region, which is also the only region that matters operationally. That is a lesson of its own: <strong>for rare events, do not choose a model by AUC</strong>.</p>
<h3>What about Gemini?</h3>
<p>We also tried asking Gemini directly, "does this image have a border defect?", with several prompt designs. At the same 0.24% false-alarm level, EdgeGBM still catches more defects than Gemini's best setup, which needs 3 API calls per image. To catch more, Gemini has to accept 5 times as many false alarms. The cause is the same old story: the image is downscaled before the model can see the line.</p>
<figure><img alt="EdgeGBM versus Gemini" src="/blog/img/duong-ke-2-pixel/ex_gemini_en.png" /><figcaption>Figure 8. Defects caught and false-alarm rate for EdgeGBM and several ways of using Gemini, measured on a separate test set of 138 real defective images and about 1,500 ordinary production images. Data source: PIXTA internal experiment.</figcaption></figure>
<h3>On real production traffic</h3>
<p>The evaluation set is not fully independent, because its false-alarm images were used as training data, even with cross-fitting. To test on completely fresh data, we sampled <strong>2,000 images</strong> from two days of real traffic.</p>
<p>Among the 994 images in the sample that reviewers had approved as fine, EdgeGBM <strong>raised no false alarm at all</strong>, while the old solution raised 71.</p>
<p>For an image review system, the most important consequence is the <strong>auto-approval rate</strong>. During those two days, border artifacts were the most common reason the machine rejected an image, and the system auto-approved only about 65% of images. Replacing the old module with EdgeGBM <strong>raises that rate by more than 10%, to above 75%</strong>: for every 100 images submitted, reviewers have more than 10 fewer to check by hand.</p>
<h3>Cost</h3>
<p>Each image takes <strong>0.3–0.5 seconds on CPU</strong>, mostly JPEG decoding. No GPU needed. On top of that, every decision is explainable: we can point to which edge and which statistic caused an image to be flagged.</p>
<h2 id="s8">What did not work</h2>
<p>This part is often left out of write-ups, but we find it just as useful:</p>
<ul>
<li><strong>Adding lots more "good" images as negative data did not help, and sometimes made the model worse.</strong> A likely reason is that real defects are still mixed into the pile of images labeled "good" (remember the 22% above). Negatives that are <em>confirmed</em> are worth far more than negatives that are <em>assumed</em>.</li>
<li><strong>Filtering false alarms with a simple contrast threshold did not work.</strong> The threshold removes faint natural borders, but also removes 1/4 of the real defects (the thin lines covering only a segment of an edge).</li>
<li><strong>The three remaining misses, and why we stopped here.</strong> After the reviewers' re-check, EdgeGBM misses only 3 real defects. One image scores just 0.0002 below the threshold. The other two break the design's assumptions: a black bar set back from the edge instead of right at it, and a thick black band occupying only a corner. These two score below 0.1; to catch them, the threshold would have to drop so low that thousands more good images would raise false alarms. The goal of this round of improvement was, from the start, to cut false alarms while keeping recall on par with the old solution. That goal was met. Lowering the threshold to catch these three would push false alarms back up, and cutting false alarms is the very reason we redid this solution. So we accept these three cases.</li>
</ul>
<figure><img alt="The three real defects EdgeGBM misses" src="/blog/img/duong-ke-2-pixel/ex_misses.png" /><figcaption>Figure 9. The three real defects EdgeGBM misses at the default threshold, confirmed by reviewers on re-check. Left: a black bar set back about 45 px from the edge, with image content still outside it, so the edge has no "jump" at all. Middle: a 7 px gray band on a small image (1,170 px); this image scores just 0.0002 below the threshold. Right: a black band about 55 px thick but only in the top-right corner, slanted like a wedge. Image source: contributor-submitted photos in PIXTA's review queue, cropped and enlarged for illustration.</figcaption></figure>
<h2 id="s9">Lesson: when to try classic ML</h2>
<p>Looking back, we drew a simple checklist. If your problem has many of the following traits, try a "classic" baseline before reaching for a foundation model:</p>
<ol>
<li><strong>Where does the signal live?</strong> If it is local, describable with a few statistics, and independent of content, then a model that understands content is the wrong tool.</li>
<li><strong>Does preprocessing kill the signal?</strong> Resizing, cropping, compression: measure how much signal is left <em>before</em> the model sees it. In this problem, <strong>the resize decided whether the model could see the defect, not the model itself</strong>.</li>
<li><strong>Can you generate positive data?</strong> If the defect belongs to a narrow family of shapes, writing a generator is usually much cheaper than collecting and labeling data, and it keeps the real data free for evaluation.</li>
<li><strong>Can you trust the labels?</strong> Re-check both "false alarm" and "miss" samples before concluding the model is wrong. In this problem, 22% of the "false alarms" and 4 of the 7 "misses" turned out to be label errors.</li>
<li><strong>Do operating cost and explainability matter?</strong> A model that runs on CPU in a few hundred milliseconds and can explain every decision is a big advantage in production.</li>
</ol>
<p>This does not mean foundation models have lost their role. It just means each tool belongs in its right place.</p>
<h2 id="s10">Wrapping up</h2>
<p>In an era when almost any problem can be "thrown" at a large model, the most valuable skill may still be the old one: <strong>look closely at the data, understand where the signal lives, then pick just enough tool</strong>. In this problem, 126 numbers computed from 16 pixel rows and a small ensemble of decision trees did better than both a modern backbone and Gemini, need only a CPU to run, and raised the auto-approval rate by more than 10%.</p>
<p>Sometimes, to see a 2-pixel line, you do not need a bigger model. You just need to know where to look.</p>
<p class="data-note">Figures come from an internal evaluation set and a sample of 2,000 production images.</p>
