# Cambridge Location Guesser

A browser-based location guessing game focused on Cambridge, UK. Test your knowledge of Cambridge landmarks by guessing where photos were taken on an interactive map.

## Features

- **5 Days of Challenges**: Each day contains 4 unique location challenges
- **Interactive Gameplay**: View photos and place markers on an OpenStreetMap
- **Smart Scoring**: Closer guesses earn higher scores using the formula `1000 * e^(-0.001 * distance)`
- **Visual Feedback**: See the actual location, distance, and connecting line after each guess
- **Responsive Design**: Works on desktop (side-by-side) and mobile (stacked layout)
- **Beautiful UI**: Purple-blue gradient theme with modern, clean design

## How to Play

1. Click "Start Game" on the home screen
2. Select one of 5 available days
3. For each of 4 rounds:
   - View the location photo on the left
   - Click on the map (right side) to place your guess marker (red)
   - Click "Submit Guess" to see results
   - View the actual location (green marker), distance, and score
   - Click "Next Round" to continue
4. After completing all 4 rounds, view your final score and breakdown

## Setup Instructions

### Quick Start
Simply open `index.html` in a web browser. The game uses CDN-hosted libraries (Leaflet.js) so no installation is required.

### Adding Your Own Images

1. Create an `images` folder in the project root
2. Create subfolders for each day: `day1`, `day2`, `day3`, `day4`, `day5`
3. Add your location photos to the appropriate day folder
4. Update `locations.json` with the correct image paths and coordinates

**Example folder structure:**
```
To_do_list/
├── images/
│   ├── day1/
│   │   ├── kings-college.jpg
│   │   ├── mathematical-bridge.jpg
│   │   └── ...
│   ├── day2/
│   │   └── ...
│   └── ...
├── index.html
├── styles.css
├── game.js
└── locations.json
```

### Customizing Locations

Edit `locations.json` to add your own locations. Each location requires:
- `name`: Display name of the location
- `lat`: Latitude coordinate (decimal degrees)
- `lng`: Longitude coordinate (decimal degrees)
- `image`: Path to the image file
- `description`: Optional description

**Example:**
```json
{
  "name": "King's College Chapel",
  "lat": 52.2047,
  "lng": 0.1163,
  "image": "images/day1/kings-college.jpg",
  "description": "Iconic Gothic chapel"
}
```

### Getting GPS Coordinates from Images

If your images have EXIF data with GPS coordinates, you can extract them using:

**Python:**
```python
from PIL import Image
from PIL.ExifTags import TAGS, GPSTAGS

def get_gps_coordinates(image_path):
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

    if gps_info:
        lat = gps_info.get('GPSLatitude')
        lon = gps_info.get('GPSLongitude')
        lat_ref = gps_info.get('GPSLatitudeRef')
        lon_ref = gps_info.get('GPSLongitudeRef')

        # Convert to decimal degrees
        lat_decimal = lat[0] + lat[1]/60 + lat[2]/3600
        lon_decimal = lon[0] + lon[1]/60 + lon[2]/3600

        if lat_ref == 'S':
            lat_decimal = -lat_decimal
        if lon_ref == 'W':
            lon_decimal = -lon_decimal

        return lat_decimal, lon_decimal

    return None

# Usage
coords = get_gps_coordinates('images/day1/location.jpg')
print(coords)  # (52.2047, 0.1163)
```

**JavaScript (browser):**
You can use the EXIF.js library to extract GPS data from images in the browser.

## Scoring System

The scoring formula rewards accuracy:
- **Score = 1000 × e^(-0.001 × distance)**
- Maximum score: 1000 points (exact match)
- Score decreases exponentially with distance
- Distance calculated using the Haversine formula

**Example scores:**
- 0m distance: 1000 points
- 100m distance: 905 points
- 500m distance: 607 points
- 1km distance: 368 points
- 2km distance: 135 points

## Technologies Used

- **Vanilla JavaScript**: No frameworks required
- **Leaflet.js**: Interactive map library
- **OpenStreetMap**: Free map tiles
- **CSS3**: Modern gradient styling and responsive design

## Browser Compatibility

Works on all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers

## File Structure

```
To_do_list/
├── index.html          # Main HTML structure
├── styles.css          # Styling and responsive design
├── game.js             # Game logic and map integration
├── locations.json      # Location data for all days
├── .gitignore          # Git ignore file
└── README.md           # This file
```

## Customization

### Changing the City
To adapt this game for a different city:
1. Update `CAMBRIDGE_CENTER` coordinates in `game.js`
2. Adjust `CAMBRIDGE_ZOOM` level as needed
3. Replace locations in `locations.json` with your city's landmarks
4. Update the title in `index.html`

### Modifying Colors
The gradient theme can be changed in `styles.css`:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Adjusting Scoring
Modify the scoring formula in `game.js`:
```javascript
function calculateScore(distance) {
    return Math.round(1000 * Math.exp(-0.001 * distance));
}
```

## License

Free to use and modify for personal and educational purposes.

## Credits

- Map data: OpenStreetMap contributors
- Map library: Leaflet.js
- Marker icons: Leaflet Color Markers by pointhi
