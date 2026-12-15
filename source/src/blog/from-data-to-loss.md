---
title: "From data to loss function: eight points of recall from a two-branch face detector"
description: "Adding hard negatives to the data made recall drop; changing the loss function brought it back up. Part 2: the full and tile branch design, training data, two hard positive/negative mining procedures, and why Varifocal Loss in place of BCE delivered +8.06 points of accept recall."
date: 2026-12-15
lang: en
translationKey: face-count-2-data-to-loss
tags: [computer-vision, object-detection, loss-functions]
---
<nav class="toc" aria-label="Contents"><a href="#s1">Two-branch design</a><a href="#s2">Training data</a><a href="#s3">Training setup</a><a href="#s4">First training</a><a href="#s5">Where it fails</a><a href="#s6">Two mining procedures</a><a href="#s7">Round 1: recall drops</a><a href="#s8">The culprit: BCE</a><a href="#s9">Remaining ceiling</a><a href="#s10">Wrap-up</a></nav>
<aside class="series"><b>Series · Counting faces to review model releases · Part 2 of 4</b><ol><li><a href="/blog/fake-recall-face-detector/">The 93.75% recall was an illusion</a></li><li class="cur">From data to loss function <span>(you are here)</span></li><li><a href="/blog/two-branches-two-thresholds/">Two branches, two thresholds</a></li><li><a href="/blog/counting-people-not-faces/">Counting people, not faces</a></li></ol></aside>
<h2 id="s1">Design: two complementary branches</h2>
<p>Part 1 ended with an honest baseline and a face-size range 138 times wide. This part is about what we did next, and it includes a stretch where adding good data made results worse.</p>
<p>Two core design decisions:</p>
<ol>
<li><strong>Train our own face detector</strong>, adapted to production data, instead of using a model trained on WIDER FACE as is.</li>
<li><strong>Split inference into two complementary branches</strong> instead of one shared model.</li>
</ol>
<ul>
<li>The <strong>full branch</strong> resizes the whole image to the network input size and detects once. Strengths: it keeps layout, spatial relations and large objects. Weakness: small objects lose detail when resized.</li>
<li>The <strong>tile branch</strong> (following the SAHI technique) cuts the image into 640×640 tiles with 0.2 overlap and detects on each. Strengths: it keeps the effective resolution for small objects. Weaknesses: it loses distant context, and boxes get duplicated or cut across tiles.</li>
</ul>
<p>The two run in parallel and a size-aware merge combines their output (details in Part 3). The basis is the SAHI paper (Akyon et al., ICIP 2022): slicing both at fine-tuning and at inference raised AP by up to 12.7–14.5% on the small-object datasets in that paper. We treat it as a hypothesis, not as proof for our own data.</p>
<h2 id="s2">Training data: two sources, five decisions</h2>
<p>Neither source is enough alone. Our in-house data (labeled in Roboflow, COCO format) already has hard negatives such as statues, banknotes, paintings and mannequins in 47% of its images. WIDER FACE (from Roboflow Universe) has no hard-negative images at all:</p>
<div class="scroll"><table>
<thead>
<tr><th>Source</th><th>Images</th><th>Face boxes</th><th>With negatives</th><th>Median box</th><th>Faces/image</th></tr>
</thead>
<tbody>
<tr><td>In-house</td><td>2,973</td><td>4,250</td><td>47% of images</td><td>72.4 px</td><td>2.70</td></tr>
<tr><td>WIDER FACE</td><td>16,103</td><td>199,077</td><td>0%</td><td>15.0 px</td><td>12.36</td></tr>
</tbody>
</table></div>
<p>The in-house data is too small to generalize well, but it teaches the model <em>what is not a face</em>. WIDER FACE adds volume and diversity, but has no hard negatives and its faces are too small (median 15 px) to truly recognize. That led to five decisions:</p>
<ol>
<li><strong>Use both sources.</strong> In-house data teaches "not a face" (47% of images have negatives), WIDER FACE adds volume and diversity.</li>
<li><strong>Filter WIDER FACE to faces of at least 40 px.</strong> 40 px sits between the size where recognition starts to degrade (32 px) and the need to keep enough useful data. It drops 65% of the boxes but only 5.4% of the images.</li>
<li><strong>Oversample in-house data ×5</strong> (with symlinks), to keep 100% of WIDER FACE's diversity while rare hard negatives still show up often enough.</li>
<li><strong>Tile only the in-house images.</strong> They are real 4K footage. WIDER FACE is already tight crops, and tiling them further is pointless.</li>
<li><strong>Split train/validation by original image.</strong> If tiles of one image land in both sets, the measured recall is inflated.</li>
</ol>
<h2 id="s3">Training setup</h2>
<p>The settings below are from the early training rounds, run with the Ultralytics framework. The checkpoints evaluated in Part 3 are later versions of these, after more mining rounds.</p>
<ul>
<li><strong>Color (HSV):</strong> stronger than the default, to produce dark images, color shifts and strongly changing light, following the conditions seen in Part 1.</li>
<li><strong>Mosaic:</strong> stitching four images can make faces too small, create unnatural scale and context, distort crowd density and cut faces oddly (the YOLO5Face paper notes mosaic can hurt performance on small images). We enable it only lightly (0.1) and only in the last epochs.</li>
<li><strong>Rotation:</strong> added horizontal and vertical rotation, with the ratio tuned so that horizontal rotation makes up about 85% of the batch, matching the real orientation distribution.</li>
<li><strong>Scale per branch:</strong> off for the tile branch, because the faces are already small and enlarging blurs while shrinking blurs too. The full branch keeps 0.3, since the originals already contain many large faces.</li>
<li><strong>Initialization and optimizer:</strong> every run is pretrained from WIDER FACE and trains the whole architecture (no frozen backbone), with Adam at an initial learning rate of 1e-4 and ReduceLROnPlateau, which halves the learning rate if the validation loss does not improve for 3 epochs.</li>
<li><strong>Loss:</strong> we kept the Ultralytics default: CIoU (box), DFL (Distribution Focal Loss) and BCE (classification). This becomes the crux below.</li>
</ul>
<h2 id="s4">First training: a new baseline</h2>
<p>The full branch trained at size 1920 and kept the original boxes (labels in original-image coordinates, no cropping). The tile branch trained on 640×640 tiles cut with SAHI, keeping only label boxes with at least 70% of their area inside the tile relative to the original box, to drop boxes that were cut off too much.</p>
<p>Result on the production validation set: <strong>accept recall up 6.4 points</strong> over the old system, and <strong>NG15 recall at 68.66%</strong>. The second is far below the 93.75% of Part 1, but it is the honest baseline, and every later improvement is measured from here.</p>
<h2 id="s5">Where does the model fail?</h2>
<p>Instead of guessing, we looked at the errors directly. Of 200 confirmed misses, 104 were complete misses (confidence zero), matched by IoU at the <em>exact location of the real face</em>, not "some box somewhere in the frame". Of 394 confirmed false catches, 239 (61%) fell into seven groups with no training data at all.</p>
<figure class="fig"><img alt="Miss and false-catch groups" src="/blog/img/dem-mat/fig_errors_en.png" /><figcaption>Figure 1. Error groups after the first training. Left: misses. Right: false catches, where orange marks groups with no training data and gray marks the group that already had 275 images or more. A case can belong to more than one group, so the bars do not add up to the number of cases.</figcaption></figure>
<p>The miss groups are faces turned fully to the side (only the ear and cheek visible), faces mostly covered by a net, wire or object, faces only a few tens of pixels in a far corner, and frames rotated 90° by metadata even though the face is frontal. The false-catch groups include a portrait printed on a banknote (0.73), a red wrapped candy (0.64), the folds of a black glove (0.60) and a CGI clown face (0.79). The remaining three groups (statues and mannequins, plants, animal faces) already had at least 275 images each in the training set, so no more mining was needed.</p>
<h2 id="s6">Two parallel mining procedures</h2>
<p>Both procedures mine the old validation and test archive we already had (over 50,000 footage items, with no leakage into production), but they branch in two directions.</p>
<h3>A. Fixing misses (hard positives)</h3>
<ol>
<li>Run a pipeline we wrote (with help from Claude) that uses hashing to pick distinct frames within one video, and CLIP to match semantics across videos, to mine frames suspected to be misses by error group.</li>
<li>Run the current system on those frames and drop the ones the model already detected correctly. This leaves <strong>439 real-miss images</strong>. The distribution is estimated from group ratios (not real counts): side-turned 132, occluded 102, small and far 61, tilted head 41, rotated frame 35, unusual pose 30, lying sideways 21, extreme close-up 17.</li>
<li>First human review removes wrongly mined or unsuitable images.</li>
<li>Boxes are labeled automatically with YOLOv7 plus Gemini.</li>
<li>Second human review fixes box tightness and confirms the final labels.</li>
<li>Add to training for both branches.</li>
</ol>
<h3>B. Fixing false catches (hard negatives)</h3>
<ol>
<li>Based on the seven confusor groups from the EDA step (illustrations, fabric folds, object patterns, food texture, masks and robots, rocks and terrain, bubbles and droplets).</li>
<li>Build a new subset from the old validation set, run the new system and collect the objects being falsely detected. The distribution is close to the 394-case sample, confirming a consistent pattern rather than noise.</li>
<li>Check both sets (production validation and the new subset): both show many false catches in the <strong>tile branch</strong>. The cause: both the training images and the inference images of the tile branch are cropped, so they lack context and surrounding text, and the model gets confused. <strong>92% of false catches came from the tile branch.</strong></li>
<li>Add everything collected to the tile branch and retrain.</li>
</ol>
<h2 id="s7">Round 1: more hard negatives, accept recall drops again</h2>
<p>The first round had two opposite halves. NG15 recall rose to <strong>74.02%</strong> (+5.36 points over the first training), as expected. But <strong>accept recall fell by 1.4 points</strong>, meaning more valid items were rejected wrongly, the opposite of what hard negatives are for.</p>
<p>Analyzing the cause showed the picture had flipped: this time <strong>70% of false catches came from the full branch</strong> and only 30% from the tile branch (versus 92% from tile before). The hard negatives had an effect, but not a strong enough one. Without adding them, the false-catch rate would have grown even more as we piled on new training data.</p>
<h2 id="s8">The culprit: BCE, and a loss that tells hard from easy</h2>
<p>The suspect was the classification loss. Binary cross-entropy (BCE) gives every sample a loss by the same formula, easy or hard:</p>
<p><code>BCE = −[ y·log(p) + (1−y)·log(1−p) ]</code></p>
<p>where p is the model's predicted probability and y the true label (0 or 1). When easy negatives dominate by count (most locations in an image are not faces), their total gradient still overwhelms the few important hard negatives. BCE also ignores box quality.</p>
<p>Varifocal Loss (VFL) is an IoU-aware loss:</p>
<p><code>VFL = −q·log(p) − (1−q)·p<sup>γ</sup>·log(1−p)</code></p>
<p>where q is 0 for negatives and the IoU between the predicted box and the ground truth for positives, and γ is the focusing parameter. For easy negatives (low p), p<sup>γ</sup> is small so the loss nearly switches off. For hard, confidently wrong negatives (high p), p<sup>γ</sup> is close to 1 so the gradient is kept. For positives, VFL adds a bonus for how well the box fits the ground truth.</p>
<figure class="fig"><img alt="Loss at a non-face location by predicted probability, BCE and Varifocal" src="/blog/img/dem-mat/fig_loss_en.png" /><figcaption>Figure 2. Loss at a non-face location as a function of the predicted "face" probability. Illustrated with γ = 2 (not the value we configured). At p = 0.05, BCE gives 0.051 and VFL gives 0.0001. At p = 0.8, BCE gives 1.61 and VFL gives 1.03. The ratio between the loss of a hard negative and an easy one grows from about 31× (BCE) to about 8,000× (VFL).</figcaption></figure>
<p>In short, VFL "turns down the easy crowd and amplifies exactly the hard part", with box quality built in. We switched from BCE to VFL and retrained. The result: <strong>accept recall rose back by 3.06 points, NG15 recall rose further from 74.02% to 75.68%, and false catches also fell</strong>. There was no trade-off.</p>
<figure class="fig"><img alt="NG15 recall and accept recall across three trainings" src="/blog/img/dem-mat/fig_progress_en.png" /><figcaption>Figure 3. Progress across the three trainings. Accept recall is shown as points gained over the old production system; NG15 recall is an absolute value. The dotted line is the estimated recall ceiling of 79.66%.</figcaption></figure>
<p>Cumulatively, accept recall is up <strong>8.06 points over the old system</strong> (6.4 − 1.4 + 3.06), beating the 8-point goal set at the start, and NG15 recall is up 7.02 points over the first training (from 68.66% to 75.68%).</p>
<p>The lesson: <strong>adding hard negatives to the data is necessary but not sufficient.</strong> If the loss still lets easy negatives dominate the gradient, the model does not actually learn from the part of the data that matters. Review the whole loss and optimization pipeline, not just the data.</p>
<h2 id="s9">The recall ceiling and what remains</h2>
<p>We also estimated the recall ceiling: with the current pipeline (sampling 1 frame per second), the estimated ceiling is <strong>79.66%</strong>. What remains is 78 cases (2.88%) that could still be improved, concentrated in three familiar error groups: partially occluded faces (33 cases), faces turned fully to the side (29) and small, far faces (12). A case can belong to more than one group.</p>
<p>The notable thing is that this ceiling belongs not to the model but to <em>the whole pipeline</em>. When a face never lands in a sampled frame, no detector can rescue it.</p>
<h2 id="s10">Wrap-up</h2>
<ol>
<li><strong>Look at the errors directly before mining data.</strong> The error-group chart turned "add more data" into two procedures with clear goals.</li>
<li><strong>Hard negatives need a loss that knows how to use them.</strong> With the same data, switching BCE to VFL turned −1.4 points into +3.06.</li>
<li><strong>Break errors down by branch after every round.</strong> The errors jumped from 92% in tile to 70% in full after one round, and without that breakdown we would have fixed the wrong place.</li>
</ol>
<p class="next"><span>Next part</span><a href="/blog/two-branches-two-thresholds/">Two branches, two thresholds →</a> Once both branches are trained: each branch needs its own threshold, and is the tile branch worth keeping on video?</p>
<p class="data-note">Figures come from an internal seminar on improving the face detector, measured on the production validation set (18,180 items) before label cleaning, using the whole-system accept recall and NG15 recall metrics. The numbers in Part 3 use a cleaned set and a metric separated by the face-counting rule, so they do not match this part.</p>
