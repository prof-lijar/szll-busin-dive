# Task List: LangChain Agent

- [x] Task 1: Add langchain deps to requirements.txt
- [x] Task 2: Create data_tools.py with LangChain @tool functions
- [x] Task 3: Rewrite service.py with LangChain AgentExecutor
- [x] Task 4: Write plan and task files

## Next steps (optional follow-up)
- [ ] Install new deps: `pip install -r requirements.txt` in the backend venv
- [ ] Smoke-test: `curl -X POST http://localhost:5000/api/agent/chat -d '{"message":"좌4동 분석해줘","locale":"ko"}'`
- [ ] If Letsur gateway doesn't support tool-calls, fall back to a simple `ChatPromptTemplate` chain (no tools, just the analysis block)
