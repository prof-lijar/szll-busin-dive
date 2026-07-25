# Implementation Plan: LangChain Agent for Pre-Analysis Natural Language

## Overview

Replace the existing Google ADK governor agent with a LangChain-powered agent.
The agent reads pre-computed analysis JSON files via LangChain `@tool` functions
and answers questions in natural language (Korean/English).  The existing API
contract (`POST /api/agent/chat`, `/stream`, `/sample-questions`) and the
frontend chat UI are unchanged.

## Architecture Decisions

- **LangChain `ChatOpenAI`** with the Letsur OpenAI-compatible gateway (same
  `LETSUR_API_KEY` / `LETSUR_BASE_URL` env vars as before).
- **`create_tool_calling_agent` + `AgentExecutor`** — agent decides when to
  call data tools, falling back to the `AnalysisContext` block in the prompt.
- **Four data tools** (in `data_tools.py`) read static JSON from
  `frontend/public/dashboard-v2/data/`:
  - `get_top_priority_dongs` — gap ranking overview
  - `get_dong_details` — full stats for one dong
  - `get_survey_priorities` — WillChair survey queue
  - `get_hourly_demand_pattern` — trip timing chart
- **In-memory session dict** (`dict[str, list[BaseMessage]]`) replaces
  Google ADK `InMemorySessionService`.
- **`astream_events(version="v2")`** used for SSE streaming; only
  `on_chat_model_stream` events where `chunk.content` is a non-empty string
  are forwarded — this naturally filters out tool-call JSON chunks.
- `router.py`, `schemas.py`, and all frontend code are **untouched**.

## Task List

### Phase 1: Dependencies
- [x] Task 1: Add `langchain`, `langchain-openai`, `langchain-core` to `requirements.txt`; remove `google-adk` and `litellm`

### Phase 2: Data Tools
- [x] Task 2: Create `data_tools.py` with four `@tool` functions

### Phase 3: Agent Service
- [x] Task 3: Rewrite `service.py` with LangChain (same function signatures)

### Checkpoint: Complete
- [x] All tasks done; router and frontend unchanged

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| `astream_events` emits tool-call chunks before final response | Medium | Filter on `chunk.content` being a non-empty string |
| Letsur gateway may not support all OpenAI tool-call formats | Medium | `handle_parsing_errors=True` on AgentExecutor |
| Static JSON path wrong in container vs local | Low | Path resolved via `Path(__file__).parents[5]` from the module location |
