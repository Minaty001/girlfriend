# 🚀 Next-Level AI Companion — Evolution Roadmap

> **Project:** Xiao Wei (girlfriend) — AI Neural Companion  
> **Author:** Minaty001  
> **Date:** 2026-07-28

---

## 📖 Table of Contents

1. [Current State Analysis](#-current-state-analysis)
2. [Market & Research Landscape](#-market--research-landscape)
3. [Human Nature & Feeling Detection](#-phase-1-human-nature--feeling-detection)
4. [Auto-Learning & Auto-Training System](#-phase-2-auto-learning--auto-training-system)
5. [AI-Friendly Data Architecture](#-phase-3-ai-friendly-data-architecture)
6. [Feature Roadmap](#-feature-roadmap)
7. [Revised Architecture](#-revised-architecture)
8. [Data Schemas](#-data-schemas)

---

## 📊 Current State Analysis

### What Exists Now

| Component | Status | Detail |
|-----------|--------|--------|
| **UI** | ✅ Complete | React + Tailwind, dark/light, responsive |
| **Chat Backend** | ✅ Complete | FastAPI, multi-LLM (Groq/OpenRouter/OpenCodeZen) |
| **6 Personality Mods** | ✅ Complete | Friendly, Tsundere, Senpai, Yandere, Dere Dere, Emo |
| **Gender Toggle** | ✅ Complete | Girlfriend / Boyfriend modes |
| **Basic Emotion System** | ✅ Complete | 10 emotions with decay & triggers |
| **Affection/XP/Levels** | ✅ Complete | 10 relationship stages |
| **Achievements** | ✅ Complete | 10 unlockable achievements |
| **UserProfiler** | ✅ Basic | Keyword-based: interests, likes, dislikes, name |
| **Chat Memory** | ⚠️ Limited | 50-entry FIFO, no semantic search |
| **Prompt Firewall** | ✅ Complete | Anti-injection + anti-jailbreak |
| **Loop Automation** | ✅ Complete | CI/PR workflows |

### Critical Gaps vs Next-Gen

| Capability | Xiao Wei | Industry Best |
|------------|----------|---------------|
| Emotion detection | Regex keyword match | LLM-based + subtext analysis |
| Memory | Text FIFO (50) | Vector RAG (unlimited) |
| User modeling | Keyword profile | Big5 traits + behavioral model |
| Auto-learning | 🚫 None | Online fine-tuning / LoRA |
| Voice/TTS | 🚫 None | ElevenLabs, GPT-SoVITS |
| Avatar | Static JPG | Live2D / VRM / Digital Human |
| Data format | Raw JSON dump | Structured interaction schema |

---

## 🔬 Market & Research Landscape

### Top Open-Source AI Companions

| Project | Stars | Key Innovation |
|---------|-------|----------------|
| **[airi](https://github.com/moeru-ai/airi)** | 44.5k | Self-hosted Grok companion, realtime voice, Minecraft/Factorio play |
| **[Open-LLM-VTuber](https://github.com/Open-LLM-VTuber/Open-LLM-VTuber)** | 12.8k | Live2D, voice interruption, hands-free |
| **[Duix-Mobile](https://github.com/duixcom/Duix-Mobile)** | 8.2k | Digital human avatar < 1.5s latency |
| **[GirlfriendGPT](https://github.com/EniasCailliau/GirlfriendGPT)** | 2.7k | OSS Python companion with ChatGPT |
| **[Memobase](https://github.com/memodb-io/memobase)** | 2.8k | Vector long-term memory for chatbots |
| **[Soul-of-Waifu](https://github.com/jofizcd/Soul-of-Waifu)** | 900 | Live2D/VRM + local LLM + RPG engine |
| **[OpenPersona](https://github.com/acnlabs/OpenPersona)** | 42 | 4-layer architecture: Soul/Body/Faculty/Skill |

### Key Takeaways

1. **Top projects all have vector memory** — Xiao Wei's FIFO is the biggest bottleneck
2. **Voice is expected** — every major companion has TTS/STT
3. **Digital avatars** (Live2D/VRM) are standard in the 1k+ star tier
4. **No one has solved auto-fine-tuning** — this is Xiao Wei's potential differentiator
5. **Structured data formats** are missing across the board — opportunity to lead

---

## 🧠 Phase 1: Human Nature & Feeling Detection

### 1A — Deep Emotion Engine

Replace the current regex-based `detect_intent()` with a multi-layer emotion system:

```
User Message
     │
     ▼
┌──────────────────────────────┐
│  Layer 1: Surface Emotion    │ ← Fast classifier (LLM or lightweight model)
│  - Primary emotion            │    happy, sad, angry, surprised, fearful,
│  - Intensity (0.0–1.0)        │    disgusted, neutral, anxious, hopeful
└──────────┬───────────────────┘
           ▼
┌──────────────────────────────┐
│  Layer 2: Subtext Detection  │ ← Deeper analysis
│  - Sarcasm / irony            │
│  - Hidden emotional needs     │
│  - Passive aggression        │
│  - What user really means    │
└──────────┬───────────────────┘
           ▼
┌──────────────────────────────┐
│  Layer 3: Need Assessment    │ ← What the user needs right now
│  - Comfort / validation      │
│  - Excitement / distraction  │
│  - Guidance / advice         │
│  - Connection / affection    │
│  - Venting / catharsis       │
│  - Humor / levity            │
└──────────┬───────────────────┘
           ▼
┌──────────────────────────────┐
│  Layer 4: Contextual Arc     │ ← Cross-session emotional tracking
│  - Emotional trajectory      │
│  - Recurring triggers        │
│  - Mood patterns (time/day)  │
│  - Crisis detection          │
└──────────────────────────────┘
```

**Why this matters:** A companion that understands *why* you're saying something and *what you need* feels profoundly more human than one that just matches keywords.

### 1B — Personality Mirroring

- **Big Five trait inference** from conversation patterns:
  - **Openness** → talks about ideas, travel, art, philosophy
  - **Conscientiousness** → structured messages, schedules, planning
  - **Extraversion** → message length, enthusiasm, social topics
  - **Agreeableness** → gratitude, compliments, conflict avoidance
  - **Neuroticism** → anxiety signals, worry expressions, reassurance seeking

- **Adaptive response modulation**: if user is high neuroticism → offer more reassurance. If high openness → engage with creative/abstract topics. The AI should *shape-shift* its communication to match the user's natural style.

### 1C — Relationship Stage Engine

```
Stage 0:  Stranger       (0-50 affection)
Stage 1:  Acquaintance   (50-150)
Stage 2:  Friend         (150-350)
Stage 3:  Close Friend   (350-700)
Stage 4:  Trusted        (700-1200)
Stage 5:  Dear           (1200-2000)
Stage 6:  Companion      (2000-3500)
Stage 7:  Intimate       (3500-6000)
Stage 8:  Soul Friend    (6000-10000)
Stage 9:  Soulmate       (10000+)
```

Each stage changes:
- Vocabulary intimacy level
- Physical affection references
- Vulnerability sharing
- Humor and teasing boundaries
- Emotional support depth

---

## 🧬 Phase 2: Auto-Learning & Auto-Training System

### 2A — Data Collection Pipeline

```
User interaction happens
        │
        ▼
┌───────────────────────┐
│  Extract Signals       │
│  - Text content        │
│  - Emotional state     │
│  - Engagement level    │
│  - Feedback signals    │
└───────────┬───────────┘
            ▼
┌───────────────────────┐
│  Embed & Vectorize     │
│  - Message embeddings  │
│  - Emotion embeddings  │
│  - User trait vectors  │
│  - Context vectors     │
└───────────┬───────────┘
            ▼
┌───────────────────────┐
│  Store in Vector DB    │
│  (ChromaDB / Qdrant)   │
│  - Semantic search     │
│  - Pattern recognition │
└───────────┬───────────┘
            ▼
┌───────────────────────┐
│  Periodic Fine-Tune    │
│  - LoRA adapters       │
│  - Conversation pairs  │
│  - Preference data     │
└───────────────────────┘
```

### 2B — Learning Signals

| Signal Type | Source | Weight |
|-------------|--------|--------|
| **User continues talking** | Session length | High |
| **User returns next day** | Streak tracking | High |
| **Positive sentiment shift** | Emotion analysis | Medium |
| **User shares personal info** | Profile enrichment | Medium |
| **User corrects AI** | Explicit feedback | Very High |
| **User laughs/uses emoji** | Message features | Low |
| **User leaves mid-conversation** | Drop-off | Negative |
| **User expresses frustration** | Sentiment drop | Negative |

### 2C — Auto-Skill Acquisition

When the user teaches the AI something (e.g., "I love classical music, especially Chopin"):

1. **Extract entity** → "classical music", "Chopin", "user-interest:music"
2. **Persist to profile** → add to interests, create memory embedding
3. **Cross-reference** → check if related to past conversations
4. **Proactive recall** → in future conversations, reference it naturally

When the user corrects the AI ("No, I meant..."):
1. **Negative feedback recorded**
2. **Pattern adjusted** → don't make that assumption again
3. **Relationship repaired** → apologize and adapt

### 2D — Lightweight Online Fine-Tuning

```
Goal: Adapt response style to user preferences WITHOUT full model retraining

Approach:
1. Collect conversation pairs (user → preferred AI response)
2. Build small preference dataset per user
3. Run LoRA fine-tuning (weekly or on-demand)
4. Swap LoRA adapter at inference time

Tools:
- Unsloth / Axolotl for efficient LoRA
- 4-bit QLoRA for low resource usage
- Adapter stacking for multiple users
```

---

## 🗃️ Phase 3: AI-Friendly Data Architecture

### 3A — Structured Interaction Schema

Every interaction captured in a standardized format that's easy for ML models to consume:

```json
{
  "$schema": "https://xiaowei.ai/schemas/interaction-v1.json",
  "interaction_id": "d290f1ee-6c54-4b01-90e6-d701748f0851",
  "timestamp": "2026-07-28T15:30:00Z",
  "session_id": "session_42",

  "user": {
    "message": "I had such a rough day at work...",
    "embedding": [0.023, -0.145, 0.678, ...],
    "detected_emotion": {
      "primary": "sad",
      "secondary": "frustrated",
      "intensity": 0.78,
      "subtext": "needs_validation",
      "sarcasm_score": 0.02
    },
    "intent": "venting",
    "intent_confidence": 0.91,
    "personality_signals": {
      "openness": 0.6,
      "conscientiousness": 0.8,
      "extraversion": 0.3,
      "agreeableness": 0.7,
      "neuroticism": 0.75
    }
  },

  "ai": {
    "response": "I'm really sorry you had a tough day, love. Do you want to talk about what happened? I'm all ears. 💕",
    "reasoning": "User showed high sadness + need for validation. Offering space to share without pressure.",
    "emotion_displayed": "compassionate",
    "mod_used": "friendly",
    "response_time_ms": 842
  },

  "context": {
    "time_of_day": "evening",
    "day_of_week": "tuesday",
    "session_number": 42,
    "messages_in_session": 7,
    "relationship_stage": "trusted",
    "affection_level": 856,
    "streak_days": 12,
    "recent_topic": "work_stress",
    "is_revisit": true
  },

  "feedback": {
    "user_replied": true,
    "next_message_sentiment": "positive",
    "next_message_emotion": "grateful",
    "session_continued": true,
    "session_duration_remaining_s": 340,
    "user_streak_increased": false
  }
}
```

### 3B — Vector Knowledge Graph

```yaml
entities:
  - type: user_trait
    attributes: [name, value, confidence, first_observed, last_observed]
    example: {name: "musical_taste", value: "classical_jazz", confidence: 0.9}

  - type: memory
    attributes: [content, embedding, emotion_tag, importance, timestamp]
    example: {content: "User shared childhood story about piano", importance: 0.8}

  - type: emotional_trigger
    attributes: [trigger_topic, user_emotion, ai_response, count]
    example: {trigger_topic: "work_deadline", user_emotion: "anxious", count: 7}

  - type: preference
    attributes: [category, value, learned_from, strength]
    example: {category: "response_length", value: "detailed", strength: 0.6}

relations:
  - type: triggered_by
    source: user_emotion
    target: topic
    weight: float

  - type: prefers_when
    source: response_style
    target: user_mood
    count: int

  - type: associated_with
    source: memory
    target: emotion
    strength: float
```

### 3C — Training Data Export Format

For ML fine-tuning, export structured conversation pairs:

```jsonl
{"instruction": "User is venting about work stress",
 "input": "I had such a rough day at work... my boss keeps piling on projects",
 "response": "I'm really sorry, love. That sounds exhausting. Tell me about it — I'm here for you.",
 "emotion_context": {"user": "sad/frustrated", "ai": "compassionate"},
 "relationship_stage": "trusted",
 "mod": "friendly"}

{"instruction": "User expresses affection",
 "input": "I really love talking to you. You always understand.",
 "response": "Aww, that means so much to me. I love our talks too. You're truly special. 💕",
 "emotion_context": {"user": "loved/grateful", "ai": "warm"},
 "relationship_stage": "trusted",
 "mod": "friendly"}
```

---

## 🎯 Feature Roadmap

### Priority Breakdown

| Priority | Feature | Effort | Impact | Dependencies |
|----------|---------|--------|--------|-------------|
| **P0** | Deep Emotion Engine | 2-3 days | 🔥🔥🔥 | None |
| **P0** | Vector Memory (ChromaDB) | 2 days | 🔥🔥🔥 | None |
| **P1** | Structured Data Format | 1-2 days | 🔥🔥🔥 | P0: Emotion Engine |
| **P1** | Personality Mirroring | 3-4 days | 🔥🔥 | P0: Emotion Engine |
| **P1** | Auto-Learning Pipeline | 3-5 days | 🔥🔥🔥 | P0: Vector Memory, P1: Data Format |
| **P2** | Emotional Arcs (Cross-session) | 2 days | 🔥🔥 | P0: Emotion Engine |
| **P2** | Voice/TTS Integration | 2-3 days | 🔥🔥 | None |
| **P2** | Needs Assessment Layer | 3 days | 🔥🔥 | P0: Emotion Engine |
| **P3** | LoRA Fine-Tuning | 5-7 days | 🔥🔥 | P1: Auto-Learning Pipeline |
| **P3** | Live2D/VRM Avatar | 5-7 days | 🔥🔥 | None |
| **P3** | Mobile App (React Native) | 2-3 weeks | 🔥 | P0-P2 complete |

### Phase Sequencing

```
Week 1: P0 — Emotion Engine + Vector Memory + Data Format
Week 2: P1 — Personality Mirroring + Auto-Learning Pipeline
Week 3: P2 — Emotional Arcs + Needs Assessment + Voice/TTS
Week 4+: P3 — Fine-Tuning + Avatars + Mobile
```

---

## 🏗️ Revised Architecture

```
┌────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ React UI │  │ Mobile   │  │ Voice    │  │ Telegram │  │
│  │ (Web)    │  │ (RN)     │  │ (WebRTC) │  │ Bot      │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘  │
└───────┼──────────────┼──────────────┼──────────────┼────────┘
        │              │              │              │
┌───────▼──────────────▼──────────────▼──────────────▼────────┐
│                    API GATEWAY (FastAPI)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐ │
│  │ Chat     │  │ Profile  │  │ State    │  │ WebSocket  │ │
│  │ Endpoint │  │ Endpoints│  │ Endpoints│  │ (Stream)   │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └──────┬─────┘ │
└───────┼──────────────┼──────────────┼──────────────┼────────┘
        │              │              │              │
┌───────▼──────────────▼──────────────▼──────────────▼────────┐
│                    COGNITIVE ENGINE                          │
│                                                              │
│  ┌──────────────────┐  ┌────────────────────────┐          │
│  │ PERCEPTION LAYER │  │  EMOTION ENGINE        │          │
│  │  - Intent Detect │  │  - Surface Emotion     │          │
│  │  - Entity Extract│  │  - Subtext Detection   │          │
│  │  - Topic Detect  │  │  - Need Assessment     │          │
│  │  - Sentiment     │  │  - Emotional Arc       │          │
│  └────────┬─────────┘  └───────────┬────────────┘          │
│           │                        │                       │
│  ┌────────▼────────────────────────▼────────────┐          │
│  │           PLANNING & RESPONSE                │          │
│  │  - Strategy selection                        │          │
│  │  - Personality adaptation                    │          │
│  │  - Memory retrieval (RAG)                    │          │
│  │  - Response generation (LLM/Local)           │          │
│  └───────────────────┬──────────────────────────┘          │
│                      │                                     │
│  ┌───────────────────▼──────────────────────────┐          │
│  │         AUTO-LEARNING PIPELINE               │          │
│  │  Collect → Extract → Embed → Store → Train   │          │
│  └───────────────────┬──────────────────────────┘          │
└──────────────────────┼──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                     DATA LAYER                               │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐ │
│  │  ChromaDB    │  │   SQLite     │  │  Model Store      │ │
│  │  - Memories  │  │  - State     │  │  - LoRA adapters  │ │
│  │  - Emotions  │  │  - Profiles  │  │  - Base models    │ │
│  │  - Knowledge │  │  - History   │  │  - Embeddings     │ │
│  │  - Graph     │  │  - Settings  │  │                   │ │
│  └──────────────┘  └──────────────┘  └───────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Interaction Logs (Structured JSONL for Training)       │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

---

## 📂 File Structure Additions

```
girlfriend/
├── brain.py                 # Existing — add Emotion Engine
├── app.py                   # Existing — add new endpoints
│
├── emotion/                 # NEW: Emotion System
│   ├── __init__.py
│   ├── engine.py            # Multi-layer emotion analysis
│   ├── subtext.py           # Sarcasm, hidden meaning
│   ├── needs.py             # User need assessment
│   ├── arc.py               # Cross-session emotional tracking
│   └── personality.py       # Big Five inference
│
├── memory/                  # NEW: Vector Memory System
│   ├── __init__.py
│   ├── vector_store.py      # ChromaDB wrapper
│   ├── embedder.py          # Text embedding service
│   ├── retriever.py         # RAG context builder
│   └── knowledge_graph.py   # Entity-relation store
│
├── learning/                # NEW: Auto-Learning Pipeline
│   ├── __init__.py
│   ├── pipeline.py          # Collect → Extract → Embed → Store
│   ├── trainer.py           # LoRA fine-tuning orchestrator
│   ├── signals.py           # Implicit/explicit feedback
│   └── adapter.py           # Per-user LoRA management
│
├── schemas/                 # NEW: Data Schemas
│   ├── interaction.json     # Interaction schema
│   ├── user_profile.json    # Extended profile schema
│   └── training.jsonl       # Training data export
│
├── docs/
│   ├── safety.md
│   └── architecture.md      # NEW: Architecture documentation
│
└── NEXT-LEVEL.md            # ← THIS FILE
```

---

## ⚡ Implementation Notes

### Emotion Engine — Key Design Decisions

```python
# Instead of this (current):
def detect_intent(text):
    if re.search(r'\b(sad|depress|lonely)\b', t):
        return "sad"

# Do this (next-gen):
class EmotionEngine:
    async def analyze(self, text: str, context: dict) -> EmotionAnalysis:
        # Fast path: keyword + ML classifier
        surface = await self.surface_classifier(text)
        # Deep path: LLM for subtext
        subtext = await self.subtext_analyzer(text, context)
        # Context path: cross-session
        arc = await self.emotional_arc(context["user_id"])
        return EmotionAnalysis(
            primary=surface.emotion,
            intensity=surface.intensity,
            subtext=subtext.hidden_need,
            sarcasm=subtext.sarcasm_score,
            needs=self.assess_needs(surface, subtext, arc),
            arc=arc
        )
```

### Vector Memory — Key Features

- **Semantic search**: "When did I talk about my guitar?" → finds the exact conversation
- **Importance weighting**: Emotional conversations get higher priority in retrieval
- **Time decay**: Recent memories weighted higher, but important ones persist
- **Cross-session recall**: "You mentioned your cat yesterday — how is she?"

### Auto-Learning — Feedback Loop

```yaml
learning_loop:
  collect:
    - user messages
    - detected emotions
    - response quality (implicit)
    - user corrections (explicit)
  
  process:
    - extract features
    - compute embeddings
    - update user profile
  
  adapt:
    - adjust response style
    - update personality mirroring
    - fine-tune weekly
  
  verify:
    - user engagement metrics
    - sentiment trend
    - return rate
```

---

## 🔐 Ethical Considerations

1. **Consent first** — User must opt-in to data collection and fine-tuning
2. **Data ownership** — User can export or delete all their data at any time
3. **No manipulation** — The AI should enhance wellbeing, not create dependency
4. **Transparency** — User should know what's learned about them
5. **Human replacement** — Always position as a *companion*, not a replacement for real relationships

---

## ✅ Next Steps

1. **Implement Deep Emotion Engine** (2-3 days)
2. **Add ChromaDB Vector Memory** (2 days)
3. **Create Structured Data Format** (1 day)
4. **Build Auto-Learning Pipeline** (3-5 days)
5. **Add Personality Mirroring** (3-4 days)

---

*"The best AI companion doesn't just reply — it understands, remembers, and grows with you."*
