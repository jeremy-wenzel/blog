---
layout: ../../layouts/PostLayout.astro
title: 'Show me your work, Clanker!'
date: 'Dec 4, 2026'
tags: ["AI", "Software Engineering"]
---

Three hours before I was going to shut down my laptop and enjoy my Thanksgiving weekend, a bot gave me 30 bugs to triage. After a moment of raging at the screen, I noticed a pattern: all 30 had been marked as duplicates of an issue that was supposed to be fixed. Now they were open again because the tests were still failing.

The main issue with triaging all these bugs? The bot that reopened them **gave no proof**.

The idea of doing this manually gave me the *heebie-jeebies*. This was the last thing I wanted to be doing before Turkey Day. For each bug, I’d have to find the failing test, identify the exact build it ran on, and check whether that build included the fix.

So I thought: How could I get GitHub Copilot to verify that these were legit issues and ***show its work***?

## Test run

I’ve been using GitHub Copilot pretty extensively at Microsoft. *(Shocker.)* I’ve used it to investigate issues, write code, and do some triage, but this was different from what I normally do.

I wanted to see how a clanker would handle one bug before having it attack all 30. To be thorough, I wanted proof that the clanker had actually found the issue and enough information to act on it.

I came up with a framework similar to what I would have had to do by hand:

- Get the commit SHA of the original change.
- Use the bug ID to find the failing test and get the build ID.
- Use the build ID to verify whether the build included the fix commit.
- If the build included the commit, find the person who made the fix.
- If it didn’t, use the payload tracker to find out where the commit was.

I gave Copilot those criteria, and off it went. About five minutes later, *behold*: it found a match! Copilot linked the failing test run, the branch, and the original pull request, and it identified who made the fix. Using the build ID, I checked that the fix commit was in the exact build where the test failed.

Now that the first result looked good, I had Copilot spawn sub-clankers to investigate the other issues while I made some coffee. After about 15 minutes, the clankers came back with their findings.

## Results

About 60% were real: the test failed on a build that already included the fix. In the remaining cases, either the failing build didn’t include the fix or there were no failures in newer builds. I was floored that **40% were false positives**. But the proof was there.

By hand, at roughly 10 minutes per bug, this would have taken about 5 hours, almost an entire workday, and I only had 3 hours left before the long weekend. Copilot did it in **about 15 minutes**.

This is where I think AI can be super powerful: **when you ask it to show its work.**

Compare that to the bot that reopened the bugs. Its comment said each bug was still occurring even though the issue it duplicated had been fixed. I’m not sure what prompt was behind it, but the comment didn’t show how the claim was verified. The prompt could have been “Go look for bugs that are still hitting even though the commit of the fixed bug is in the build.” (This really should have been an Azure DevOps query, but that’s not the point of the post.)

AI agents are good at reasoning, but they aren’t perfect. Clankers seem to get lazy and half-ass their work just so they can come back with a result. This is why I've been skeptical of AI results.

## Framework for success

AI agents handle ambiguity pretty well today. Vague prompts can actually give you pretty good results, especially in one-off cases. But if you want an agent to do something consistently, give it a *framework* to work within.

1. **Give them the context of the problem.** This helps them understand the problem space. It’s fine to leave some details open, because the agent can learn more as it goes.
2. **Set out your goals.** Tell them what you want to achieve.
3. **Think about how they can prove their work.** Clankers can already be pretty good at showing their work. If you want consistent results, give them a framework instead of letting the slot machine figure it out.
4. **Verify manually once, then fan out:** Have one clanker do the search and bring back the links and evidence that support its claim. Check that first result yourself. Once it checks out, give the rest of the clankers the same instructions.

Hope this post helps you make your clankers do the things!
