import shapefile
import json
import os

def convert():
    shp_path = "src/data/Parques_Nacionales_Shape"
    sf = shapefile.Reader(shp_path)
    fields = [f[0] for f in sf.fields[1:]]
    
    # Identify fields
    # ['objectid', 'st_area_sh', 'st_length_', 'Nombre', 'Tipo_Snasp', 'Region', 'Cod_Region']
    name_field = 'Nombre'
    type_field = 'Tipo_Snasp'
    
    features = []
    parks_list = []
    
    for i, shape_rec in enumerate(sf.shapeRecords()):
        record = dict(zip(fields, shape_rec.record))
        
        # FILTER: Only "Parque" (Parque Nacional)
        category = record.get(type_field, "")
        if category != 'Parque':
            continue
            
        name = record.get(name_field) or f"Parque {i}"
        
        # Clean properties
        clean_properties = {"name": name}
        
        # Round coordinates to 4 decimal places (~11m precision)
        geo = shape_rec.shape.__geo_interface__
        if geo['type'] == 'Polygon':
            geo['coordinates'] = [[[round(c, 4) for c in pt] for pt in ring] for ring in geo['coordinates']]
        elif geo['type'] == 'MultiPolygon':
            geo['coordinates'] = [[[[round(c, 4) for c in pt] for pt in ring] for ring in poly] for poly in geo['coordinates']]
            
        features.append({
            "type": "Feature",
            "geometry": geo,
            "properties": clean_properties
        })
        
        bbox = shape_rec.shape.bbox
        parks_list.append({
            "name": name,
            "bbox": [[bbox[0], bbox[1]], [bbox[2], bbox[3]]],
            "lat": (bbox[1] + bbox[3]) / 2,
            "lon": (bbox[0] + bbox[2]) / 2
        })
    
    geojson = {
        "type": "FeatureCollection",
        "features": features
    }
    
    # Save minified GeoJSON
    with open("src/data/parques.json", "w", encoding='utf-8') as f:
        json.dump(geojson, f, ensure_ascii=False, separators=(',', ':'))
        
    # Sort parks by name for better UI
    parks_list.sort(key=lambda x: x['name'])
    
    with open("src/data/parks_list.json", "w", encoding='utf-8') as f:
        json.dump(parks_list, f, ensure_ascii=False, indent=2)

    output_size = os.path.getsize("src/data/parques.json") / (1024 * 1024)
    print(f"Conversion complete. Filtered for 'Parque'. Saved {len(features)} parks. Output size: {output_size:.2f} MB.")

if __name__ == "__main__":
    convert()
