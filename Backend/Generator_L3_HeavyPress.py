import json
import time
import random
from datetime import datetime
from kafka import KafkaProducer

producer = KafkaProducer(bootstrap_servers=['localhost:9092'], value_serializer=lambda v: json.dumps(v).encode('utf-8'))
MACHINES = ["L3-M1", "L3-M2", "L3=M3"]

print("Starting Line 3 (Heavy Press) Generator...")
while True:
    for m in MACHINES:
        data = {
            "machine_id": m,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "raw_metrics": {
                "temperature_celsius": round(random.uniform(50.0, 85.0), 1),
                "vibration_mms": round(random.uniform(5.0, 12.0), 2),
                "cycle_speed_rpm": random.randint(100, 300)
            }
        }
        producer.send('raw_telemetry', value=data)
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {m} -> Temp: {data['raw_metrics']['temperature_celsius']}°C | Vib: {data['raw_metrics']['vibration_mms']}")
    producer.flush()
    time.sleep(2)