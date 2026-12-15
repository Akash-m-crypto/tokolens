# Retrospective — working draft

I am recording the experience as I build. These notes are not the final five 150–400-word answers.

## 1. Hardest bug and how it was found

The first draft-persistence implementation updated React state directly inside effects. Running lint exposed two errors before I moved on to the remaining checks. The fix separates browser-only initialisation from server rendering, restores the draft in a lazy initializer and persists edits from user actions. Regression tests cover saved drafts, corrupted data, blocked storage and incomplete numeric edits. I then manually confirmed that a distinctive request count survives refresh.

I will revisit whether this was the hardest bug at the end of the assignment.

## 2. A decision I reversed

My initial idea included uploading conversations and judging model answers, hallucinations and whether another model would have performed better. After discussing the evidence needed, I narrowed the scope to a cost optimiser. The report now presents potential savings under explicit assumptions, rather than claiming to audit model performance.

## 3. Intake prompt evolution

I have not implemented AI intake yet. I will add an actual input that broke an early prompt, the change I made and the resulting validation once that work exists.

## 4. How I used AI coding tools

I used ChatGPT/Codex for requirement analysis, architecture discussion, scaffold and implementation generation, pricing research, test development and debugging. This repository includes AI-generated code and documentation that I am responsible for reviewing and understanding.

One error I caught by running the generated project was the effect-based draft persistence: it failed the installed React lint rule. I shared the output, revised the implementation with assistance and checked the resulting behaviour. I installed dependencies, completed GitHub authentication, pushed commits and manually verified baseline costs and draft persistence. Automated checks also ran through the development tools.

I do not treat generated model rankings or savings claims as proof. The current recommendations use cited prices, documented task-tier judgments and explicit assumptions. Further review, production integration and user conversations remain my responsibility.

## 5. Self-ratings

I will supply my own ratings and reasoning for discipline, code quality, design sense, problem-solving and product thinking after completing the assignment.
