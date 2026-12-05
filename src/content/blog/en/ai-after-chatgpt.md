---
title: "Why did AI seem to speed up after ChatGPT arrived?"
description: "A series prologue tracing the path from Transformer research to the follow-up questions that brought AI into everyday work."
pubDate: "2026-11-28"
tags: ["AI", "ChatGPT"]
lang: "en"
---

![Research papers flowing into a chat window beside a developer](/images/ai-after-chatgpt/cover.webp)

When I got stuck coding, I used to Google the error message and land on Stack Overflow. Now I can paste the code that failed and the error into a chat window together. If the answer doesn't fit my setup, I can ask, “What if I'm using this version?” Both the starting point and the way I ask my second question have changed.

AI was around long before ChatGPT. Why did things only start to feel this fast once ChatGPT arrived?

One place to start is the **Transformer**, a model architecture proposed in a 2017 paper on translation. Take the Korean word *eunhaeng*. In one sentence someone deposits money at an *eunhaeng*, a bank. In another they roast and eat *eunhaeng*, ginkgo nuts. An English translation depends on which words surround it. A Transformer processes a sentence in small pieces. At each position, it draws on information from other pieces, using **attention** to calculate how much each one should contribute. The same word can end up with different representations in different sentences. <a class="source-link" href="https://arxiv.org/abs/1706.03762">The Transformer paper</a>

The T in GPT stands for Transformer. GPT adapts that architecture to **predict the next piece of text from what comes before it**. When I share my code and an error, then ask about my particular version, the code and version together provide context for the reply. The model generates the first piece of its answer, then uses what it has just written to generate the next.

That explains how to continue a text. What I want, though, is quite specific: **fix the code for the version I'm using**. In 2020, the GPT-3 researchers showed that giving the model examples in its input could get it to translate or answer questions. Later, when training the original ChatGPT, people wrote sample conversations playing both user and assistant. They also compared possible answers to the same request, and those preferences informed training. What changed for the person on the other side of the chat window? <a class="source-link" href="https://arxiv.org/abs/2005.14165">GPT-3 paper</a> <a class="source-link" href="https://openai.com/index/chatgpt/">How the original ChatGPT was trained</a>

For me the difference shows up in the second question. When a Stack Overflow answer assumed an older version, I'd search again with the library name, version and error message. In chat, “What if I'm using this version?” is enough. We're still talking about the code and error I've already shared. When ChatGPT was released in November 2022, anyone could try giving an instruction and asking for a revision for free. <a class="source-link" href="https://openai.com/index/chatgpt/">Original launch announcement</a>

The same approach worked beyond coding. A product planner could paste meeting notes into that same window and ask, “Keep just the decisions.” Once you knew you could read a first answer and add a condition, what to try next was up to you. In a US survey in the second half of 2024, around 40% of people aged 18–64 reported having used generative AI. That figure can't tell us whether chat was the reason they tried it. It does show how widely people had tried it less than two years after ChatGPT's release. <a class="source-link" href="https://www.nber.org/papers/w32966">Generative AI adoption study</a>

So why did AI suddenly feel faster? What got shorter for me was the time between hitting a problem and trying AI on it. I could paste the code when it failed and specify my version if the first answer missed. Someone working through meeting notes could start with their own task in the very same window. The Transformer dates back to 2017. What changed the way we work was being able to ask a question ourselves and keep refining the answer.

## Follow-up Q&A

### Q. Do ChatGPT and Claude use Transformers differently?

Give both the same error and one might suggest a fix while the other asks which library version you're using. Even models that use the same attention formula can do that. Training gives them different weights, the numbers that influence how likely they are to generate each next token.

Training also shapes what counts as a good answer. For the original ChatGPT, people ranked alternative replies. Anthropic describes training Claude to critique and revise replies against written principles as well. The two replies on your screen aren't enough to tell you whether the underlying attention calculations differ. <a class="source-link" href="https://openai.com/index/chatgpt/">How the original ChatGPT was trained</a> <a class="source-link" href="https://www.anthropic.com/news/claudes-constitution">Claude’s constitution</a>

### Q. What about Astra and Sol, which come from the same company?

Codex describes GPT-6.2 Sol as a fast model for everyday work and coding, and Astra as suited to complex coding and professional work. For this post, I'd pick Sol to tighten a sentence and Astra to weigh how well three papers support my argument. Those descriptions help me choose a model. A more detailed answer from Astra doesn't tell me that it has more Transformer layers or that it runs the same model for longer.

### Q. Isn't the Transformer open source? Couldn't we just read the code?

The architecture is described in a public paper, and Tensor2Tensor provides an implementation under the Apache 2.0 license. You can open it and see how attention is computed. <a class="source-link" href="https://arxiv.org/abs/1706.03762">Transformer paper</a> <a class="source-link" href="https://github.com/tensorflow/tensor2tensor">Tensor2Tensor code and license</a>

That repository shows one implementation. Two teams can start with exactly that code and train it on different data using different criteria for a good answer. They'll learn different weights. The public code helps answer “How does a Transformer work?” To explain why two particular products replied differently, we'd also need to know what those teams actually built and how they trained it.
