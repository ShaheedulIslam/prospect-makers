"""Adds latitude and longitude (the centre of each postcode district) to district.csv.
Run from backend/data/:   python3 ../scripts/add_coordinates.py
Writes district_with_coords.csv and lists any district it could not find.
"""
import csv, json, time, urllib.request, urllib.error

rows = list(csv.DictReader(open("district.csv", newline="")))
missing = []
for r in rows:
    try:
        with urllib.request.urlopen(f"https://api.postcodes.io/outcodes/{r['code']}", timeout=20) as resp:
            res = json.load(resp)["result"]
        r["latitude"], r["longitude"] = res["latitude"], res["longitude"]
    except (urllib.error.HTTPError, KeyError, TypeError):
        missing.append(r["code"])
    time.sleep(0.1)

with open("district_with_coords.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader()
    w.writerows(rows)
print(f"Wrote {len(rows) - len(missing)} of {len(rows)} districts.")
if missing:
    print("No coordinates for:", ", ".join(missing))
