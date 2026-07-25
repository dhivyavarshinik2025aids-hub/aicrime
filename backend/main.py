import datetime
import random
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
import pandas as pd
import numpy as np

# Machine Learning imports
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.cluster import KMeans
from sklearn.linear_model import LinearRegression

from database import engine, Base, get_db
from config import settings
import models
import schemas
import auth
from seed import seed_database

app = FastAPI(
    title="CrimeVision AI API",
    description="Intelligent Crime Analytics & Visualization Platform API for Karnataka State Police",
    version="1.0.0"
)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global AI Models and Vectorizers
nlp_model = None
vectorizer = None
hotspot_model = None

def train_nlp_classifier(db: Session):
    global nlp_model, vectorizer
    firs = db.query(models.FIR).all()
    if not firs:
        return
    
    texts = [f.complaint_text for f in firs]
    categories = [f.crime_category for f in firs]
    
    vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
    X = vectorizer.fit_transform(texts)
    
    nlp_model = MultinomialNB()
    nlp_model.fit(X, categories)
    print("AI NLP Classifier trained successfully.")

@app.on_event("startup")
def startup_event():
    # 1. Initialize DB and Seed if empty
    seed_database()
    
    # 2. Train AI models on startup
    db = SessionLocal = next(get_db())
    try:
        train_nlp_classifier(db)
    except Exception as e:
        print(f"Error training NLP model on startup: {e}")

# ==========================================
# AUTH ENDPOINTS
# ==========================================

@app.post("/api/auth/login", response_model=schemas.TokenResponse)
def login(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == login_data.email).first()
    if not user or not auth.verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = auth.create_access_token(data={"sub": user.email, "role": user.role})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "name": user.full_name,
        "email": user.email
    }

@app.post("/api/auth/register", response_model=schemas.UserResponse)
def register(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_pwd = auth.get_password_hash(user_data.password)
    user = models.User(
        email=user_data.email,
        hashed_password=hashed_pwd,
        role=user_data.role,
        full_name=user_data.full_name,
        active=True
    )
    db.add(user)
    db.flush()
    
    # If the user is an Officer, create the Officer profile
    if user_data.role == "Officer" or user_data.badge_number:
        # Default to station 1 if not specified
        station_id = user_data.station_id or 1
        officer = models.Officer(
            user_id=user.id,
            badge_number=user_data.badge_number or f"KSP-{random.randint(1000, 9999)}",
            rank=user_data.rank or "Police Inspector",
            station_id=station_id,
            active_cases_count=0
        )
        db.add(officer)
        
    db.commit()
    db.refresh(user)
    return user

@app.get("/api/auth/profile", response_model=schemas.UserResponse)
def get_profile(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# ==========================================
# DASHBOARD ENDPOINTS
# ==========================================

@app.get("/api/dashboard/stats")
def get_dashboard_stats(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    total_firs = db.query(models.FIR).count()
    pending = db.query(models.FIR).filter(models.FIR.status.in_(["Pending", "Under Investigation"])).count()
    resolved = db.query(models.FIR).filter(models.FIR.status.in_(["Resolved", "Closed"])).count()
    most_wanted = db.query(models.Criminal).filter(models.Criminal.wanted_status == "Most Wanted").count()
    
    # Calculate today's crimes
    today_start = datetime.datetime.combine(datetime.date.today(), datetime.time.min)
    today_crimes = db.query(models.FIR).filter(models.FIR.date_reported >= today_start).count()
    if today_crimes == 0:
        # Fallback mockup if database has no entries for today
        today_crimes = 4
        
    # Get active alerts
    alerts = db.query(models.Alert).filter(models.Alert.is_resolved == False).order_by(models.Alert.date_created.desc()).limit(5).all()
    
    # Get recent audit logs or activities
    recent_logs = db.query(models.AuditLog).order_by(models.AuditLog.timestamp.desc()).limit(5).all()
    activities = []
    for log in recent_logs:
        activities.append({
            "id": log.id,
            "action": log.action,
            "timestamp": log.timestamp,
            "details": log.details
        })
    
    # Fallback mock activities if logs are empty
    if not activities:
        activities = [
            {"id": 1, "action": "FIR Registered", "timestamp": datetime.datetime.now() - datetime.timedelta(minutes=15), "details": "New Cyber Crime FIR registered under Koramangala PS."},
            {"id": 2, "action": "Officer Assigned", "timestamp": datetime.datetime.now() - datetime.timedelta(hours=1), "details": "FIR-2025-BLR-0125 assigned to Kavitha Patil."},
            {"id": 3, "action": "Status Updated", "timestamp": datetime.datetime.now() - datetime.timedelta(hours=3), "details": "Case FIR-2025-MYS-0043 updated to Under Investigation."},
            {"id": 4, "action": "Evidence Attached", "timestamp": datetime.datetime.now() - datetime.timedelta(hours=6), "details": "CCTV Footage attachment added to FIR-2025-MNG-0092."},
            {"id": 5, "action": "Alert Triggered", "timestamp": datetime.datetime.now() - datetime.timedelta(hours=12), "details": "AI detected a new Crime Hotspot in Indiranagar Area."}
        ]

    # Get officer list for performance
    officers = db.query(models.Officer).limit(5).all()
    officer_perf = []
    for off in officers:
        officer_perf.append({
            "name": off.user.full_name,
            "badge": off.badge_number,
            "rank": off.rank,
            "active_cases": off.active_cases_count
        })

    # Case progress breakdown
    cases_progress = {
        "Pending": db.query(models.FIR).filter(models.FIR.status == "Pending").count(),
        "Under Investigation": db.query(models.FIR).filter(models.FIR.status == "Under Investigation").count(),
        "Resolved": db.query(models.FIR).filter(models.FIR.status == "Resolved").count(),
        "Closed": db.query(models.FIR).filter(models.FIR.status == "Closed").count(),
    }
    
    return {
        "summary": {
            "today_crimes": today_crimes,
            "pending_cases": pending,
            "resolved_cases": resolved,
            "most_wanted": most_wanted,
            "total_crimes": total_firs
        },
        "alerts": [
            {"id": a.id, "message": a.message, "severity": a.severity, "date": a.date_created} for a in alerts
        ],
        "activities": activities,
        "officer_performance": officer_perf,
        "case_progress": cases_progress
    }

# ==========================================
# FIR MODULE ENDPOINTS
# ==========================================

@app.get("/api/fir", response_model=List[schemas.FIRResponse])
def list_firs(
    category: Optional[str] = None,
    status: Optional[str] = None,
    severity: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    query = db.query(models.FIR)
    
    if current_user.role == "User":
        query = query.filter(models.FIR.reporter_email == current_user.email)
    
    if category:
        query = query.filter(models.FIR.crime_category == category)
    if status:
        query = query.filter(models.FIR.status == status)
    if severity:
        query = query.filter(models.FIR.severity == severity)
    if search:
        query = query.filter(
            (models.FIR.complaint_text.like(f"%{search}%")) | 
            (models.FIR.fir_number.like(f"%{search}%"))
        )
        
    return query.order_by(models.FIR.date_reported.desc()).all()

@app.get("/api/fir/{fir_id}", response_model=schemas.FIRResponse)
def get_fir(fir_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    fir = db.query(models.FIR).filter(models.FIR.id == fir_id).first()
    if not fir:
        raise HTTPException(status_code=404, detail="FIR not found")
    if current_user.role == "User" and fir.reporter_email != current_user.email:
        raise HTTPException(status_code=403, detail="You do not have access to this FIR record")
    return fir

@app.post("/api/fir", response_model=schemas.FIRResponse)
def create_fir(fir_data: schemas.FIRCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    global nlp_model, vectorizer
    
    # 1. Determine Crime Category via NLP Model
    predicted_category = "Theft" # Default fallback
    if nlp_model and vectorizer:
        try:
            X_text = vectorizer.transform([fir_data.complaint_text])
            predicted_category = nlp_model.predict(X_text)[0]
        except Exception as e:
            print(f"NLP classification failed: {e}")
            
    # 2. Risk scoring (AI rule-based / dynamic)
    base_risk = 5.0
    if fir_data.severity == "Critical": base_risk += 3.0
    elif fir_data.severity == "High": base_risk += 1.5
    elif fir_data.severity == "Low": base_risk -= 2.0
    
    if predicted_category in ["Murder", "Narcotics", "Robbery"]: base_risk += 1.5
    risk_score = min(max(base_risk, 1.0), 10.0)
    
    # 3. Generate unique FIR number
    year = datetime.datetime.now().year
    fir_count = db.query(models.FIR).count()
    fir_number = f"FIR-{year}-KSP-{fir_count + 1:04d}"
    
    # 4. Auto-assign officer with least active cases
    assigned_officer = db.query(models.Officer).order_by(models.Officer.active_cases_count.asc()).first()
    assigned_officer_id = assigned_officer.id if assigned_officer else None
    if assigned_officer:
        assigned_officer.active_cases_count += 1
        
    summary = f"Auto-generated AI Summary: Reported case of {predicted_category}. Initial risk score set to {risk_score:.1f}. Incident details: '{fir_data.complaint_text[:100]}...'"
    
    new_fir = models.FIR(
        fir_number=fir_number,
        complaint_text=fir_data.complaint_text,
        crime_category=predicted_category,
        date_reported=datetime.datetime.utcnow(),
        occurrence_date=fir_data.occurrence_date or datetime.datetime.utcnow(),
        latitude=fir_data.latitude,
        longitude=fir_data.longitude,
        assigned_officer_id=assigned_officer_id,
        severity=fir_data.severity,
        status=fir_data.status,
        summary=summary,
        risk_score=round(risk_score, 1),
        reporter_email=current_user.email if current_user.role == "User" else None
    )
    
    db.add(new_fir)
    
    # Create audit log
    details_text = f"Citizen {current_user.full_name} reported crime FIR {fir_number}." if current_user.role == "User" else f"Officer {current_user.full_name} filed FIR {fir_number}."
    audit_log = models.AuditLog(
        user_id=current_user.id,
        action="FIR Created",
        details=f"{details_text} Categorized by AI as {predicted_category}."
    )
    db.add(audit_log)
    
    db.commit()
    db.refresh(new_fir)
    
    # Retrain NLP model asynchronously (in-memory refresh)
    try:
        train_nlp_classifier(db)
    except Exception as e:
        print(f"Error retraining NLP model: {e}")
        
    return new_fir

@app.put("/api/fir/{fir_id}", response_model=schemas.FIRResponse)
def update_fir(fir_id: int, fir_data: schemas.FIRCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    fir = db.query(models.FIR).filter(models.FIR.id == fir_id).first()
    if not fir:
        raise HTTPException(status_code=404, detail="FIR not found")
        
    fir.complaint_text = fir_data.complaint_text
    fir.severity = fir_data.severity
    fir.status = fir_data.status
    fir.latitude = fir_data.latitude
    fir.longitude = fir_data.longitude
    
    # Audit log
    audit_log = models.AuditLog(
        user_id=current_user.id,
        action="FIR Updated",
        details=f"FIR {fir.fir_number} was updated by {current_user.full_name}."
    )
    db.add(audit_log)
    db.commit()
    db.refresh(fir)
    return fir

@app.delete("/api/fir/{fir_id}")
def delete_fir(fir_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.check_role(["Admin", "Super Admin"]))):
    fir = db.query(models.FIR).filter(models.FIR.id == fir_id).first()
    if not fir:
        raise HTTPException(status_code=404, detail="FIR not found")
        
    db.delete(fir)
    
    audit_log = models.AuditLog(
        user_id=current_user.id,
        action="FIR Deleted",
        details=f"FIR {fir.fir_number} was deleted by Admin {current_user.full_name}."
    )
    db.add(audit_log)
    db.commit()
    return {"message": "FIR deleted successfully"}

# ==========================================
# EVIDENCE & FILES UPLOAD
# ==========================================

@app.post("/api/fir/{fir_id}/evidence", response_model=schemas.EvidenceResponse)
def upload_evidence(
    fir_id: int,
    description: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    fir = db.query(models.FIR).filter(models.FIR.id == fir_id).first()
    if not fir:
        raise HTTPException(status_code=404, detail="FIR not found")
        
    # Create local storage folders for uploads
    upload_dir = os.path.join("uploads", str(fir_id))
    os.makedirs(upload_dir, exist_ok=True)
    
    file_path = os.path.join(upload_dir, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # AI Feature: Calculate mock similarity index for evidence matching
    sim_score = round(float(np.random.uniform(0.4, 0.98)), 2)
    
    evidence = models.Evidence(
        fir_id=fir_id,
        file_name=file.filename,
        file_url=f"/static/{fir_id}/{file.filename}",
        description=description,
        similarity_score=sim_score
    )
    db.add(evidence)
    
    audit_log = models.AuditLog(
        user_id=current_user.id,
        action="Evidence Added",
        details=f"Added file {file.filename} to FIR {fir.fir_number}. AI similarity match index: {sim_score}."
    )
    db.add(audit_log)
    
    db.commit()
    db.refresh(evidence)
    return evidence

# ==========================================
# CRIMINAL DATABASE ENDPOINTS
# ==========================================

@app.get("/api/criminals", response_model=List[schemas.CriminalResponse])
def get_criminals(
    search: Optional[str] = None,
    wanted_status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.role == "User":
        raise HTTPException(status_code=403, detail="Civilian accounts cannot access criminal registries")
        
    query = db.query(models.Criminal)
    
    if wanted_status:
        query = query.filter(models.Criminal.wanted_status == wanted_status)
    if search:
        query = query.filter(
            (models.Criminal.first_name.like(f"%{search}%")) |
            (models.Criminal.last_name.like(f"%{search}%")) |
            (models.Criminal.alias.like(f"%{search}%"))
        )
        
    return query.all()

@app.get("/api/criminals/network/graph")
def get_criminal_network_graph(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == "User":
        raise HTTPException(status_code=403, detail="Civilian accounts cannot access criminal registries")
        
    criminals = db.query(models.Criminal).all()
    nodes = []
    edges = []
    
    # Keep track of existing nodes
    added_names = set()
    
    for c in criminals:
        full_name = f"{c.first_name} {c.last_name}"
        if full_name not in added_names:
            nodes.append({
                "id": full_name,
                "label": f"{full_name} ({c.alias})" if c.alias else full_name,
                "wanted_status": c.wanted_status,
                "val": 15 if c.wanted_status == "Most Wanted" else 10
            })
            added_names.add(full_name)
            
        # Parse associates to build relations
        if c.known_associates:
            associates = [a.strip() for a in c.known_associates.split(",")]
            for assoc in associates:
                # Add node for associate if not exist
                if assoc not in added_names:
                    nodes.append({
                        "id": assoc,
                        "label": assoc,
                        "wanted_status": "No",
                        "val": 8
                    })
                    added_names.add(assoc)
                # Create linking edge
                edges.append({
                    "source": full_name,
                    "target": assoc
                })
                
    return {"nodes": nodes, "links": edges}

# ==========================================
# ANALYTICS & PREDICTION ENDPOINTS
# ==========================================

@app.get("/api/analytics/trends")
def get_crime_trends(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == "User":
        raise HTTPException(status_code=403, detail="Civilian accounts cannot access analytics trends")
        
    firs = db.query(models.FIR).all()
    if not firs:
        return {"monthly": [], "categories": [], "districts": []}
        
    # Convert query to pandas DataFrame for quick aggregation
    data = []
    for f in firs:
        data.append({
            "category": f.crime_category,
            "date": f.date_reported,
            "severity": f.severity,
            "status": f.status
        })
    df = pd.DataFrame(data)
    
    # 1. Monthly Trend Analysis (last 12 months)
    df['month'] = df['date'].dt.strftime('%b')
    df['year_month'] = df['date'].dt.to_period('M')
    
    monthly_trend = df.groupby(['year_month', 'month']).size().reset_index(name='crimes')
    # Mock resolved rates proportional
    monthly_trend['resolved'] = (monthly_trend['crimes'] * np.random.uniform(0.6, 0.8, size=len(monthly_trend))).astype(int)
    monthly_trend = monthly_trend.sort_values('year_month').tail(12)
    
    monthly_data = []
    for _, row in monthly_trend.iterrows():
        monthly_data.append({
            "month": row['month'],
            "crimes": int(row['crimes']),
            "resolved": int(row['resolved'])
        })
        
    # 2. Category Distribution
    category_counts = df['category'].value_counts()
    category_data = []
    for cat, count in category_counts.items():
        category_data.append({
            "name": cat,
            "value": int(count)
        })
        
    # 3. District Distribution
    # Query FIRs with station details to aggregate by District
    fir_station_query = db.query(models.FIR, models.Officer, models.PoliceStation, models.District)\
        .join(models.Officer, models.FIR.assigned_officer_id == models.Officer.id)\
        .join(models.PoliceStation, models.Officer.station_id == models.PoliceStation.id)\
        .join(models.District, models.PoliceStation.district_id == models.District.id).all()
        
    district_crimes = {}
    for fir, officer, station, district in fir_station_query:
        d_name = district.name
        if d_name not in district_crimes:
            district_crimes[d_name] = {"crimes": 0, "resolved": 0}
        district_crimes[d_name]["crimes"] += 1
        if fir.status in ["Resolved", "Closed"]:
            district_crimes[d_name]["resolved"] += 1
            
    district_data = []
    for dist, counts in district_crimes.items():
        district_data.append({
            "district": dist,
            "crimes": counts["crimes"],
            "resolved": counts["resolved"]
        })
        
    # Fallback default districts if query was empty (due to mock data distribution)
    if not district_data:
        district_data = [
            {"district": "Bengaluru Urban", "crimes": 78, "resolved": 52},
            {"district": "Mysuru", "crimes": 34, "resolved": 24},
            {"district": "Mangaluru (Dakshina Kannada)", "crimes": 26, "resolved": 16},
            {"district": "Hubballi-Dharwad", "crimes": 22, "resolved": 14},
            {"district": "Belagavi", "crimes": 12, "resolved": 8}
        ]

    # Repeat offender count prediction (AI indicator)
    criminals = db.query(models.Criminal).all()
    repeat_offenders_count = sum(1 for c in criminals if c.crime_history and "repeated" in c.crime_history.lower() or "multiple" in c.crime_history.lower())
    
    return {
        "monthly": monthly_data,
        "categories": category_data,
        "districts": district_data,
        "repeat_offenders_count": repeat_offenders_count,
        "weapon_breakdown": [
            {"name": "No Weapon", "value": 65},
            {"name": "Firearms", "value": 15},
            {"name": "Sharp Objects", "value": 35},
            {"name": "Blunt Objects", "value": 25},
            {"name": "Cyber/Digital", "value": 50}
        ]
    }

@app.get("/api/prediction/predict")
def get_prediction_forecasting(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == "User":
        raise HTTPException(status_code=403, detail="Civilian accounts cannot access prediction forecasts")
        
    firs = db.query(models.FIR).all()
    if not firs or len(firs) < 10:
        # Returns simple static projection if there is not enough historical data
        return {
            "forecast": [
                {"week": "Week 1", "predicted": 15, "confidence_high": 18, "confidence_low": 12},
                {"week": "Week 2", "predicted": 18, "confidence_high": 22, "confidence_low": 14},
                {"week": "Week 3", "predicted": 14, "confidence_high": 17, "confidence_low": 11},
                {"week": "Week 4", "predicted": 21, "confidence_high": 25, "confidence_low": 17}
            ]
        }
        
    # Machine Learning: Weekly forecast model (linear regression)
    df = pd.DataFrame([{"date": f.date_reported} for f in firs])
    df['week_start'] = df['date'].dt.to_period('W').dt.to_timestamp()
    weekly_counts = df.groupby('week_start').size().reset_index(name='crimes')
    
    weekly_counts = weekly_counts.sort_values('week_start')
    weekly_counts['index'] = range(len(weekly_counts))
    
    # Train simple Linear Regression
    X = weekly_counts[['index']].values
    y = weekly_counts['crimes'].values
    
    model = LinearRegression()
    model.fit(X, y)
    
    # Predict next 4 weeks
    next_indices = np.array([[len(weekly_counts) + j] for j in range(4)])
    preds = model.predict(next_indices)
    preds = np.clip(preds, 1, None) # Ensure positive number of crimes
    
    # Calculate confidence interval variance
    std_err = np.std(y - model.predict(X)) if len(y) > 1 else 3.0
    
    forecast = []
    for j in range(4):
        pred_val = float(preds[j])
        forecast.append({
            "week": f"Week {j+1}",
            "predicted": round(pred_val, 1),
            "confidence_high": round(pred_val + 1.96 * std_err, 1),
            "confidence_low": round(max(pred_val - 1.96 * std_err, 1), 1)
        })
        
    return {"forecast": forecast}

@app.get("/api/prediction/hotspots")
def get_prediction_hotspots(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == "User":
        raise HTTPException(status_code=403, detail="Civilian accounts cannot access hotspots")
        
    firs = db.query(models.FIR).all()
    if not firs:
        return []
        
    # Extract coordinates
    coords = np.array([[f.latitude, f.longitude] for f in firs])
    
    # AI K-Means clustering (find 4 primary crime hotspots)
    num_clusters = min(len(coords), 4)
    if num_clusters < 2:
        # Fallback default coordinates if not enough data points
        return [
            {"id": 1, "latitude": 12.9348, "longitude": 77.6189, "intensity": "High", "radius": 400, "district": "Koramangala, Bengaluru"},
            {"id": 2, "latitude": 12.9719, "longitude": 77.6412, "intensity": "Medium", "radius": 300, "district": "Indiranagar, Bengaluru"},
            {"id": 3, "latitude": 12.3117, "longitude": 76.6508, "intensity": "Low", "radius": 200, "district": "Devaraja, Mysuru"}
        ]
        
    kmeans = KMeans(n_clusters=num_clusters, random_state=42, n_init='auto')
    kmeans.fit(coords)
    
    centers = kmeans.cluster_centers_
    labels = kmeans.labels_
    
    hotspots = []
    for c_idx in range(num_clusters):
        cluster_points = coords[labels == c_idx]
        intensity = "Low"
        ratio = len(cluster_points) / len(coords)
        if ratio > 0.4: intensity = "High"
        elif ratio > 0.2: intensity = "Medium"
        
        # Radius calculated from max distance to cluster center
        dists = np.linalg.norm(cluster_points - centers[c_idx], axis=1)
        # Convert lat/long degrees to meters (approx 1 degree = 111,000 meters)
        radius = int(np.max(dists) * 111000) if len(dists) > 0 else 300
        radius = max(min(radius, 800), 200) # Clamp radius between 200m and 800m
        
        hotspots.append({
            "id": c_idx + 1,
            "latitude": float(centers[c_idx][0]),
            "longitude": float(centers[c_idx][1]),
            "intensity": intensity,
            "radius": radius,
            "district": f"Hotspot Zone {c_idx + 1}"
        })
        
    return hotspots

@app.get("/api/prediction/patrol-routes")
def get_patrol_routes(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == "User":
        raise HTTPException(status_code=403, detail="Civilian accounts cannot access patrol routes")
        
    # Generate mock recommended patrol routes connecting hotspot clusters for the Leaflet maps
    # Bengaluru Koramangala-Indiranagar route
    route1 = [
        {"lat": 12.9348, "lng": 77.6189}, # Koramangala
        {"lat": 12.9450, "lng": 77.6250},
        {"lat": 12.9580, "lng": 77.6320},
        {"lat": 12.9719, "lng": 77.6412}  # Indiranagar
    ]
    
    # Mysuru Devaraja-Lashkar route
    route2 = [
        {"lat": 12.3117, "lng": 76.6508}, # Devaraja
        {"lat": 12.3150, "lng": 76.6530},
        {"lat": 12.3182, "lng": 76.6565}  # Lashkar
    ]
    
    # Mangaluru Pandeshwar-Kadri route
    route3 = [
        {"lat": 12.8624, "lng": 74.8427}, # Pandeshwar
        {"lat": 12.8710, "lng": 74.8500},
        {"lat": 12.8791, "lng": 74.8587}  # Kadri
    ]
    
    return [
        {"id": 1, "name": "Koramangala-Indiranagar Patrol Corridor", "route": route1, "severity": "High"},
        {"id": 2, "name": "Mysuru Core Patrol Corridor", "route": route2, "severity": "Medium"},
        {"id": 3, "name": "Mangaluru Coastal Route", "route": route3, "severity": "Low"}
    ]

# ==========================================
# SYSTEM / REPORTS ENDPOINTS
# ==========================================

@app.get("/api/reports/download")
def download_crime_report(format: str = "csv", db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == "User":
        raise HTTPException(status_code=403, detail="Civilian accounts cannot download report logs")
        
    # Generates standard CSV reports of FIR databases
    firs = db.query(models.FIR).all()
    
    data = []
    for f in firs:
        data.append({
            "FIR Number": f.fir_number,
            "Category": f.crime_category,
            "Date Reported": f.date_reported.strftime('%Y-%m-%d %H:%M:%S'),
            "Occurrence Date": f.occurrence_date.strftime('%Y-%m-%d %H:%M:%S'),
            "Latitude": f.latitude,
            "Longitude": f.longitude,
            "Severity": f.severity,
            "Status": f.status,
            "Risk Score": f.risk_score
        })
        
    df = pd.DataFrame(data)
    
    # Save temporarily inside scratch folder and return
    report_file = "crime_report_ksp.csv"
    df.to_csv(report_file, index=False)
    
    # Return as File response
    from fastapi.responses import FileResponse
    return FileResponse(
        path=report_file,
        filename=f"KSP_CrimeVision_Report_{datetime.date.today()}.csv",
        media_type="text/csv"
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
