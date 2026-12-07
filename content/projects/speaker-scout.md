---
title: Speaker Scout
org: Contract project
order: 5
category: Generative AI and RAG
tagline: Helping conference organizers find and shortlist the right speakers, using AI that runs entirely on local hardware.
summary: A retrieval-augmented generation app that matches speakers to conference themes and audiences, built on open-source models with no API costs.
stack: Python, LangChain, LLaMA 3, Ollama, FAISS, MiniLM, Sentence Transformers, Streamlit
status: Working prototype
---

## The problem

Conference organizers spend hours reading speaker bios, judging expertise, and checking whether each talk fits the theme and the audience. I wanted to make that faster, using only open-source tools so there were no ongoing API costs.

## What I built

An end-to-end retrieval-augmented generation (RAG) app:

- **Search by meaning.** Speaker bios are embedded with MiniLM and indexed in FAISS, so organizers can search for what they need rather than exact keywords.
- **A local LLM.** LLaMA 3 runs through Ollama on local hardware, so no data leaves the machine and there's no per-request bill.
- **Grounded recommendations.** LangChain retrieves the most relevant bios first, so recommendations are based on real speaker information instead of the model's guesses.
- **Useful output.** For each speaker it scores audience fit and writes a short summary, keywords and suggested audience questions.
- **A simple interface.** Organizers shortlist speakers in Streamlit and export the list as CSV or JSON.

## Key decisions

| Decision | Why |
|---|---|
| LLaMA 3 locally instead of a paid API | No recurring cost, and data stays local |
| FAISS instead of a hosted vector database | Fast, lightweight search with nothing to pay for |
| MiniLM embeddings | Quick enough to run on a laptop |
| Retrieval before generation | Keeps recommendations tied to real bios |
| Streamlit | Fast to build and easy for organizers to try |

## Impact

When I demonstrated it, stakeholders estimated it would save them **about 70% of the time** they spend selecting speakers, with **no recurring AI costs**.
