from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime

# Common Configuration for Pydantic V2
class BaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

# Auth schemas
class UserLogin(BaseModel):
    email: str
    password: str

class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    role: str = "Officer"
    badge_number: Optional[str] = None
    rank: Optional[str] = None
    station_id: Optional[int] = None

class UserResponse(BaseSchema):
    id: int
    email: str
    role: str
    full_name: str
    active: bool

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    role: str
    name: str
    email: str

# District & Station schemas
class DistrictResponse(BaseSchema):
    id: int
    name: str
    zone: Optional[str] = None

class StationResponse(BaseSchema):
    id: int
    name: str
    district_id: int
    latitude: float
    longitude: float

# Officer schemas
class OfficerResponse(BaseSchema):
    id: int
    badge_number: str
    rank: str
    station_id: int
    active_cases_count: int
    user: UserResponse

# Evidence schemas
class EvidenceCreate(BaseModel):
    file_name: str
    description: Optional[str] = None

class EvidenceResponse(BaseSchema):
    id: int
    fir_id: int
    file_name: str
    file_url: Optional[str] = None
    description: Optional[str] = None
    similarity_score: float

# FIR schemas
class FIRCreate(BaseModel):
    complaint_text: str
    occurrence_date: Optional[datetime] = None
    latitude: float
    longitude: float
    assigned_officer_id: Optional[int] = None
    severity: str = "Medium"
    status: str = "Pending"

class FIRResponse(BaseSchema):
    id: int
    fir_number: str
    complaint_text: str
    crime_category: str
    date_reported: datetime
    occurrence_date: datetime
    latitude: float
    longitude: float
    assigned_officer_id: Optional[int] = None
    severity: str
    status: str
    summary: Optional[str] = None
    risk_score: float
    reporter_email: Optional[str] = None
    evidences: List[EvidenceResponse] = []

# Criminal schemas
class CriminalCreate(BaseModel):
    first_name: str
    last_name: str
    wanted_status: str = "No"
    known_associates: Optional[str] = None
    vehicle_details: Optional[str] = None
    address_history: Optional[str] = None
    photo_url: Optional[str] = None
    alias: Optional[str] = None
    crime_history: Optional[str] = None

class CriminalResponse(BaseSchema):
    id: int
    first_name: str
    last_name: str
    wanted_status: str
    known_associates: Optional[str] = None
    vehicle_details: Optional[str] = None
    address_history: Optional[str] = None
    photo_url: Optional[str] = None
    alias: Optional[str] = None
    crime_history: Optional[str] = None

# Notification and Alert schemas
class AlertResponse(BaseSchema):
    id: int
    message: str
    severity: str
    date_created: datetime
    is_resolved: bool

class NotificationResponse(BaseSchema):
    id: int
    message: str
    is_read: bool
    date_created: datetime

# Audit logs
class AuditLogResponse(BaseSchema):
    id: int
    user_id: int
    action: str
    timestamp: datetime
    details: Optional[str] = None
