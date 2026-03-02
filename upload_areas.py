import shapefile
import urllib.request
import urllib.error
import json
import os

# configuration
SHP_PATH = "src/data/Areas_protegidas.shp"

def load_env_manual():
    env = {}
    if os.path.exists(".env"):
        with open(".env", "r") as f:
            for line in f:
                if "=" in line:
                    k, v = line.strip().split("=", 1)
                    env[k] = v
    return env

env = load_env_manual()
URL = env.get("VITE_SUPABASE_URL")
KEY = env.get("VITE_SUPABASE_ANON_KEY")

def shape_to_wkt(shape):
    """Simple converter for Polygon/MultiPolygon to WKT"""
    if shape.shapeType in [5, 15]: # Polygon or PolygonZ
        parts = list(shape.parts) + [len(shape.points)]
        rings = []
        for i in range(len(parts)-1):
            pts = shape.points[parts[i]:parts[i+1]]
            # WKT requires the first and last point to be the same
            if pts[0] != pts[-1]:
                pts.append(pts[0])
            ring = "((" + ", ".join([f"{p[0]} {p[1]}" for p in pts]) + "))"
            rings.append(ring)
        return "MULTIPOLYGON(" + ",".join(rings) + ")"
    return None

def upload():
    if not URL or not KEY:
        print("Error: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY not found in .env")
        return

    print(f"Reading {SHP_PATH}...")
    sf = shapefile.Reader(SHP_PATH)
    records = sf.shapeRecords()
    
    endpoint = f"{URL}/rest/v1/protected_areas"
    
    print(f"Preparing to upload {len(records)} records...")
    
    for i, sr in enumerate(records):
        rec = sr.record
        shape = sr.shape
        wkt = shape_to_wkt(shape)
        
        if not wkt:
            continue
            
        # Handle encoding for name and region
        nombre = rec[3]
        if isinstance(nombre, bytes):
            nombre = nombre.decode('latin-1', 'ignore')
        
        region = rec[5]
        if isinstance(region, bytes):
            region = region.decode('latin-1', 'ignore')

        data = {
            "objectid": int(rec[0]),
            "st_area_sh": float(rec[1]),
            "st_length_": float(rec[2]),
            "nombre": nombre,
            "tipo_snasp": str(rec[4]),
            "region": region,
            "cod_region": int(rec[6]),
            "geom": f"SRID=4326;{wkt}"
        }
        
        print(f"[{i+1}/{len(records)}] Uploading: {nombre}...")
        
        req = urllib.request.Request(
            endpoint,
            data=json.dumps(data).encode("utf-8"),
            headers={
                "apikey": KEY,
                "Authorization": f"Bearer {KEY}",
                "Content-Type": "application/json",
                "Prefer": "return=minimal"
            },
            method="POST"
        )
        
        try:
            with urllib.request.urlopen(req) as f:
                pass
        except urllib.error.HTTPError as e:
            error_body = e.read().decode("utf-8")
            print(f"Error uploading {nombre}: {e.code} - {error_body}")
        except Exception as e:
            print(f"General error uploading {nombre}: {e}")

    print("Done!")

if __name__ == "__main__":
    upload()
