import json
import asyncio
import random
import subprocess
import sys
import os
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from aiokafka import AIOKafkaConsumer
from pydantic import BaseModel

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# --- MASTER SYSTEM CONFIGURATION ---
SYSTEM_CONFIG = {
    "lines": {
        "L1": "Standard Milling",
        "L2": "High Speed",
        "L3": "Heavy Press",
        "L4": "Precision",
        "L5": "Welding",
        "L6": "Packaging"
    },
    "metrics": [
        {"id": "temperature_celsius", "name": "Temperature", "unit": "°C", "icon": "🌡️", "theme": "temp"},
        {"id": "vibration_mms", "name": "Vibration", "unit": "mm/s", "icon": "📳", "theme": "vib"},
        {"id": "cycle_speed_rpm", "name": "Cycle Speed", "unit": "RPM", "icon": "⚙️", "theme": "rpm"}
    ],
    "statuses": ["Running", "Warning", "Critical"]
}

@app.get("/api/config")
def get_system_config():
    """Provides the UI with the entire factory layout and available sensors."""
    return SYSTEM_CONFIG

# --- DYNAMIC PROCESS & SCRIPT MANAGEMENT ---
# Automatically build the generator process tracker based on the config
generator_processes = {}
for line_id, line_name in SYSTEM_CONFIG["lines"].items():
    script_name = f"Generator_{line_id}_{line_name.replace(' ', '')}.py"
    generator_processes[line_id] = {"script": script_name, "name": line_name, "process": None}

DEFAULT_SCRIPT = """# Write your calculation logic here.
# You have access to the 'raw_data' dictionary.
# You MUST output a dictionary named 'result' with 'status' and 'oee_percentage'.

temp = raw_data["raw_metrics"]["temperature_celsius"]
vib = raw_data["raw_metrics"]["vibration_mms"]

status = "Running"
if temp > 85 or vib > 4.5:
    status = "Warning"
if temp > 95 and vib > 5.0:
    status = "Critical"

# Assign OEE based on calculated status
oee = 95.5 if status == "Running" else 65.0

result = {
    "status": status,
    "oee_percentage": oee
}
"""

# Dynamically set default scripts for all lines found in config
custom_scripts = {line: DEFAULT_SCRIPT for line in generator_processes.keys()}

class ScriptPayload(BaseModel):
    script_code: str

@app.get("/api/scripts/{line_id}")
def get_script(line_id: str):
    return {"line": line_id, "script_code": custom_scripts.get(line_id, DEFAULT_SCRIPT)}

@app.post("/api/scripts/{line_id}")
def save_script(line_id: str, payload: ScriptPayload):
    custom_scripts[line_id] = payload.script_code
    return {"message": "Script updated successfully", "line": line_id}

@app.get("/api/lines/status")
def get_line_status():
    status_report = {}
    for line, data in generator_processes.items():
        p = data["process"]
        is_running = p is not None and p.poll() is None
        status_report[line] = {"name": data["name"], "status": "Running" if is_running else "Stopped"}
    return status_report

@app.post("/api/lines/{line_id}/toggle")
def toggle_line(line_id: str):
    if line_id not in generator_processes: return {"error": "Invalid line ID"}
    data = generator_processes[line_id]
    p = data["process"]
    if p is not None and p.poll() is None:
        p.terminate()
        data["process"] = None
        return {"line": line_id, "status": "Stopped"}
    else:
        script_path = data["script"]
        if os.path.exists(script_path):
            creation_flag = subprocess.CREATE_NEW_CONSOLE if os.name == 'nt' else 0
            data["process"] = subprocess.Popen([sys.executable, script_path], creationflags=creation_flag)
            return {"line": line_id, "status": "Running"}
        return {"error": f"Script {script_path} not found"}

# --- KAFKA & RULE ENGINE LOGIC ---
active_websockets = set()
latest_machine_states = {}

def process_data(raw_data: dict) -> dict:
    line = raw_data["machine_id"].split("-")[0]
    script_to_run = custom_scripts.get(line, DEFAULT_SCRIPT)
    
    local_env = {
        "raw_data": raw_data,
        "result": {} 
    }
    
    try:
        exec(script_to_run, {}, local_env)
        raw_data["calculated_metrics"] = local_env.get("result", {
            "status": "No Result Output", 
            "oee_percentage": 0.0
        })
    except Exception as e:
        raw_data["calculated_metrics"] = {
            "status": "Script Error", 
            "oee_percentage": 0.0,
            "error_msg": str(e)
        }
        
    return raw_data

async def consume_kafka():
    consumer = AIOKafkaConsumer(
        'raw_telemetry',
        bootstrap_servers='localhost:9092',
        value_deserializer=lambda m: json.loads(m.decode('utf-8'))
    )
    await consumer.start()
    try:
        async for msg in consumer:
            enriched_data = process_data(msg.value)
            latest_machine_states[enriched_data["machine_id"]] = enriched_data
            if active_websockets:
                payload = json.dumps({"type": "update", "data": enriched_data})
                await asyncio.gather(*[ws.send_text(payload) for ws in active_websockets], return_exceptions=True)
    finally:
        await consumer.stop()

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(consume_kafka())

@app.on_event("shutdown")
def shutdown_event():
    for data in generator_processes.values():
        if data["process"] and data["process"].poll() is None:
            data["process"].terminate()

@app.websocket("/ws/machines")
async def machine_telemetry_stream(websocket: WebSocket):
    await websocket.accept()
    active_websockets.add(websocket)
    if latest_machine_states:
        await websocket.send_text(json.dumps({"type": "init", "data": list(latest_machine_states.values())}))
    try:
        while True:
            await websocket.receive_text()
    except:
        pass
    finally:
        active_websockets.remove(websocket)