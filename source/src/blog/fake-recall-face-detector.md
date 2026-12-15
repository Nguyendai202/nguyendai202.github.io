---
title: "The 93.75% recall was an illusion: why we rebuilt our face detector"
description: "An automated review system at a stock-content marketplace reported 93.75% recall when counting faces, but the number was inflated by pareidolia and by a second model quietly compensating. Part 1: the system, the goal, the validation data and how much to trust the labels."
date: 2026-12-15
lang: en
translationKey: face-count-1-fake-recall
tags: [computer-vision, content-moderation]
---
<nav class="toc" aria-label="Contents"><a href="#s1">A suspiciously good number</a><a href="#s2">Why count faces</a><a href="#s3">The system then</a><a href="#s4">High recall, but illusory</a><a href="#s5">The goal</a><a href="#s6">Validation data</a><a href="#s7">How good are the labels?</a><a href="#s8">Wrap-up</a></nav>
<aside class="series"><b>Series · Counting faces to review model releases · Part 1 of 4</b><ol><li class="cur">The 93.75% recall was an illusion <span>(you are here)</span></li><li><a href="/blog/from-data-to-loss/">From data to loss function</a></li><li><a href="/blog/two-branches-two-thresholds/">Two branches, two thresholds</a></li><li><a href="/blog/counting-people-not-faces/">Counting people, not faces</a></li></ol></aside>
<h2 id="s1">A suspiciously good number</h2>
<p>Our automated review system reported <strong>93.75% recall</strong> on the error "more faces than model releases allow". A number like that makes it tempting to call the problem solved. It took us a while to understand why it did not describe what the face detector could actually do, and that is why this series exists.</p>
<p>The series has four parts and follows how we improved a face-counting system for video (plus one extension to counting people) at a stock-content marketplace. This part contains no new model. It answers three questions that come before any improvement: what is the system doing, what does the current number really measure, and how far can we trust the data we measure it on?</p>
<h2 id="s2">Why count faces at all</h2>
<p>The number of model releases is not an arbitrary technical constraint. Every recognizable person in a clip needs a signed release that allows the platform to distribute and resell the content. The number of releases submitted with an item is the <em>mrc</em> (model release count), and checking "does the number of people exceed mrc?" is the only technical gate that enforces this. Internally the error is called NG15.</p>
<p>Both kinds of mistake cost something real:</p>
<ul>
<li><strong>Missing a real face lets a violation through.</strong> An item that exceeds mrc is not blocked, and people without a release are distributed and resold. That is legal and contractual risk for the platform.</li>
<li><strong>A false detection blocks a valid item.</strong> Statues, paintings, patterns and objects are mistaken for faces and valid items are returned. The cost is lost revenue and contributor trust.</li>
</ul>
<h2 id="s3">How the system worked</h2>
<p>Each video is sampled into several frames, and every item goes through these steps:</p>
<ol>
<li><strong>Gate 1 (DinoV3):</strong> is there a person in at least one frame? If not, the item is approved early.</li>
<li><strong>Face detection (YOLOv7-face):</strong> two passes, 640 px tiles and the full 3840 px frame, merged with NMS at IoU 0.5.</li>
<li><strong>Gate 2 (Detic):</strong> is there a "person" box, or a face with confidence of at least 0.65? If not, approve early.</li>
<li><strong>Counting:</strong> find the person boxes that contain no face (people whose face is not visible). If there is at most one such person, use the largest number of faces in any single frame; if there are more, add them to the count.</li>
<li><strong>Decision:</strong> count ≤ mrc means approve, count &gt; mrc means reject.</li>
</ol>
<h2 id="s4">High recall, but illusory</h2>
<p>On the production validation set this system reached 93.75% recall for NG15, with a false-detection rate of 15.48%: roughly one valid item in six was rejected wrongly. Two things make the 93.75% suspect.</p>
<h3>Reason 1: seeing faces where there are none</h3>
<p>The old face detector (yolov7-w6-face, trained on WIDER FACE) fires on many face-like objects, and with confidence higher than that of real faces on average. Two stone statues never seen in training scored 0.87 to 0.89. A carved gold statue scored 0.864. The head of a guinea pig scored 0.744. All are far above the rejection threshold of 0.65.</p>
<p>This is pareidolia, the tendency of neural networks to "see" faces in things that are not faces, and it matches what the literature says about shortcut learning (Geirhos et al., <em>Nature Machine Intelligence</em>, 2020) and about pareidolia in vision models (Hamilton et al., ECCV 2024). For measurement it has a nasty consequence: an item rejected because of a statue still counts as "caught", even though the model did not recognize the right thing.</p>
<h3>Reason 2: another model quietly compensates</h3>
<p>The system does not rely on face boxes alone. When Detic finds a person that no face box matches, the counting step still adds that person. For example, when a person's face is mostly hidden or turned away, the face branch produces no box for them, yet Detic still detects a person at that spot and the counting step includes them. The item is still rejected, and rightly so. The decision is correct, but not thanks to the face detector.</p>
<p>Put together: 93.75% is the recall of the <em>whole system</em>, partly thanks to face-like objects being detected and partly thanks to Detic. It is not the capability of the face detector, so it cannot serve as a baseline for knowing how much better a new detector is.</p>
<h2 id="s5">Setting the goal before improving anything</h2>
<p>So we fixed four things before writing any code:</p>
<ul>
<li><strong>Goal:</strong> raise <em>accept recall</em> by 8 percentage points over the current system. Accept recall is the share of valid items that are correctly approved, the complement of the wrongful-rejection rate. In parallel, find a "reasonable" NG15 recall to use as a benchmark in place of 93.75%.</li>
<li><strong>Evaluation data:</strong> the full production validation and test sets (18,180 and 19,264 items), not a hand-picked subset. This is a trap we fell into on an earlier project (see Part 4). No leakage: every new source of hard negatives and hard positives is cross-checked against both sets before training.</li>
<li><strong>System constraint:</strong> process at least 3,000 items a day without raising cost. So the improvement has to happen at training time (augmentation, data) or offline, not in run-time compute.</li>
<li><strong>Criteria:</strong> measure with accept recall and NG15 recall on the production validation set.</li>
</ul>
<p>Expected value: about 11% more items approved automatically (9 points come directly from this error, the other 2 need cross-constraints with other errors lifted), the same approach carries over to the photo review system, and system cost does not increase.</p>
<h2 id="s6">Validation data: faces span a 138× size range</h2>
<p>The production validation set has 18,180 items, 90% of them at 4K or higher. The content mixes studio shots (controlled light, clean backdrops) with everyday footage (natural light, backlighting, low light), indoors and outdoors, from offices and homes to sports, events and festivals. The subjects are just as varied: people of all ages and poses mixed with objects, landscapes, animals, statues and models. That variety is why the set contains so many different kinds of hard negatives.</p>
<p>We measured face sizes over the whole set: 114,007 face boxes in 5,736 items that contain faces. The smallest side is about 19 px, the largest about 2,625 px, a ratio of roughly 138, and the median is 307 px.</p>
<figure class="fig"><img alt="Range of face sizes in the validation set, log scale" src="/blog/img/dem-mat/fig_facesize_en.png" /><figcaption>Figure 1. Range of face sizes in the validation set. With a 4K frame resized to 1280 px (factor 3.0), the smallest face shrinks to about 6 px; at the other end, the largest face does not fit in a single 640 px tile. Both numbers are estimates from simple division, not direct measurements.</figcaption></figure>
<p>A range this wide motivates the two-branch design in Part 2: look at the whole frame to keep layout and large faces, cut tiles to keep resolution for small ones.</p>
<h2 id="s7">How good are the labels?</h2>
<p>Before improving the model, we asked a more uncomfortable question: how much can we trust the labels we score against? Cross-checking 173 items recorded as "missed NG15" revealed three problems:</p>
<ol>
<li><strong>Reviewer mistakes.</strong> In 5 of 173 cases (2.9%) the reviewer themselves had noted "Human rejected wrongly". A video with no people at all had once been labeled a face violation.</li>
<li><strong>Labels not updated.</strong> 54 cases (31.2%) were rejected for a missing model release that was added later, but the ground truth did not follow: a sync delay between the release management system and the snapshot of the validation set. Another 10 cases (5.8%) are disagreements between the AI logic and the reviewer.</li>
<li><strong>Inconsistent labeling.</strong> Only 70% agreement on a set of 2,000 cross-reviewed footage items. And 65% of the 275 most recently reviewed items were changed from NG15 to approved.</li>
</ol>
<p>We are not alone. Northcutt, Athalye and Mueller (NeurIPS 2021) found 3.3% label errors on average in the 10 most popular test sets in the field, enough to reverse the ranking of models once labels are fixed. For our problem, label error is a ceiling that no architecture or amount of data can break.</p>
<p>The standard data-centric practice (Andrew Ng) puts a first step ahead of everything: at least two independent annotators, measure their agreement and agree on definitions. Skipping it causes "data cascades", label errors that spread silently and amplify into production failures (Sambasivan et al., CHI 2021). We could not redo all the labeling, but we did clean the labels and release counts against source tables, and Part 3 describes the result.</p>
<h2 id="s8">Wrap-up</h2>
<p>Three things before improving anything:</p>
<ol>
<li><strong>Know what the number measures.</strong> 93.75% is the recall of the whole system, partly thanks to statues being detected as faces and partly thanks to Detic. Find a separate yardstick for the component you plan to improve.</li>
<li><strong>Measure on all the production data</strong>, not on a hand-picked subset.</li>
<li><strong>Labels have error bars.</strong> Almost a third of the "missed" cases were just labels that had not been updated.</li>
</ol>
<p class="next"><span>Next part</span><a href="/blog/from-data-to-loss/">From data to loss function →</a> The two-branch design, the training data, two mining procedures, and why one loss function decided eight points of recall.</p>
<p class="data-note">Figures come from the validation and test sets of an automated review system at a stock-content marketplace, from internal analysis sessions. Example images are not included.</p>
