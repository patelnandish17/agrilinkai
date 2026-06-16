from fastapi import APIRouter, HTTPException, BackgroundTasks, Query
from typing import List, Optional, Dict, Any
from backend.models.schemas import (
    ReportCreate, ReportResponse, CropAlertResponse,
    BiomassBuyerResponse, GovernmentSchemeResponse,
    NotificationResponse, OutbreakClusterResponse,
    AgentRunRequest, AnalyticsResponse, AnalyzeRequest
)
from backend.services.supabase_service import supabase_service
from backend.services.gemini_service import gemini_service
from backend.workflows.workflow import execute_agent_pipeline
from backend.agents.resource_agent import calculate_haversine

router = APIRouter()

# ----------------- REPORTS ENDPOINTS -----------------

@router.post("/reports", response_model=ReportResponse, status_code=201)
async def create_report(report: ReportCreate, background_tasks: BackgroundTasks):
    try:
        # 1. Insert report into database
        report_dict = report.model_dump()
        report_dict["status"] = "Pending"
        new_report = supabase_service.create_report(report_dict)
        
        # 2. Queue AI analysis and Agent execution in background
        background_tasks.add_task(
            run_pipeline_background, 
            report_id=new_report["id"], 
            user_id=new_report["user_id"]
        )
        
        return new_report
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create report: {str(e)}")

@router.get("/reports", response_model=List[ReportResponse])
async def get_reports(user_id: Optional[str] = None):
    try:
        reports = supabase_service.get_all_reports(user_id)
        return reports
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/reports/{id}", response_model=ReportResponse)
async def get_report_by_id(id: str):
    report = supabase_service.get_report(id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report

@router.post("/reports/{id}/interest")
async def express_interest(id: str, request_data: Dict[str, Any]):
    """
    Allows a buyer to express interest in a report's biomass residue.
    Updates the report's ai_result with buyer details and creates a notification.
    """
    buyer_id = request_data.get("buyer_id")
    if not buyer_id:
        raise HTTPException(status_code=400, detail="buyer_id is required")

    # Fetch report
    report = supabase_service.get_report(id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    if report.get("report_type") != "Agricultural Waste":
        raise HTTPException(status_code=400, detail="Interest can only be expressed on Agricultural Waste reports")

    # Fetch buyer profile
    buyer_profile = supabase_service.get_profile(buyer_id)
    if not buyer_profile:
        raise HTTPException(status_code=404, detail="Buyer profile not found")

    # Get current ai_result or initialize
    ai_result = report.get("ai_result") or {}
    interested_buyers = ai_result.get("interested_buyers") or []

    # Check if buyer already in the list
    already_interested = any(b.get("buyer_id") == buyer_id for b in interested_buyers)
    if not already_interested:
        import datetime
        interested_buyers.append({
            "buyer_id": buyer_id,
            "company_name": buyer_profile.get("name", "Unknown Buyer"),
            "contact_person": buyer_profile.get("name", "Unknown"),
            "phone": buyer_profile.get("phone", ""),
            "email": buyer_profile.get("email", ""),
            "expressed_at": datetime.datetime.utcnow().isoformat()
        })
        ai_result["interested_buyers"] = interested_buyers
        
        # Update report
        supabase_service.update_report(id, {"ai_result": ai_result})

        # Create notification for farmer
        farmer_id = report.get("user_id")
        buyer_name = buyer_profile.get("name", "A biomass buyer")
        crop_name = report.get("crop_type") or "agricultural"
        notification_message = (
            f"Buyer \"{buyer_name}\" has expressed interest in purchasing your {crop_name} waste residue! "
            f"Reach out to them at {buyer_profile.get('phone') or buyer_profile.get('email')}."
        )
        supabase_service.create_notification(
            user_id=farmer_id,
            title="Biomass Purchase Interest",
            message=notification_message
        )

    return {"status": "success", "interested_buyers": interested_buyers}

# ----------------- DIAGNOSTIC PIPELINE (GEMINI + AGENTS) -----------------

async def run_pipeline_background(report_id: str, user_id: str):
    """Background task to run image analysis and agent routing."""
    try:
        # Get details
        report = supabase_service.get_report(report_id)
        if not report:
            print(f"Background Job: Report {report_id} not found.")
            return

        # Update status to Processing
        supabase_service.update_report(report_id, {"status": "Processing"})

        profile = supabase_service.get_profile(user_id) or {}

        # 1. Gemini Analysis
        image_url = report.get("image_url")
        report_type = report.get("report_type")
        description = report.get("description")

        try:
            gemini_result = await gemini_service.analyze_image(image_url, report_type, description, report.get("crop_type"))
        except ValueError as val_err:
            supabase_service.update_report(report_id, {
                "status": "Failed",
                "ai_result": {
                    "error": str(val_err)
                }
            })
            print(f"Domain validation failed for report {report_id}: {val_err}")
            return
        
        # 2. Run LangGraph Agents
        final_state = await execute_agent_pipeline(
            report_id=report_id,
            report=report,
            profile=profile,
            gemini_result=gemini_result
        )

        # 3. Update Report Status to Actioned
        supabase_service.update_report(report_id, {
            "status": "Actioned",
            "crop_type": gemini_result.get("crop_type", report.get("crop_type"))
        })
        print(f"Background Job Success for Report {report_id}. Logs: {final_state.get('logs')}")

    except Exception as e:
        print(f"Error in background pipeline execution for report {report_id}: {e}")
        # Mark as pending or error
        try:
            supabase_service.update_report(report_id, {"status": "Pending"})
        except Exception:
            pass

@router.post("/analyze")
async def analyze_report(request: AnalyzeRequest, background_tasks: BackgroundTasks):
    """Explicitly trigger analysis for a report."""
    report = supabase_service.get_report(request.report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    background_tasks.add_task(
        run_pipeline_background, 
        report_id=report["id"], 
        user_id=report["user_id"]
    )
    return {"message": "Analysis scheduled in background.", "report_id": request.report_id}

@router.post("/agents/run")
async def run_agents_manually(request: AgentRunRequest):
    """Manually run LangGraph agents and Gemini analysis on a report."""
    report = supabase_service.get_report(request.report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    profile = supabase_service.get_profile(report["user_id"]) or {}
    
    # Re-run Gemini Vision Analysis to get fresh predictions
    image_url = report.get("image_url")
    report_type = report.get("report_type")
    description = report.get("description")
    
    try:
        gemini_result = await gemini_service.analyze_image(image_url, report_type, description, report.get("crop_type"))
    except ValueError as val_err:
        supabase_service.update_report(report["id"], {
            "status": "Failed",
            "ai_result": {
                "error": str(val_err)
            }
        })
        raise HTTPException(status_code=400, detail=str(val_err))
    
    # Run the pipeline
    final_state = await execute_agent_pipeline(
        report_id=report["id"],
        report=report,
        profile=profile,
        gemini_result=gemini_result
    )
    
    # Update report status and crop type in the DB
    supabase_service.update_report(report["id"], {
        "status": "Actioned",
        "crop_type": gemini_result.get("crop_type", report.get("crop_type"))
    })
    
    return {
        "message": "Agents executed successfully.",
        "logs": final_state.get("logs"),
        "resource_recommendations": final_state.get("resource_recommendations"),
        "risk_alerts": final_state.get("risk_alerts"),
        "scheme_recommendations": final_state.get("scheme_recommendations")
    }

# ----------------- ALERTS ENDPOINTS -----------------

@router.get("/alerts", response_model=List[CropAlertResponse])
async def get_alerts():
    try:
        alerts = supabase_service.get_crop_alerts()
        return alerts
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ----------------- BIOMASS BUYERS ENDPOINTS -----------------

@router.get("/buyers", response_model=List[BiomassBuyerResponse])
async def get_buyers(
    latitude: Optional[float] = Query(None, description="Current latitude of farmer"),
    longitude: Optional[float] = Query(None, description="Current longitude of farmer")
):
    try:
        buyers = supabase_service.get_biomass_buyers()
        
        # If farmer location is provided, calculate Haversine distance
        if latitude is not None and longitude is not None:
            results = []
            for b in buyers:
                dist = calculate_haversine(latitude, longitude, float(b["latitude"]), float(b["longitude"]))
                b_copy = dict(b)
                b_copy["distance_km"] = round(dist, 2)
                results.append(b_copy)
            # Sort by distance
            return sorted(results, key=lambda x: x["distance_km"])
            
        return buyers
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ----------------- SCHEMES ENDPOINTS -----------------

@router.get("/schemes", response_model=List[GovernmentSchemeResponse])
async def get_schemes():
    try:
        schemes = supabase_service.get_government_schemes()
        return schemes
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ----------------- NOTIFICATIONS ENDPOINTS -----------------

@router.get("/notifications", response_model=List[NotificationResponse])
async def get_notifications(user_id: str):
    try:
        notifications = supabase_service.get_notifications(user_id)
        return notifications
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/notifications/{id}/read", response_model=NotificationResponse)
async def mark_notification_as_read(id: str, user_id: str):
    try:
        notif = supabase_service.mark_notification_read(id, user_id)
        return notif
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/notifications/read-all")
async def mark_all_notifications_as_read(user_id: str):
    try:
        supabase_service.mark_all_notifications_read(user_id)
        return {"message": "All notifications marked as read."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/notifications/{id}")
async def delete_notification(id: str, user_id: str):
    success = supabase_service.delete_notification(id, user_id)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to delete notification")
    return {"message": "Notification deleted successfully"}

# ----------------- ADMIN ANALYTICS ENDPOINT -----------------

@router.get("/admin/analytics", response_model=AnalyticsResponse)
async def get_admin_analytics():
    try:
        reports = supabase_service.get_all_reports()
        alerts = supabase_service.get_crop_alerts()
        buyers = supabase_service.get_biomass_buyers()
        clusters = supabase_service.get_outbreak_clusters()

        total_reports = len(reports)
        disease_alerts = len(alerts)
        nearby_buyers = len(buyers)
        active_outbreaks = len(clusters)

        # Group reports by type
        reports_by_type = {"Agricultural Waste": 0, "Crop Disease": 0, "Illegal Dumping": 0}
        for r in reports:
            rtype = r.get("report_type")
            if rtype in reports_by_type:
                reports_by_type[rtype] += 1
            else:
                reports_by_type[rtype] = 1

        # Group alerts by severity
        alerts_by_severity = {"Low": 0, "Medium": 0, "High": 0, "Critical": 0}
        for a in alerts:
            sev = a.get("severity")
            if sev in alerts_by_severity:
                alerts_by_severity[sev] += 1
            else:
                alerts_by_severity[sev] = 1

        # Return latest 10 reports
        recent_reports = reports[:10]

        return {
            "total_reports": total_reports,
            "disease_alerts": disease_alerts,
            "nearby_buyers": nearby_buyers,
            "active_outbreaks": active_outbreaks,
            "reports_by_type": reports_by_type,
            "alerts_by_severity": alerts_by_severity,
            "recent_reports": recent_reports
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to gather analytics: {str(e)}")
