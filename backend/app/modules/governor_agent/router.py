from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from .schemas import (
    ChatRequest,
    ChatResponse,
    SampleQuestionsRequest,
    SampleQuestionsResponse,
)
from .sample_questions import build_sample_questions
from .service import run_governor_chat, stream_governor_chat

router = APIRouter(prefix="/agent", tags=["Governor Agent"])


@router.post("/chat", response_model=ChatResponse, summary="Chat with facility-analysis governor agent")
async def chat(req: ChatRequest):
    try:
        result = await run_governor_chat(
            message=req.message,
            locale=req.locale,
            session_id=req.sessionId,
            analysis=req.analysis,
            history=req.history,
        )
        return ChatResponse(**result)
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e)) from e
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Agent error: {e}") from e


@router.post(
    "/chat/stream",
    summary="Stream facility-analysis governor agent reply (SSE)",
)
async def chat_stream(req: ChatRequest):
    async def event_gen():
        async for frame in stream_governor_chat(
            message=req.message,
            locale=req.locale,
            session_id=req.sessionId,
            analysis=req.analysis,
            history=req.history,
        ):
            yield frame

    return StreamingResponse(
        event_gen(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post(
    "/sample-questions",
    response_model=SampleQuestionsResponse,
    summary="Suggested questions grounded in current Build-here-first analysis",
)
def sample_questions(req: SampleQuestionsRequest):
    return SampleQuestionsResponse(
        questions=build_sample_questions(req.analysis, req.locale),
    )
