---
title: Engineering a Practical RAG Pipeline for VNIT Course Syllabi
author: Aritra Sarkar
published: August 30, 2024
category: AI & ML
summary: How we parsed complex academic PDFs, tuned hybrid chunking, and ran
  localized inference without expensive cloud API tokens.
tags:
  - AI
  - RAG
  - Vector Search
  - Python
  - Local LLM
featured: false
cover: journal-rag.webp
# Photo by Daniel, https://unsplash.com/photos/kAQo6CJCPN4
cardCover: journal-rag-card.webp
coverAlt: A vector database matches an embedded query to relevant text chunks, which a language model uses to answer.
coverCredit: Numiri on Wikimedia Commons
coverSource: https://commons.wikimedia.org/wiki/File:Rag-scheme.png
coverLicense: https://creativecommons.org/licenses/by/4.0/
---

### The Problem with College Information

Every semester at VNIT, students spend hours hunting down course prerequisites, lab grading rubrics, academic ordinances, and elective credits scattered across disparate PDF bulletins.

We set out to build **CampusDoc**, a semantic retrieval-augmented generation engine capable of answering nuanced queries like *"Can a 3rd year ECE student take Distributed Operating Systems as an open elective?"*

### Overcoming Naive Chunking

Most tutorial RAG implementations divide text into naive 500-token chunks with 50-token overlaps. In institutional academic documents, this completely breaks:
- Tables of course prerequisites get sliced across chunk boundaries.
- Grading schemas lose their heading context.
- Numbered clauses reference definitions made 3 pages earlier.

We implemented a **hierarchical Markdown parser** that preserves document outline metadata (e.g. `Department > Semester > Course Code > Syllabus Module`) inside each chunk's embedding header:

```python
def construct_chunk_header(metadata):
    return f"Context: [{metadata['dept']}] Course {metadata['course_code']} - {metadata['title']}\n\n"
```

### Hybrid Search: Dense Meets Sparse

Vector embeddings (dense retrieval) excel at conceptual understanding, but fail on exact alphanumeric codes like `CSL312` or `MAL204`.

By combining **BM25 lexical search** with **bge-small-en-v1.5 embeddings** using Reciprocal Rank Fusion (RRF), our accuracy on exact course code queries jumped from 61% to 94.8%.

Running this over an quantized local Mistral/Llama model on campus lab GPUs meant zero recurring inference costs and total privacy for institutional data.
