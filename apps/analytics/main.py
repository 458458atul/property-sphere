from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
import psycopg2.extras
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="PropertySphere Analytics Service")

# Frontend ko allow karein
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db_connection():
    try:
        # Directly use DATABASE_URL from environment
        conn = psycopg2.connect(os.getenv("DATABASE_URL"))
        return conn
    except Exception as e:
        print(f"Database connection error: {e}")
        raise HTTPException(status_code=500, detail="Database connection failed")

@app.get("/")
def read_root():
    return {"status": "ok", "service": "Analytics Service is running"}

@app.get("/analytics/occupancy")
def get_occupancy():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
    try:
        cur.execute("SELECT COUNT(*) as total FROM \"Unit\";")
        total_units = cur.fetchone()['total']

        cur.execute("SELECT COUNT(*) as occupied FROM \"Unit\" WHERE status = 'OCCUPIED';")
        occupied_units = cur.fetchone()['occupied']

        occupancy_rate = (occupied_units / total_units * 100) if total_units > 0 else 0

        return {
            "status": "success",
            "data": {
                "total_units": total_units,
                "occupied_units": occupied_units,
                "occupancy_rate_percentage": round(occupancy_rate, 2)
            }
        }
    finally:
        cur.close()
        conn.close()

@app.get("/analytics/rental-yield")
def get_rental_yield():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
    try:
        cur.execute("SELECT SUM(\"rentAmount\") as total_rent FROM \"Unit\" WHERE status = 'OCCUPIED';")
        result = cur.fetchone()
        total_monthly_rent = result['total_rent'] or 0

        cur.execute("SELECT COUNT(*) as count FROM \"Unit\" WHERE status = 'OCCUPIED';")
        occupied_count = cur.fetchone()['count']

        avg_rent = (total_monthly_rent / occupied_count) if occupied_count > 0 else 0

        return {
            "status": "success",
            "data": {
                "total_monthly_rent": float(total_monthly_rent),
                "average_rent_per_unit": round(float(avg_rent), 2),
                "occupied_units": occupied_count
            }
        }
    finally:
        cur.close()
        conn.close()

@app.get("/analytics/arrears")
def get_arrears():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
    try:
        cur.execute("""
            SELECT SUM(amount) as total_pending 
            FROM \"RentSchedule\" 
            WHERE status = 'PENDING';
        """)
        result = cur.fetchone()
        total_pending = result['total_pending'] or 0

        return {
            "status": "success",
            "data": {
                "total_arrears": float(total_pending)
            }
        }
    finally:
        cur.close()
        conn.close()