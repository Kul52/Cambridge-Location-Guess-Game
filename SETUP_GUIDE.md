# Quick Setup Guide

## Your Game is Ready!

All files have been created and configured with your existing images.

## Files Created

- **index.html** - Main game interface
- **styles.css** - Styling with purple-blue gradient theme
- **game.js** - Game logic with Leaflet.js map integration
- **locations.json** - Your 20 Cambridge locations (4 per day)
- **extract_gps.py** - Python script to extract GPS from image EXIF data
- **.gitignore** - Git ignore file for Windows/Python
- **README.md** - Complete documentation

## Quick Start

1. **Open the game:**
   ```bash
   # Just open index.html in your browser
   # On WSL, you can use:
   explorer.exe index.html

   # Or on Linux:
   xdg-open index.html
   ```

2. **Play the game:**
   - Click "Start Game"
   - Select a day (1-5)
   - View the photo and click on the map to guess the location
   - Submit your guess and see your score!

## Important: GPS Coordinates

The `locations.json` file currently uses **approximate coordinates** based on location names.

### To Get Exact Coordinates

If your images have GPS data in their EXIF metadata, you can extract it:

1. **Install Pillow (if not already installed):**
   ```bash
   sudo apt install python3-pip
   pip3 install Pillow
   ```

2. **Run the extraction script:**
   ```bash
   python3 extract_gps.py
   ```

3. **This will update locations.json with actual GPS coordinates from your images**

### Manual Coordinate Updates

If images don't have EXIF GPS data, you can:

1. Visit each location and note GPS coordinates using Google Maps
2. Right-click on Google Maps at the exact location
3. Click the coordinates to copy them
4. Update the `lat` and `lng` values in `locations.json`

**Example:**
```json
{
  "name": "Botanical Gardens",
  "lat": 52.1978,  ← Update this
  "lng": 0.1267,   ← Update this
  "image": "images/Day 1/Botanical Gardens.jpeg",
  "description": "Cambridge University Botanic Garden"
}
```

## Testing the Game

1. Open `index.html` in a web browser
2. Check that images load correctly
3. Test the map interaction
4. Try guessing a location and see if scoring works
5. Complete all 4 rounds and view final results

## Your Current Locations

**Day 1:**
- Botanical Gardens
- Espresso Lane Cafe
- Squire Law Library
- Trinity Bar

**Day 2:**
- Fitz Museum
- Institute for Manufacturing
- Selwyn College Hall
- University Sports Centre

**Day 3:**
- British Antarctic Survey
- Jesus Lane
- Pembroke (Dolby Court)
- Scudamore's

**Day 4:**
- Cambridge Fire Station
- Chemistry Department
- Kiki's
- Reiss

**Day 5:**
- Cavendish Laboratory
- Great St Mary's
- Queens College
- St John's

## Troubleshooting

### Images not loading?
- Check that image paths in `locations.json` match your actual files
- Ensure images are in `images/Day X/` folders

### Map not showing?
- Check browser console for errors (F12)
- Ensure you have internet connection (map tiles load from OpenStreetMap)

### Incorrect location markers?
- Update GPS coordinates in `locations.json`
- Use Google Maps to find exact coordinates

## Next Steps

1. Test the game in your browser
2. Update GPS coordinates for accuracy (use `extract_gps.py` or manually)
3. Play all 5 days to ensure everything works
4. Adjust styling in `styles.css` if desired
5. Share with friends!

## Need Help?

Check the main README.md file for detailed documentation on:
- How scoring works
- Customization options
- File structure
- Browser compatibility

Enjoy your Cambridge Location Guesser game!
