import json
import time
import random
from datetime import datetime
from kafka import KafkaProducer

producer = KafkaProducer(bootstrap_servers=['localhost:9092'], value_serializer=lambda v: json.dumps(v).encode('utf-8'))
MACHINES = ["L4-M1", "L4-M2", "L4-M3"]

print("Starting Line 4 (Precision) Generator...")
while True:
    for m in MACHINES:
        data = {
            "machine_id": m,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "raw_metrics": {
                "temperature_celsius": round(random.uniform(20.0, 45.0), 1),
                "vibration_mms": round(random.uniform(0.1, 1.5), 2),
                "cycle_speed_rpm": random.randint(500, 600)
            }
        }
        producer.send('raw_telemetry', value=data)
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {m} -> Temp: {data['raw_metrics']['temperature_celsius']}°C | Vib: {data['raw_metrics']['vibration_mms']}")
    producer.flush()
    time.sleep(2)