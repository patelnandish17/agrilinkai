from typing import Dict, Any, TypedDict, List
from langgraph.graph import StateGraph, END

# Import Agents
from backend.agents.resource_agent import ResourceAllocationAgent
from backend.agents.risk_agent import RiskAlertAgent
from backend.agents.scheme_agent import GovernmentSchemeAgent

# Define the State Schema
class AgentState(TypedDict):
    report_id: str
    report: Dict[str, Any]
    profile: Dict[str, Any]
    gemini_result: Dict[str, Any]
    resource_recommendations: Dict[str, Any]
    risk_alerts: List[Dict[str, Any]]
    scheme_recommendations: List[Dict[str, Any]]
    notifications_created: List[Dict[str, Any]]
    logs: List[str]

# Define Node Wrapper Functions
def run_resource_agent(state: AgentState) -> AgentState:
    agent = ResourceAllocationAgent()
    return agent.run(state)

def run_risk_agent(state: AgentState) -> AgentState:
    agent = RiskAlertAgent()
    return agent.run(state)

def run_scheme_agent(state: AgentState) -> AgentState:
    agent = GovernmentSchemeAgent()
    return agent.run(state)

# Compile LangGraph Workflow
workflow = StateGraph(AgentState)

# Add nodes to graph
workflow.add_node("resource_agent", run_resource_agent)
workflow.add_node("risk_agent", run_risk_agent)
workflow.add_node("scheme_agent", run_scheme_agent)

# Set up edges
workflow.set_entry_point("resource_agent")
workflow.add_edge("resource_agent", "risk_agent")
workflow.add_edge("risk_agent", "scheme_agent")
workflow.add_edge("scheme_agent", END)

# Compile the workflow
compiled_workflow = workflow.compile()

async def execute_agent_pipeline(report_id: str, report: Dict[str, Any], profile: Dict[str, Any], gemini_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Triggers the LangGraph agent pipeline asynchronously.
    """
    initial_state: AgentState = {
        "report_id": report_id,
        "report": report,
        "profile": profile,
        "gemini_result": gemini_result,
        "resource_recommendations": {},
        "risk_alerts": [],
        "scheme_recommendations": [],
        "notifications_created": [],
        "logs": ["LangGraph Pipeline: Starting execution."]
    }
    
    # Run the compiled workflow
    try:
        # Use ainvoke if available, fallback to synchronous invoke in thread pool
        if hasattr(compiled_workflow, "ainvoke"):
            final_state = await compiled_workflow.ainvoke(initial_state)
        else:
            import anyio
            final_state = await anyio.to_thread.run_sync(compiled_workflow.invoke, initial_state)
        return final_state
    except Exception as e:
        print(f"Error executing LangGraph pipeline: {e}")
        return {
            **initial_state,
            "logs": initial_state["logs"] + [f"Pipeline Execution Failed: {str(e)}"]
        }
