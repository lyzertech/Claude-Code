#!/usr/bin/env python3
import json
from datetime import datetime, timedelta
import random

columns = [
    "id", "gateway_name", "gateway_model", "gateway_serial", "device_name",
    "device_model", "device_serial", "device_online", "Timestamp",
    "Freq_Hz", "V1", "V2", "V3", "Vnavg_V", "V12", "V23", "V31", "Vlavg_V",
    "I1", "I2", "I3", "Iavg_A", "In",
    "P1", "P2", "P3", "Psum_kW",
    "Q1", "Q2", "Q3", "Qsum_kvar",
    "S1", "S2", "S3", "Ssum_kVA",
    "PF1", "PF2", "PF3", "PF"
]

# Reactive Power and Apparent Power are already included in columns

gateways = ["GW-001", "GW-002", "GW-003"]
devices = ["DEV-A", "DEV-B", "DEV-C", "DEV-D"]

records = []
base_time = datetime(2026, 11, 27, 0, 0, 0)

for i in range(288):
    ts = base_time + timedelta(minutes=5 * i)
    v1 = round(random.uniform(220, 230), 2)
    v2 = round(v1 + random.uniform(-2, 2), 2)
    v3 = round(v1 + random.uniform(-3, 3), 2)
    vnavg = round((v1 + v2 + v3) / 3, 2)
    i1 = round(random.uniform(10, 20), 3)
    i2 = round(i1 + random.uniform(-0.5, 0.5), 3)
    i3 = round(i1 + random.uniform(-0.5, 0.5), 3)
    iavg = round((i1 + i2 + i3) / 3, 3)
    in_val = round(iavg * 1.1, 3)
    p1 = round(v1 * i1 * 0.95, 1)
    p2 = round(v2 * i2 * 0.95, 1)
    p3 = round(v3 * i3 * 0.95, 1)
    psum = round(p1 + p2 + p3, 1)
    q1 = round(p1 * 0.1, 1)
    q2 = round(p2 * 0.1, 1)
    q3 = round(p3 * 0.1, 1)
    qsum = round(q1 + q2 + q3, 1)
    s1 = round((p1**2 + q1**2)**0.5, 1)
    s2 = round((p2**2 + q2**2)**0.5, 1)
    s3 = round((p3**2 + q3**2)**0.5, 1)
    ssum = round(s1 + s2 + s3, 1)
    pf1 = round(p1 / s1, 3) if s1 else 0.95
    pf2 = round(p2 / s2, 3) if s2 else 0.95
    pf3 = round(p3 / s3, 3) if s3 else 0.95
    pf = round((pf1 + pf2 + pf3) / 3, 3)

    freq = round(random.uniform(49.8, 50.2), 2)

    record = {
        "id": i + 1,
        "gateway_name": random.choice(gateways),
        "gateway_model": random.choice(["Model-X", "Model-Y", "Model-Z"]),
        "gateway_serial": f"SERIAL-{random.randint(10000, 99999)}",
        "device_name": random.choice(devices),
        "device_model": "SmartMeter-V2",
        "device_serial": f"DEV-SERIAL-{random.randint(1000, 9999)}",
        "device_online": 1,
        "Timestamp": ts.strftime("%Y-%m-%d %H:%M:%S"),
        "Freq_Hz": freq,
        "V1": v1, "V2": v2, "V3": v3, "Vnavg_V": vnavg,
        "V12": round(v2 - v1, 2), "V23": round(v3 - v2, 2), "V31": round(v1 - v3, 2), "Vlavg_V": round((v2-v1 + v3-v2 + v1-v3) / 3, 2),
        "I1": i1, "I2": i2, "I3": i3, "Iavg_A": iavg, "In": in_val,
        "P1": p1, "P2": p2, "P3": p3, "Psum_kW": psum,
        "Q1": q1, "Q2": q2, "Q3": q3, "Qsum_kvar": qsum,
        "S1": s1, "S2": s2, "S3": s3, "Ssum_kVA": ssum,
        "PF1": pf1, "PF2": pf2, "PF3": pf3, "PF": pf
    }
    records.append(record)

with open("F:/+ Maman/Claude-Code/frontend/app/monitoring/analysis/monitoring_data.json", "w") as f:
    json.dump(records, f, indent=2)

print(f"Generated {len(records)} records")