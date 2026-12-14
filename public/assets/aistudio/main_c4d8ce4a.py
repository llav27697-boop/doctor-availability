
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import doctors_collection
from bson import ObjectId

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Doctor Availability API Running"}

@app.post("/doctors")
def add_doctor(data: dict):
    result = doctors_collection.insert_one(data)
    return {"message": "Doctor added", "id": str(result.inserted_id)}

@app.get("/doctors")
def get_doctors():
    doctors = list(doctors_collection.find())
    for doctor in doctors:
        doctor["_id"] = str(doctor["_id"])
    return doctors

@app.put("/doctors/{doctor_id}")
def update_doctor(doctor_id: str, data: dict):
    doctors_collection.update_one(
        {"_id": ObjectId(doctor_id)},
        {"$set": data}
    )
    return {"message": "Doctor updated"}

@app.delete("/doctors/{doctor_id}")
def delete_doctor(doctor_id: str):
    doctors_collection.delete_one({"_id": ObjectId(doctor_id)})
    return {"message": "Doctor deleted"}
