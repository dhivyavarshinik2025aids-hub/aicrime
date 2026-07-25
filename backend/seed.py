import datetime
import random
from sqlalchemy.orm import Session
from database import engine, SessionLocal, Base
from auth import get_password_hash
import models

# Categories of crimes
CRIME_CATEGORIES = [
    "Cyber Crime",
    "Theft",
    "Assault",
    "Narcotics",
    "Robbery",
    "Murder",
    "Extortion",
    "Kidnapping"
]

SEVERITIES = ["Low", "Medium", "High", "Critical"]
STATUSES = ["Pending", "Under Investigation", "Resolved", "Closed"]

# Complaint templates for mock data and AI testing
COMPLAINT_TEMPLATES = {
    "Cyber Crime": [
        "Victim reported unauthorized transaction of Rs. 50,000 from their bank account after receiving a phishing call pretending to be bank manager.",
        "Complainant's social media account was hacked and blackmail messages demanding money were sent to contacts.",
        "Online job fraud: Victim was tricked into paying Rs. 1.2 Lakhs for a fake remote work opportunity on a messaging app.",
        "Ransomware attack encrypted office servers. Attackers demanded 0.5 BTC to restore database access.",
        "Identity theft: False profile created in name of complainant using leaked images to defame them."
    ],
    "Theft": [
        "Burglary at a locked residential house in the afternoon. Gold ornaments worth Rs. 3 Lakhs and cash stolen.",
        "Two-wheeler vehicle (Royal Enfield Bullet, KA-05-EX-4321) stolen from outside a grocery shop.",
        "Mobile phone snatched from victim's hand while they were walking on the footpath during evening hours.",
        "Shoplifting incident at local supermarket: Electronics and premium clothing stolen by unidentified suspects.",
        "Bicycle stolen from apartment parking lot overnight."
    ],
    "Assault": [
        "Physical altercation broke out between neighbors over a parking space dispute, resulting in minor injuries.",
        "Victim was assaulted by three unidentified individuals outside a local pub late at night.",
        "Domestic dispute escalated to violence. Police intervened to restore order and protect victim.",
        "Road rage incident: Auto driver assaulted car owner after a minor collision at the intersection.",
        "A group clash during a local festival led to stone throwing and injuries to four persons."
    ],
    "Narcotics": [
        "Based on a tip-off, police raided a location and seized 10 kg of Ganja (Marijuana) from two suspects.",
        "Suspect arrested near a college campus carrying commercial quantities of MDMA pills and synthetic drugs.",
        "Police intercepted a vehicle transport smuggling brown sugar across state borders.",
        "Drug distribution network busted. A local dealer was caught with multiple baggies of cocaine and weighing scales.",
        "Raid at an abandoned warehouse revealed local storage of prohibited pharmaceutical syrups."
    ],
    "Robbery": [
        "Armed robbery at a convenience store. Three masked men threatened the cashier with a knife and fled with Rs. 20,000.",
        "Chain snatching incident: Two suspects on a bike pulled a gold chain from a lady's neck and sped away.",
        "Highway robbery: Truck driver stopped by blocked road and robbed of mobile, wallet, and cargo goods.",
        "A bank customer was followed from the branch and robbed at knife point near their vehicle.",
        "A delivery agent was cornered in a dark alley and robbed of cash collection of Rs. 35,000."
    ],
    "Murder": [
        "Body of a middle-aged male found in a park with visible stab wounds. Investigation underway.",
        "Murder due to personal rivalry: Suspect attacked victim with a blunt object, leading to immediate death.",
        "A business dispute turned deadly when one partner shot the other inside their private cabin.",
        "Unidentified deceased female found near railway tracks. Forensic team dispatched.",
        "Murder-for-gain incident at an isolated farmhouse. Elderly couple assaulted and killed; gold missing."
    ],
    "Extortion": [
        "Local business owner received threatening calls from an unknown number demanding Rs. 10 Lakhs protection money.",
        "Complainant blackmailed using private photos that suspects threatened to upload online.",
        "Politician blackmailed by gang claiming to have compromising audio recordings.",
        "Shopkeepers in the market reported a gang demanding weekly 'hafta' (protection payments) with physical threats.",
        "Contractor threatened with project disruption if they did not pay a commission to local thugs."
    ],
    "Kidnapping": [
        "A businessman's 10-year-old child was kidnapped from outside their school. Ransom call received.",
        "Young woman abducted in a white van while returning from work. Suspects demand Rs. 15 Lakhs.",
        "Abduction of a local landlord over a land dispute. Suspects forced him to sign transfer documents.",
        "A college student went missing, later identified as held hostage by acquaintance demanding money.",
        "Parent reported child taken by estranged relative without consent. Located at border checkpost."
    ]
}

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    try:
        print("Ensuring CrimeVision demo data exists...")

        # Ensure base districts and stations exist.
        if not db.query(models.District).first():
            print("Seeding Karnataka Districts...")
            districts_data = [
                {"name": "Bengaluru Urban", "zone": "Central"},
                {"name": "Mysuru", "zone": "Southern"},
                {"name": "Mangaluru (Dakshina Kannada)", "zone": "Western"},
                {"name": "Hubballi-Dharwad", "zone": "Northern"},
                {"name": "Belagavi", "zone": "Northern"},
                {"name": "Kalaburagi", "zone": "North-Eastern"},
                {"name": "Udupi", "zone": "Western"}
            ]
            districts = []
            for d in districts_data:
                district = models.District(name=d["name"], zone=d["zone"])
                db.add(district)
                districts.append(district)
            db.commit()

            print("Seeding Police Stations...")
            stations_data = [
                {"name": "Vidhana Soudha Police Station", "district_name": "Bengaluru Urban", "latitude": 12.9796, "longitude": 77.5906},
                {"name": "Koramangala Police Station", "district_name": "Bengaluru Urban", "latitude": 12.9348, "longitude": 77.6189},
                {"name": "Indiranagar Police Station", "district_name": "Bengaluru Urban", "latitude": 12.9719, "longitude": 77.6412},
                {"name": "Devaraja Police Station", "district_name": "Mysuru", "latitude": 12.3117, "longitude": 76.6508},
                {"name": "Lashkar Police Station", "district_name": "Mysuru", "latitude": 12.3182, "longitude": 76.6565},
                {"name": "Pandeshwar Police Station", "district_name": "Mangaluru (Dakshina Kannada)", "latitude": 12.8624, "longitude": 74.8427},
                {"name": "Kadri Police Station", "district_name": "Mangaluru (Dakshina Kannada)", "latitude": 12.8791, "longitude": 74.8587},
                {"name": "Hubli Sub-Urban Police Station", "district_name": "Hubballi-Dharwad", "latitude": 15.3524, "longitude": 75.1384},
                {"name": "Belagavi Town Police Station", "district_name": "Belagavi", "latitude": 15.8569, "longitude": 74.5064}
            ]
            stations = []
            for s in stations_data:
                district = db.query(models.District).filter(models.District.name == s["district_name"]).first()
                if not district:
                    continue
                station = models.PoliceStation(
                    name=s["name"],
                    district_id=district.id,
                    latitude=s["latitude"],
                    longitude=s["longitude"]
                )
                db.add(station)
                stations.append(station)
            db.commit()
        else:
            stations = db.query(models.PoliceStation).all()

        # Ensure demo users and officers exist.
        if db.query(models.User).count() == 0:
            print("Seeding Users & Officers...")
            user_roles = [
                {"email": "admin@ksp.gov.in", "name": "Shri M. N. Anucheth", "role": "Admin", "badge": "IPS-050", "rank": "Superintendent of Police", "station_idx": 1},
                {"email": "officer1@ksp.gov.in", "name": "Inspector Praveen Rao", "role": "Officer", "badge": "KSP-8431", "rank": "Police Inspector", "station_idx": 1},
                {"email": "officer2@ksp.gov.in", "name": "Sub-Inspector Kavitha Patil", "role": "Officer", "badge": "KSP-9245", "rank": "Sub-Inspector", "station_idx": 2},
                {"email": "officer3@ksp.gov.in", "name": "Sub-Inspector Ramesh Nayak", "role": "Officer", "badge": "KSP-1123", "rank": "Sub-Inspector", "station_idx": 3},
                {"email": "superadmin@ksp.gov.in", "name": "Super Admin Arvind Kumar", "role": "Super Admin", "badge": "KSP-0001", "rank": "Deputy Inspector General", "station_idx": 0},
                {"email": "user@ksp.gov.in", "name": "Citizen Ramesh Gowda", "role": "User"}
            ]
            officers = []
            password_hash = get_password_hash("ksp123")
            for u in user_roles:
                user = models.User(
                    email=u["email"],
                    hashed_password=password_hash,
                    role=u["role"],
                    full_name=u["name"],
                    active=True
                )
                db.add(user)
                db.flush()
                if u["role"] != "User":
                    station_id = stations[u["station_idx"]].id if u["station_idx"] < len(stations) else stations[0].id
                    officer = models.Officer(
                        user_id=user.id,
                        badge_number=u["badge"],
                        rank=u["rank"],
                        station_id=station_id,
                        active_cases_count=0
                    )
                    db.add(officer)
                    officers.append(officer)
            db.commit()
        else:
            officers = db.query(models.Officer).all()

        # Ensure criminals exist.
        if db.query(models.Criminal).count() == 0:
            print("Seeding Criminal Database...")
            criminals_data = [
                {"first_name": "Ramesh", "last_name": "Kumar", "wanted_status": "Most Wanted", "alias": "Blade Ramesh", "known_associates": "Suresh Gowda, Anil K", "vehicle_details": "Black Pulsar 220 (KA-04-H-8899)", "address_history": "No. 45, 3rd Cross, Peenya Industrial Area, Bengaluru", "photo_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150", "crime_history": "Repeated offenses of robbery, assault, and local extortion. Active since 2021."},
                {"first_name": "Suresh", "last_name": "Gowda", "wanted_status": "Wanted", "alias": "Gowda Bhai", "known_associates": "Ramesh Kumar, Vikram Singh", "vehicle_details": "White Toyota Fortuner (KA-51-MD-0077)", "address_history": "Gowda Farmhouse, Nelamangala, Bengaluru Rural", "photo_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150", "crime_history": "Charged with illegal arms possession, land grabbing, and contractor extortion."},
                {"first_name": "Vikram", "last_name": "Singh", "wanted_status": "Wanted", "alias": "Vicky", "known_associates": "Suresh Gowda, Mohan Lal", "vehicle_details": "Grey Honda City (KA-03-MK-4488)", "address_history": "Flat 302, Green Glen Layout, Bellandur, Bengaluru", "photo_url": "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150", "crime_history": "Inter-state narcotics distributor. Suspected connections with drug syndicates in Goa."},
                {"first_name": "Mohan", "last_name": "Lal", "wanted_status": "No", "alias": "Chotu", "known_associates": "Vikram Singh", "vehicle_details": "Blue Honda Activa (KA-05-J-2211)", "address_history": "Slum Quarters, DJ Halli, Bengaluru", "photo_url": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150", "crime_history": "Minor theft, pickpocketing, and acting as local drug peddler for Vikram Singh."},
                {"first_name": "Shanti", "last_name": "Swaroop", "wanted_status": "Most Wanted", "alias": "Phish Master", "known_associates": "Anil K", "vehicle_details": "White Hyundai Creta (KA-53-Z-9911)", "address_history": "Penthouse, Shanthi Residency, Whitefield, Bengaluru", "photo_url": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150", "crime_history": "Mastermind of corporate business email compromise and cyber financial frauds totaling Rs. 4 Crores."},
                {"first_name": "Anil", "last_name": "K.", "wanted_status": "Wanted", "alias": "Carder Anil", "known_associates": "Ramesh Kumar, Shanti Swaroop", "vehicle_details": "Red Maruti Swift (KA-01-MJ-5566)", "address_history": "No. 12, Banashankari 3rd Stage, Bengaluru", "photo_url": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150", "crime_history": "Credit card skimming and unauthorized POS terminal installations. Arrested once in 2023, currently on bail but missing."}
            ]
            for c in criminals_data:
                db.add(models.Criminal(**c))
            db.commit()

        # Ensure FIRs exist.
        if db.query(models.FIR).count() == 0:
            print("Generating mock FIRs (last 12 months)...")
            fir_count = 150
            start_date = datetime.datetime.utcnow() - datetime.timedelta(days=365)
            for i in range(fir_count):
                category = random.choice(CRIME_CATEGORIES)
                complaint_text = random.choice(COMPLAINT_TEMPLATES[category])
                station = random.choice(stations or db.query(models.PoliceStation).all())
                days_offset = random.randint(0, 365)
                date_reported = start_date + datetime.timedelta(days=days_offset, hours=random.randint(0, 23))
                occurrence_date = date_reported - datetime.timedelta(hours=random.randint(1, 48))
                lat = station.latitude + random.uniform(-0.04, 0.04)
                lon = station.longitude + random.uniform(-0.04, 0.04)
                officer = random.choice(officers) if officers else None
                if officer:
                    officer.active_cases_count += 1
                severity = random.choice(SEVERITIES)
                status = random.choice(STATUSES)
                dist_short = station.name.split()[0][:3].upper()
                fir_number = f"FIR-{date_reported.year}-{dist_short}-{i+1:04d}"
                base_risk = 5.0
                if severity == "Critical": base_risk += 3.5
                elif severity == "High": base_risk += 2.0
                elif severity == "Low": base_risk -= 2.0
                if category in ["Murder", "Narcotics", "Robbery"]: base_risk += 1.5
                risk_score = min(max(base_risk + random.uniform(-1, 1), 1.0), 10.0)
                summary = f"Summary of incident {fir_number}: An incident of {category} was reported at {station.name} jurisdiction on {date_reported.strftime('%Y-%m-%d')}. Complaint details indicate: '{complaint_text[:120]}...'"
                fir = models.FIR(
                    fir_number=fir_number,
                    complaint_text=complaint_text,
                    crime_category=category,
                    date_reported=date_reported,
                    occurrence_date=occurrence_date,
                    latitude=lat,
                    longitude=lon,
                    assigned_officer_id=officer.id if officer else None,
                    severity=severity,
                    status=status,
                    summary=summary,
                    risk_score=round(risk_score, 1)
                )
                db.add(fir)
                db.flush()
                if random.random() > 0.6:
                    evidence_types = ["CCTV_footage.mp4", "CrimeScene_photo.jpg", "Fingerprint_report.pdf", "ThreateningLetter.png", "CyberLog_analysis.csv"]
                    db.add(models.Evidence(
                        fir_id=fir.id,
                        file_name=f"{fir_number}_{random.choice(evidence_types)}",
                        file_url=f"/evidence/{fir_number}/doc.bin",
                        description=f"Evidence collected for crime category: {category}",
                        similarity_score=round(random.uniform(0.1, 0.95), 2)
                    ))
            db.commit()

        # Ensure alerts exist.
        if db.query(models.Alert).count() == 0:
            print("Seeding Alerts...")
            alerts_data = [
                {"message": "High density of cyber crimes detected in Koramangala, Bengaluru jurisdiction.", "severity": "High"},
                {"message": "Wanted suspect Ramesh 'Blade' Kumar last spotted in Peenya industrial area.", "severity": "Critical"},
                {"message": "Unusual increase in vehicle thefts reported in Mysuru Devaraja area.", "severity": "Medium"}
            ]
            for a in alerts_data:
                db.add(models.Alert(message=a["message"], severity=a["severity"], date_created=datetime.datetime.utcnow()))
            db.commit()

        print("Demo data is now available for dashboards, maps, alerts, FIRs, and criminal records.")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
