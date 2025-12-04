// Game State
let gameState = {
    currentDay: null,
    currentRound: 0,
    locations: [],
    totalScore: 0,
    roundScores: [],
    guessMarker: null,
    actualMarker: null,
    guessLine: null,
    map: null
};

// Cambridge coordinates for map center
const CAMBRIDGE_CENTER = [52.2053, 0.1218];
const CAMBRIDGE_ZOOM = 13;

// Load locations data
async function loadLocations() {
    try {
        const response = await fetch('locations.json');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error loading locations:', error);
        alert('Error loading game data. Please check if locations.json exists.');
        return null;
    }
}

// Screen Navigation
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
}

// Calculate score based on distance
function calculateScore(distance) {
    // Score formula: 1000 * e^(-0.001 * distance)
    const score = Math.round(1000 * Math.exp(-0.001 * distance));
    return Math.max(0, score); // Ensure non-negative score
}

// Format distance for display
function formatDistance(distance) {
    if (distance < 1000) {
        return `${Math.round(distance)}m`;
    } else {
        return `${(distance / 1000).toFixed(2)}km`;
    }
}

// Initialize Leaflet map
function initializeMap() {
    if (gameState.map) {
        gameState.map.remove();
    }

    gameState.map = L.map('map').setView(CAMBRIDGE_CENTER, CAMBRIDGE_ZOOM);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
    }).addTo(gameState.map);

    // Add click event to place guess marker
    gameState.map.on('click', function(e) {
        placeGuessMarker(e.latlng);
    });
}

// Place guess marker on map
function placeGuessMarker(latlng) {
    // Remove existing guess marker if any
    if (gameState.guessMarker) {
        gameState.map.removeLayer(gameState.guessMarker);
    }

    // Create red marker for guess
    gameState.guessMarker = L.marker(latlng, {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        })
    }).addTo(gameState.map);

    // Enable submit button
    document.getElementById('submit-guess-btn').disabled = false;
}

// Submit guess and show results
function submitGuess() {
    if (!gameState.guessMarker) return;

    const currentLocation = gameState.locations[gameState.currentRound];
    const guessLatlng = gameState.guessMarker.getLatLng();
    const actualLatlng = [currentLocation.lat, currentLocation.lng];

    // Calculate distance and score
    const distance = calculateDistance(
        guessLatlng.lat,
        guessLatlng.lng,
        actualLatlng[0],
        actualLatlng[1]
    );
    const score = calculateScore(distance);

    // Add actual location marker (green)
    gameState.actualMarker = L.marker(actualLatlng, {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        })
    }).addTo(gameState.map);

    // Draw line between markers
    gameState.guessLine = L.polyline([guessLatlng, actualLatlng], {
        color: '#667eea',
        weight: 3,
        opacity: 0.7,
        dashArray: '10, 10'
    }).addTo(gameState.map);

    // Fit map to show both markers
    const bounds = L.latLngBounds([guessLatlng, actualLatlng]);
    gameState.map.fitBounds(bounds, { padding: [50, 50] });

    // Update scores
    gameState.totalScore += score;
    gameState.roundScores.push({
        location: currentLocation.name,
        distance: distance,
        score: score
    });

    // Update UI
    document.getElementById('total-score').textContent = `Score: ${gameState.totalScore}`;
    document.getElementById('location-name').textContent = currentLocation.name;
    document.getElementById('distance-text').textContent = `Distance: ${formatDistance(distance)}`;
    document.getElementById('round-score').textContent = `Score: ${score}`;

    // Update next button text
    const nextBtn = document.getElementById('next-round-btn');
    if (gameState.currentRound === gameState.locations.length - 1) {
        nextBtn.textContent = 'View Final Results';
    } else {
        nextBtn.textContent = 'Next Round';
    }

    // Show results overlay
    document.getElementById('results-overlay').classList.remove('hidden');

    // Disable submit button and map clicking
    document.getElementById('submit-guess-btn').disabled = true;
    gameState.map.off('click');
}

// Load next round or show final results
function nextRound() {
    // Hide results overlay
    document.getElementById('results-overlay').classList.add('hidden');

    // Check if game is complete
    if (gameState.currentRound === gameState.locations.length - 1) {
        showFinalResults();
        return;
    }

    // Move to next round
    gameState.currentRound++;
    loadRound();
}

// Load current round
function loadRound() {
    const currentLocation = gameState.locations[gameState.currentRound];

    // Update round counter
    document.getElementById('round-counter').textContent =
        `Round ${gameState.currentRound + 1} of ${gameState.locations.length}`;

    // Load image
    document.getElementById('location-image').src = currentLocation.image;

    // Reset map
    if (gameState.guessMarker) {
        gameState.map.removeLayer(gameState.guessMarker);
        gameState.guessMarker = null;
    }
    if (gameState.actualMarker) {
        gameState.map.removeLayer(gameState.actualMarker);
        gameState.actualMarker = null;
    }
    if (gameState.guessLine) {
        gameState.map.removeLayer(gameState.guessLine);
        gameState.guessLine = null;
    }

    // Reset map view
    gameState.map.setView(CAMBRIDGE_CENTER, CAMBRIDGE_ZOOM);

    // Re-enable map clicking
    gameState.map.on('click', function(e) {
        placeGuessMarker(e.latlng);
    });

    // Disable submit button
    document.getElementById('submit-guess-btn').disabled = true;
}

// Start game for selected day
async function startDay(dayNumber) {
    const allLocations = await loadLocations();
    if (!allLocations || !allLocations.days[dayNumber]) {
        alert(`Day ${dayNumber} data not found.`);
        return;
    }

    // Reset game state
    gameState.currentDay = dayNumber;
    gameState.currentRound = 0;
    gameState.locations = allLocations.days[dayNumber];
    gameState.totalScore = 0;
    gameState.roundScores = [];

    // Show game screen
    showScreen('game-screen');

    // Initialize map
    initializeMap();

    // Load first round
    loadRound();

    // Update score display
    document.getElementById('total-score').textContent = 'Score: 0';
}

// Show final results
function showFinalResults() {
    // Update total score
    document.getElementById('final-total-score').textContent = gameState.totalScore;

    // Build round breakdown
    const breakdownList = document.getElementById('round-breakdown-list');
    breakdownList.innerHTML = '';

    gameState.roundScores.forEach((round, index) => {
        const roundItem = document.createElement('div');
        roundItem.className = 'round-item';
        roundItem.innerHTML = `
            <div>
                <div class="round-item-location">Round ${index + 1}: ${round.location}</div>
                <div class="round-item-details">${formatDistance(round.distance)}</div>
            </div>
            <div class="round-item-score">${round.score} pts</div>
        `;
        breakdownList.appendChild(roundItem);
    });

    showScreen('final-results-screen');
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Start button
    document.getElementById('start-btn').addEventListener('click', function() {
        showScreen('day-selection-screen');
    });

    // Day selection
    document.querySelectorAll('.day-card').forEach(card => {
        card.addEventListener('click', function() {
            const dayNumber = this.dataset.day;
            startDay(dayNumber);
        });
    });

    // Back to home
    document.getElementById('back-to-home-btn').addEventListener('click', function() {
        showScreen('home-screen');
    });

    // Submit guess
    document.getElementById('submit-guess-btn').addEventListener('click', submitGuess);

    // Next round
    document.getElementById('next-round-btn').addEventListener('click', nextRound);

    // Select another day
    document.getElementById('select-another-day-btn').addEventListener('click', function() {
        showScreen('day-selection-screen');
    });
});
