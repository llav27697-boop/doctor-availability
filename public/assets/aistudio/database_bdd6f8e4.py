from pymongo import MongoClient
from dotenv import load_dotenv
import os

# Load .env from backend folder
env_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path=env_path)

MONGO_URL = os.getenv("MONGO_URL")

if not MONGO_URL or not MONGO_URL.startswith("mongodb+srv://"):
    raise ValueError("MongoDB Atlas URL not loaded. Check your .env file!")

import certifi

client = MongoClient(
    MONGO_URL,
    tlsCAFile=certifi.where(),
    serverSelectionTimeoutMS=10000
)

db = client["doctor_availability"]

doctors_collection = db["doctors"]
availability_collection = db["availabilities"]