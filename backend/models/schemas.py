from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

class RoleEnum(str, Enum):
    FARMER = "Farmer"
    BUYER = "Biomass Buyer"
    OFFICER = "Government Officer"
    ADMIN = "Admin"

class ReportTypeEnum(str, Enum):
    WASTE = "Agricultural Waste"
    DISEASE = "Crop Disease"
    DUMPING = "Illegal Dumping"

class StatusEnum(str, Enum):
    PENDING = "Pending"
    PROCESSING = "Processing"
    RESOLVED = "Resolved"
    ACTIONED = "Actioned"

class AIAnalysisResult(BaseModel):
    crop_type: str
    disease_or_waste: str
    severity: str
    estimated_volume: str
    confidence_score: float

class ReportCreate(BaseModel):
    user_id: str
    report_type: ReportTypeEnum
    image_url: Optional[str] = None
    description: Optional[str] = None
    crop_type: Optional[str] = None
    latitude: float
    longitude: float

class ReportResponse(BaseModel):
    id: str
    user_id: str
    report_type: str
    image_url: Optional[str] = None
    description: Optional[str] = None
    crop_type: Optional[str] = None
    latitude: float
    longitude: float
    status: str
    ai_result: Dict[str, Any]
    created_at: datetime

class CropAlertCreate(BaseModel):
    disease_name: str
    severity: str
    latitude: float
    longitude: float
    radius_km: float

class CropAlertResponse(BaseModel):
    id: str
    disease_name: str
    severity: str
    latitude: float
    longitude: float
    radius_km: float
    created_at: datetime

class BiomassBuyerResponse(BaseModel):
    id: str
    company_name: str
    contact_person: str
    phone: str
    latitude: float
    longitude: float
    accepted_waste_types: List[str]
    capacity: float
    created_at: datetime
    distance_km: Optional[float] = None

class GovernmentSchemeResponse(BaseModel):
    id: str
    scheme_name: str
    description: str
    eligibility: str
    application_link: str
    created_at: datetime

class NotificationCreate(BaseModel):
    user_id: str
    title: str
    message: str

class NotificationResponse(BaseModel):
    id: str
    user_id: str
    title: str
    message: str
    read: bool
    created_at: datetime

class OutbreakClusterResponse(BaseModel):
    id: str
    disease_name: str
    latitude: float
    longitude: float
    severity: str
    affected_reports: int
    created_at: datetime

class AnalyzeRequest(BaseModel):
    report_id: str

class AgentRunRequest(BaseModel):
    report_id: str

class AnalyticsResponse(BaseModel):
    total_reports: int
    disease_alerts: int
    nearby_buyers: int
    active_outbreaks: int
    reports_by_type: Dict[str, int]
    alerts_by_severity: Dict[str, int]
    recent_reports: List[Dict[str, Any]]
