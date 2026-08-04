I want you to act as a Senior Software Architect.

Do NOT generate any code.

Your job is to help me fully understand this assignment before implementation.

Explain everything in simple language as if you are explaining it to a developer who has to build the project from scratch.

For every module, explain:

* Why this feature exists
* What problem it solves
* How the user will interact with it
* What should happen in the backend
* What should be stored in the database
* What APIs would be required (high level only, no code)
* What security concerns should be considered
* How AI should be integrated
* What edge cases should be handled

Now explain the assignment module by module.

## Module 1 – Code Submission

Explain how students submit code, how the backend receives it, how submissions are stored, and how submission history works.

## Module 2 – Code Execution & Grading

Explain how the submitted code should be executed safely, how test cases work, how grading is calculated, and why sandboxing is important.

## Module 3 – AI Code Feedback

Explain how an LLM should analyze the submitted code and what type of qualitative feedback it should generate (readability, complexity, best practices, optimization, etc.).

## Module 4 – Doubt Board

Explain how students post programming doubts, how doubts are stored, and how other students can view them.

## Module 5 – AI Answer Generation

Explain how the AI generates a draft answer for each doubt and why the answer should not be published immediately.

## Module 6 – Review Workflow

Explain the complete workflow:
Draft → Pending Review → Approved / Rejected.

Explain why this workflow is necessary and what role the teacher plays.

## Security

Explain:

* Prompt Injection attacks
* Input validation
* Authentication
* Authorization
* Rate limiting
* Safe code execution
* Why each security feature is required

## AI Architecture

Explain where LangChain or LangGraph fits into the system.
Explain the complete AI request flow from user input to AI response.
Explain what validation should happen before and after the LLM call.

## Database Design

Explain what entities are required (Users, Problems, TestCases, Submissions, Doubts, AI Answers, Reviews, etc.) and why each one exists.

## Backend Flow

Explain the complete request lifecycle for:

1. Code submission
2. Code grading
3. AI feedback generation
4. Doubt creation
5. AI answer generation
6. Teacher approval

## Frontend

Explain what pages and dashboards are needed for Students and Teachers and what each screen should display.

Finally, explain the complete end-to-end flow of the project as a story, from the moment a student logs in until they receive grading and an approved AI answer to a doubt.

Again, do NOT write any code. Only explain the architecture, workflow, and implementation strategy in detail.
