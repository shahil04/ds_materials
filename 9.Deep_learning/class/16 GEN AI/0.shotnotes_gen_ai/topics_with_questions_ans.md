what is LLM?
ans: next word prediction  baesd on probabiliy
what is tokenizations tokenids
Pretraining & self-supervision
Memorization vs. generalization
The post-training pipeline:** Pretraining → Supervised Fine-Tuning (SFT) → Preference / Reinforcement Training → Deployed Assistant.
 SFT, RLHF, RLAIF, preference optimization 


KV caching 
2. Sampling & Generation Parameters --> Temperature, Top-P, Top-K & Penalties

quality / cost / latency trade-off of llm

---
- The Context Window

A context window is the amount of information an LLM can consider during a single interaction.
System instructions.Conversation history.User prompts.Documents and uploaded,files.,Examples.,Tool outputs.,Generated responses.

Example: When you upload a PDF and ask questions about it, the relevant document content and your questions occupy context.

2. Context ≠ Knowledge ≠ Memory
Term

Meaning

Context

Information available in the current interaction.

Model Knowledge

Patterns and information learned during training.

Long-term Memory

Information saved for use across future conversations, when supported.

Context window = Information available during an interaction.

Model knowledge = What the model learned during training.

Memory = Information saved for future use.

Larger context does not guarantee better retrieval.

In short: Use a larger-context model when you need to process more information. Use summarization, retrieval, and relevant document selection when you need the model to focus on important information.


---

**Module 9 — 09 · LLM Capabilities & Failure Modes (M1.9 · 1 session)** 

* **Common strengths:** Understand common strengths: summarization, text transformation, extraction, classification, semantic understanding, coding, translation, brainstorming, working with unstructured information, and few-shot adaptation.
* **Common failure modes:** Understand common failure modes: hallucination, arithmetic mistakes, brittle reasoning, instruction-following failures, prompt sensitivity, context failures, outdated knowledge, nondeterminism, and confident incorrect answers.
* **Why hallucination happens:** Understand hallucination mechanistically: an LLM is trained to generate a likely continuation, not to independently verify that every generated statement is true, which makes fluent incorrect answers possible.
* **Asking "how reliably?" instead of "can it?":** Adopt the engineering question: instead of “Can GPT do this?”, ask “How reliably does this model perform this task under the conditions of my application?”




**Module 11 — 11 · Benchmarks & Leaderboards (M1.11 · 1 session)** 

* **What a benchmark is:** Understand what a benchmark is: a fixed set of tasks with a fixed scoring method, used to measure different models against the same yardstick.

* **Benchmarks quoted on model cards:** Recognize the benchmarks quoted on model cards — knowledge and reasoning tests such as MMLU and GPQA, coding tests, and mathematics tests — and know roughly what each one measures.
* **Kinds of leaderboard:** Read the main kinds of leaderboard: human-preference rankings such as LMArena/Chatbot Arena, aggregated capability/cost/latency dashboards, and open-model leaderboards.
* **Why rank does not transfer:** Understand why a leaderboard rank rarely transfers to your application: different prompts, different tasks, averaged scores, and someone else's definition of a good answer.
* **What inflates published scores:** Understand the pitfalls that inflate published scores: data contamination, saturated benchmarks, overfitting to public test sets, and favorable run configurations.
* **From leaderboard to shortlist:** Use benchmarks and leaderboards for the one thing they do well — narrowing a crowded field to a shortlist — and then judge the shortlist on your own examples.
* **Try it:** Shortlist three models from a leaderboard for a task you care about, then compare their published scores against how they perform on ten of your own examples.
* **Outcome:** Read benchmark tables and leaderboards without being misled by them, and turn them into a shortlist rather than a decision.

Module 11: Benchmarks & Leaderboards

1. What is a Benchmark?
A benchmark is a fixed set of tasks with a fixed scoring method used to evaluate and compare AI models.

- It provides the same test to different models.
- It measures model performance using a common standard.
- It helps identify model strengths and weaknesses.

Example: If Model A scores 85% and Model B scores 75% on the same benchmark, Model A performed better on that test.

Module 11 – Important Benchmark & Leaderboard Links

Here are the official websites and resources to explore AI benchmarks and compare LLMs.

1. AI Model Leaderboards

1. LMArena (Chatbot Arena) – Human-preference model rankings

https://lmarena.ai/ (https://lmarena.ai/?utm_source=chatgpt.com)

2. Hugging Face Open LLM Leaderboard – Open-model performance comparisons

Open LLM Leaderboard (https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard?utm_source=chatgpt.com)

3. Artificial Analysis – Model intelligence, pricing and speed comparisons

Artificial Analysis (https://artificialanalysis.ai/?utm_source=chatgpt.com)

4. LiveBench – Frequently updated LLM benchmark

LiveBench (https://livebench.ai/?utm_source=chatgpt.com)

2. Benchmark Websites

Benchmark | Official link
MMLU | MMLU (https://github.com/hendrycks/test?utm_source=chatgpt.com)
GPQA | GPQA (https://github.com/idavidrein/gpqa?utm_source=chatgpt.com)
HumanEval | HumanEval (https://github.com/openai/human-eval?utm_source=chatgpt.com)
MBPP | MBPP (https://github.com/google-research/google-research/tree/master/mbpp?utm_source=chatgpt.com)
GSM8K | GSM8K (https://github.com/openai/grade-school-math?utm_source=chatgpt.com)
MATH | MATH (https://github.com/hendrycks/math?utm_source=chatgpt.com)

3. Model Cards and Documentation

- Hugging Face Models (https://huggingface.co/models?utm_source=chatgpt.com) – Explore model cards.
- OpenAI Models (https://platform.openai.com/docs/models?utm_source=chatgpt.com) – Model capabilities and documentation.
- Google Gemini Models (https://ai.google.dev/gemini-api/docs/models?utm_source=chatgpt.com) – Gemini model documentation.
- Anthropic Claude Models (https://docs.anthropic.com/en/docs/about-claude/models/overview?utm_source=chatgpt.com) – Claude model documentation.

4. Practical Exercise

Use these three websites:

1. LMArena (https://lmarena.ai/?utm_source=chatgpt.com) – Find top-ranked models.
2. Artificial Analysis (https://artificialanalysis.ai/?utm_source=chatgpt.com) – Compare cost, speed and intelligence.
3. Hugging Face (https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard?utm_source=chatgpt.com) – Compare open models.

Your task: Select three models, test them on ten identical prompts, and identify which performs best.

Remember: Leaderboard rank gives you a shortlist. Your own testing gives you the final decision.


-----
---
---
## Working with LLM APIs (Orchestration)
Turn individual LLM calls into reliable software workflows — messages, streaming, structured outputs, tools, multi-step orchestration, concurrency, failure handling, and observability. RAG and agents come later.

call a model, get structured output, use a tool, handle failures
This is the core of the daily work: calling models, getting structured output, tool use, retries, streaming, handling rate limits and timeouts.


1. LLM --> hugging-face, OLLAMA, (for large system fine tune --> Vllm , SGLag)
- inference

- famous LLM -->free( gemma, llama,mistrial,falcon,qwen) --> cpu based vs gpu based  (openrouter, freellmapi,apiall)

- indivisual library for LLM API (paid(Call OpenAI/Anthropic SDK, gemini,groq))

- single library for ALL LLM
- Langchain (alternative LlamaIndex and Haystack lead for retrieval-heavy RAG, CrewAI and AutoGen fit multi-agent workflows, PydanticAI works well for minimal type-safe code, and Flowise is handy for visual building, DSPy as a more declarative approach)

- https://sites.google.com/view/phase1-working-with-llm/full-page-embed?read_current=1 
- https://sites.google.com/view/level-1-llm-101-interactive/full-page-embed?read_current=1 

- **IN Langchain or LLM words and components**
- code and concept 
1. models, messages, system instructions, user/assistant roles, response objects, stop reasons, and usage metadata.
2. APIs are stateless , or maintain conversation history explicitly
3. environment variables, .env files,
4. streaming output
5. LangChain fundamentals
```
https://docs.google.com/document/d/1wPxUlo13_hW_ks8qNP_ASghlPHJegTFClwUnUCJTNT4/edit


**Langchain Curriculum:**
Fundamentals: Components, Models, Prompts, Output Parsing, Runnables/LCEL, Chains, and Memory.
RAG Applications: Document Loaders, Text Splitters, Embeddings, Vector DBs, Retrievers, and a hands-on project.
AI Agents: Tools, Toolkits, Tool Calling, and building an agent from scratch.
Best Practices: Use the latest version (e.g., v0.3), focus on concepts behind the scenes rather than copy-pasting code, and follow the 80/20 rule.

https://shahil04.medium.com/generative-ai-using-langchain-genai-for-beginners-cswithshahil-class-1-5fa7d49745d2

![](https://miro.medium.com/v2/resize:fit:498/format:webp/1*471P2fxxLJBgl9D4ZCWpzA.png)

Part 2: RAG (Retrieval-Augmented Generation) Applications

![](https://miro.medium.com/v2/resize:fit:576/format:webp/1*zR_wsK7SDML515ZGsAKFSA.png)

Part 3: AI Agents
![](https://miro.medium.com/v2/resize:fit:542/format:webp/1*zS5WDcKxDp6U9PofxX992g.png)
```