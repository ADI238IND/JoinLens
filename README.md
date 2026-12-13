# JoinLens
[Try JoinLens in your browser](https://adi238ind.github.io/JoinLens/)

**What did the student think the database would do?** JoinLens explores that question with six adaptive SQL challenges. Designed for SVC AIML Buildathon 2026, problem 01, by Aditya Singhal with AI assistance in design, implementation, testing and documentation.

## Run
Download the repository ZIP, extract it, then open index.html in a modern browser. Keep engine.js and studio.js beside it. No server, network, API keys or installation required. All responses stay in memory. Refreshing starts over.

## Try the counterexample
1. On the first case, choose **3**. The actual answer is **2**. Counting a match between two missing keys would produce 3.
2. Inspect the smallest contrast: one NULL key in each table. SQL pads the left row, but COUNT(b.id) ignores the resulting missing ID.
3. Open **Experiment**. Change the third ticket key to 1. That ticket now has two real partners and the count becomes 4.
4. Continue through six cases. Expand missed queries in the review before printing.

## Inside the model
engine.js enumerates 9 left columns × 11 right columns × 2 join types × 2 aggregates. IDs are non-null and unique within each table. Each of six hypotheses predicts a count. The response likelihood assigns 0.92 to that count and splits 0.08 across the nine alternatives. Bayes' rule updates a uniform prior, followed by 4% uniform mixing to allow changes. Selection maximizes expected information gain in bits minus 0.003 per input row, excluding previous cases. The contrast search minimizes total retained rows over all non-empty subsets of both inputs under the same query.

studio.js renders the trace and a separate sandbox. The review ranks alternate rules by how many mistakes they explain, breaking ties in rule order. Estimates show the current model state, which can differ from the historical review.

## Verify
Run **npm test** with Node 24 (no npm install). test.js independently compares every case to SQLite, checks every applicable contrast and simulates six consistent responders. The app uses no runtime packages. No personal data or third-party datasets are included.

## Limits
This is a small diagnostic for equality joins. An answer can fit multiple explanations. Likelihoods are design assumptions, not estimates learned from students. Synthetic recovery tests are a consistency check, not evidence of classroom effectiveness. A useful next trial would compare delayed transfer on unseen joins against random practice.
