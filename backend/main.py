from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import doctors_collection
from bson import ObjectId
from bson.errors import InvalidId

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def is_doctor_available(doctor: dict) -> bool:
    if "is_available" in doctor and isinstance(doctor["is_available"], bool):
        return doctor["is_available"]
    if "status" in doctor and isinstance(doctor["status"], str):
        return doctor["status"].strip().lower() != "unavailable"
    days = str(doctor.get("available_days", "")).strip().lower()
    time = str(doctor.get("available_time", "")).strip().lower()
    if not days or not time or days in ("none", "unavailable", "off") or time in ("none", "unavailable", "off"):
        return False
    return True


def parse_object_id(doctor_id: str) -> ObjectId:
    try:
        return ObjectId(doctor_id)
    except InvalidId as exc:
        raise HTTPException(status_code=400, detail="Invalid doctor ID") from exc


@app.get("/")
def home():
    return {"message": "Doctor Availability API Running"}


@app.get("/dashboard/stats")
def get_dashboard_stats():
    doctors = list(
        doctors_collection.find(
            {},
            {
                "is_available": 1,
                "status": 1,
                "available_days": 1,
                "available_time": 1,
                "specialization": 1,
            },
        )
    )
    total_doctors = len(doctors)
    available_doctors = sum(1 for doctor in doctors if is_doctor_available(doctor))
    unavailable_doctors = total_doctors - available_doctors
    specializations = {
        str(doctor.get("specialization", "")).strip()
        for doctor in doctors
        if str(doctor.get("specialization", "")).strip()
    }

    return {
        "total_doctors": total_doctors,
        "available_doctors": available_doctors,
        "unavailable_doctors": unavailable_doctors,
        "specializations_count": len(specializations),
    }


@app.post("/doctors")
def add_doctor(data: dict):
    doctor_doc = {k: v for k, v in data.items() if k != "_id"}
    if "is_available" not in doctor_doc:
        doctor_doc["is_available"] = True
    result = doctors_collection.insert_one(doctor_doc)
    return {"message": "Doctor added", "id": str(result.inserted_id)}


@app.get("/doctors")
def get_doctors():
    doctors = list(doctors_collection.find())
    for doctor in doctors:
        doctor["_id"] = str(doctor["_id"])
        if "is_available" not in doctor:
            doctor["is_available"] = is_doctor_available(doctor)
    return doctors


@app.put("/doctors/{doctor_id}")
def update_doctor(doctor_id: str, data: dict):
    object_id = parse_object_id(doctor_id)
    update_fields = {k: v for k, v in data.items() if k != "_id"}
    result = doctors_collection.update_one(
        {"_id": object_id},
        {"$set": update_fields}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return {"message": "Doctor updated"}


@app.delete("/doctors/{doctor_id}")
def delete_doctor(doctor_id: str):
    object_id = parse_object_id(doctor_id)
    result = doctors_collection.delete_one({"_id": object_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return {"message": "Doctor deleted"}
