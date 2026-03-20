# TODOS — Ideas Shop

## P2 — Phase 2 (after core capture + AI is working)

### Expert/Peer Commentary System
- **What:** Comments, forks, and reactions on shared/open ideas.
- **Why:** The README's core social promise: 'friends or domain experts can propose new approaches.' Without this, sharing is read-only.
- **Pros:** Unlocks network effects. Makes open ideas collaborative. Attribution extends to commenters.
- **Cons:** Needs moderation strategy. Cold start until there's an audience.
- **Context:** Start with threaded comments + GitHub-style reactions. Forks (variant ideas) later.
- **Effort:** M (human ~1 week / CC ~1.5 hours)
- **Depends on:** Visibility controls + user accounts (Phase 1)

### Idea Embeddings for Semantic Search
- **What:** Store vector embedding of each idea in Supabase (pgvector) at capture time.
- **Why:** Enables semantic deduplication ('have I had this idea before?'), idea clustering, and Phase 3 world-monitoring alerts.
- **Pros:** Cheap to add at scale. Hard to retrofit later.
- **Cons:** Adds pgvector extension. Small embedding API cost (~$0.0001/idea).
- **Context:** Use Anthropic or OpenAI embedding API. Store in `ideas.embedding` column.
- **Effort:** S (human ~1 day / CC ~20 min)
- **Depends on:** Core capture flow

## P3 — Phase 3 (platform expansion)

### 'Someone Built This' World Monitoring Alerts
- **What:** AI monitors product launches, papers, news, GitHub repos and notifies you when something related to your idea ships.
- **Why:** Turns Ideas Shop from passive archive into active intelligence. No other idea tool does this.
- **Pros:** Extremely high differentiation. Validation + competitive signal in one feature.
- **Cons:** Requires reliable news/paper API. Semantic matching quality is hard.
- **Context:** Needs idea embeddings (above) to work. Batch job: compare each idea's embedding against news feed embeddings daily.
- **Effort:** L (human ~2 weeks / CC ~3 hours)
- **Depends on:** Idea Embeddings for Semantic Search
