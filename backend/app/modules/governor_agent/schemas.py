from pydantic import BaseModel, Field


class AnalysisPlace(BaseModel):
    placeName: str
    demandCount: int = 0
    nearestM: float | None = None
    nearestName: str | None = None
    isGap: bool = True
    facilityType: str | None = None


class FacilityTypeAnalysis(BaseModel):
    """Build-here-first slice for one facility type."""

    facilityType: str
    facilityCount: int = 0
    gaps: list[AnalysisPlace] = Field(default_factory=list)
    covered: list[AnalysisPlace] = Field(default_factory=list)


class AnalysisContext(BaseModel):
    """Pre-analysis fed to the agent.

    `facilityType` / `gaps` / `covered` mirror the map UI filter for compatibility.
    `byFacilityType` holds full multi-type analysis so follow-up questions
    (e.g. parking after toilet) still have data.
    `extraContext` carries the pre-formatted text from the dashboard's 4 tabs
    (상세/랭킹/조사우선순위/매트릭스) so the agent has full data without tool calls.
    """

    facilityType: str = "toilet"
    region: str = "해운대구"
    walkGapM: int = 350
    facilityCount: int = 0
    gaps: list[AnalysisPlace] = Field(default_factory=list)
    covered: list[AnalysisPlace] = Field(default_factory=list)
    byFacilityType: list[FacilityTypeAnalysis] = Field(default_factory=list)
    extraContext: str | None = None


class ChatMessage(BaseModel):
    role: str  # user | assistant
    content: str


class ChatRequest(BaseModel):
    message: str
    sessionId: str | None = None
    locale: str = "ko"
    analysis: AnalysisContext | None = None
    history: list[ChatMessage] = Field(default_factory=list)


class ChatResponse(BaseModel):
    reply: str
    sessionId: str
    sampleQuestions: list[str] = Field(default_factory=list)
    model: str


class SampleQuestionsRequest(BaseModel):
    locale: str = "ko"
    analysis: AnalysisContext | None = None


class SampleQuestionsResponse(BaseModel):
    questions: list[str]
