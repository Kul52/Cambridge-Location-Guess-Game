#!/usr/bin/env python3
"""
Extract GPS coordinates from image EXIF data
Usage: python extract_gps.py
"""

from PIL import Image
from PIL.ExifTags import TAGS, GPSTAGS
import os
import json

def get_gps_coordinates(image_path):
    """Extract GPS coordinates from image EXIF data"""
    try:
        image = Image.open(image_path)
        exif = image.getexif()

        if exif is None:
            return None

        gps_info = {}
        for tag, value in exif.items():
            decoded = TAGS.get(tag, tag)
            if decoded == "GPSInfo":
                for gps_tag in value:
                    sub_decoded = GPSTAGS.get(gps_tag, gps_tag)
                    gps_info[sub_decoded] = value[gps_tag]

        if gps_info and 'GPSLatitude' in gps_info and 'GPSLongitude' in gps_info:
            lat = gps_info['GPSLatitude']
            lon = gps_info['GPSLongitude']
            lat_ref = gps_info.get('GPSLatitudeRef', 'N')
            lon_ref = gps_info.get('GPSLongitudeRef', 'E')

            # Convert to decimal degrees
            lat_decimal = float(lat[0]) + float(lat[1])/60 + float(lat[2])/3600
            lon_decimal = float(lon[0]) + float(lon[1])/60 + float(lon[2])/3600

            if lat_ref == 'S':
                lat_decimal = -lat_decimal
            if lon_ref == 'W':
                lon_decimal = -lon_decimal

            return round(lat_decimal, 6), round(lon_decimal, 6)

    except Exception as e:
        print(f"Error processing {image_path}: {e}")
        return None

def extract_all_coordinates():
    """Extract GPS coordinates from all images in the images folder"""
    results = {"days": {}}

    for day_num in range(1, 6):
        day_folder = f"images/Day {day_num}"
        if not os.path.exists(day_folder):
            continue

        day_locations = []
        print(f"\n=== Day {day_num} ===")

        # Get all image files
        image_files = [f for f in os.listdir(day_folder)
                      if f.lower().endswith(('.jpg', '.jpeg', '.png'))
                      and 'Zone.Identifier' not in f]

        for image_file in sorted(image_files):
            image_path = os.path.join(day_folder, image_file)
            coords = get_gps_coordinates(image_path)

            location_name = os.path.splitext(image_file)[0]

            if coords:
                lat, lng = coords
                print(f"✓ {location_name}: ({lat}, {lng})")
            else:
                # Use Cambridge center as default if no GPS data
                lat, lng = 52.2053, 0.1218
                print(f"✗ {location_name}: No GPS data (using Cambridge center)")

            day_locations.append({
                "name": location_name,
                "lat": lat,
                "lng": lng,
                "image": f"images/Day {day_num}/{image_file}",
                "description": f"Cambridge location: {location_name}"
            })

        results["days"][str(day_num)] = day_locations

    return results

def main():
    print("Extracting GPS coordinates from images...")
    print("=" * 50)

    results = extract_all_coordinates()

    # Save to locations.json
    output_file = "locations.json"
    with open(output_file, 'w') as f:
        json.dump(results, f, indent=2)

    print("\n" + "=" * 50)
    print(f"Results saved to {output_file}")
    print("\nNote: If images don't have GPS data, Cambridge city center")
    print("coordinates (52.2053, 0.1218) are used as defaults.")
    print("You may need to manually update these in locations.json")

if __name__ == "__main__":
    main()
