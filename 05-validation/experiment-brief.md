# The Validation · FinWise

> Module 5 · Run Advanced Experiments Beyond A/B Testing. The experiment brief that tests the bet.

## Method

**Method:** A/B Test

**Why:** This method fits because FinWise trial users are separate businesses with their own private data, so one user's experience doesn't affect another's (no spillover, no need for Geo or Switchback). The change is one clear variable, goal-setting on or off, and the effect shows up within the trial window, so we don't need a long-running Holdout. A standard A/B test gives the cleanest causal read.

_____

## Hypothesis + primary metric

If we enable goal-setting for trial users who have imported their data, we expect more of them to return in week 2 of their trial.

**Primary metric:** % of imported trial users who return in week 2. We measure week-2 return instead of goal-setting rate because the control group can't set goals, so that rate would be 0% by design.

**Success threshold:** A 30% relative increase in week-2 return rate among imported trial users vs control (e.g. 40% → 52%), measured over ~2.5 months of enrollment. Anything below 30% is a Modest Win → iterate.

_____

## Guardrail + read date

- **Guardrail:** Trial-to-paid conversion in the test group must not fall below control. With only ~2% converting, it's read directionally. Any drop gets investigated before shipping.
- **Read date:** 3 months after launch, no earlier: about 10 weeks to enroll ~260 imported trial users per group, plus 2 weeks for the last group to reach week 2. Covers multiple full weekly cycles. Avoid a window that straddles a holiday rush.

_____

## Next moves

- **If it clears your threshold:** Ship the feature! Roll it out to all users
- **If it doesn't:** If few people set goals, the problem is discovery or the prompt, not the idea, so I would iterate on that. If they set goals and still don't come back, goals aren't the hook.

_____
