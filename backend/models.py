from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base
import datetime

class District(Base):
    __tablename__ = "districts"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    zone = Column(String(100), nullable=True)
    
    stations = relationship("PoliceStation", back_populates="district")

class PoliceStation(Base):
    __tablename__ = "police_stations"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    district_id = Column(Integer, ForeignKey("districts.id"), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    
    district = relationship("District", back_populates="stations")
    officers = relationship("Officer", back_populates="station")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="Officer")  # Officer, Admin, Super Admin
    full_name = Column(String(100), nullable=False)
    active = Column(Boolean, default=True)
    
    officer_profile = relationship("Officer", back_populates="user", uselist=False)
    audit_logs = relationship("AuditLog", back_populates="user")

class Officer(Base):
    __tablename__ = "officers"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    badge_number = Column(String(50), unique=True, nullable=False)
    rank = Column(String(100), nullable=False)
    station_id = Column(Integer, ForeignKey("police_stations.id"), nullable=False)
    active_cases_count = Column(Integer, default=0)
    
    user = relationship("User", back_populates="officer_profile")
    station = relationship("PoliceStation", back_populates="officers")
    firs = relationship("FIR", back_populates="officer")

class FIR(Base):
    __tablename__ = "fir"
    id = Column(Integer, primary_key=True, index=True)
    fir_number = Column(String(100), unique=True, index=True, nullable=False)
    complaint_text = Column(Text, nullable=False)
    crime_category = Column(String(100), nullable=False)  # Cyber Crime, Theft, Assault, etc.
    date_reported = Column(DateTime, default=datetime.datetime.utcnow)
    occurrence_date = Column(DateTime, default=datetime.datetime.utcnow)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    assigned_officer_id = Column(Integer, ForeignKey("officers.id"), nullable=True)
    severity = Column(String(50), default="Medium")  # Low, Medium, High, Critical
    status = Column(String(50), default="Pending")  # Pending, Under Investigation, Resolved, Closed
    summary = Column(Text, nullable=True)
    risk_score = Column(Float, default=5.0)  # 0.0 to 10.0 scale
    reporter_email = Column(String(150), nullable=True)
    
    officer = relationship("Officer", back_populates="firs")
    evidences = relationship("Evidence", back_populates="fir")

class Evidence(Base):
    __tablename__ = "evidence"
    id = Column(Integer, primary_key=True, index=True)
    fir_id = Column(Integer, ForeignKey("fir.id"), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_url = Column(String(512), nullable=True)
    description = Column(Text, nullable=True)
    similarity_score = Column(Float, default=0.0)
    
    fir = relationship("FIR", back_populates="evidences")

class Criminal(Base):
    __tablename__ = "criminals"
    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    wanted_status = Column(String(50), default="No")  # Wanted, Most Wanted, None
    known_associates = Column(Text, nullable=True)  # Comma-separated names or text
    vehicle_details = Column(String(200), nullable=True)
    address_history = Column(Text, nullable=True)
    photo_url = Column(String(512), nullable=True)
    alias = Column(String(100), nullable=True)
    crime_history = Column(Text, nullable=True)  # Summary of past offenses

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    message = Column(String(500), nullable=False)
    severity = Column(String(50), default="Medium")  # Medium, High, Critical
    date_created = Column(DateTime, default=datetime.datetime.utcnow)
    is_resolved = Column(Boolean, default=False)

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    message = Column(String(500), nullable=False)
    is_read = Column(Boolean, default=False)
    date_created = Column(DateTime, default=datetime.datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action = Column(String(200), nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    details = Column(Text, nullable=True)
    
    user = relationship("User", back_populates="audit_logs")
