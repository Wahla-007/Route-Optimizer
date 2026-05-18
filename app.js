// =============================================
// LAHORE RESTAURANT & BUSINESS ROUTE OPTIMIZER
// Core JavaScript Logic
// =============================================

// Initial set of restaurants
const INITIAL_RESTAURANTS = [
  { id: 1, name: "Monal Restaurant", area: "Peco Road, Jail Road", lat: 31.5220, lng: 74.3587, cuisine: "Pakistani / Mughal", price: "PKR 2000–4000", phone: "+92 42 3570 0090", hours: "12 PM – 12 AM", emoji: "🍽️" },
  { id: 2, name: "Spice Bazaar", area: "MM Alam Road, Gulberg", lat: 31.5100, lng: 74.3420, cuisine: "Pakistani / BBQ", price: "PKR 1500–3000", phone: "+92 42 3571 1234", hours: "1 PM – 11 PM", emoji: "🌶️" },
  { id: 3, name: "Andaaz Restaurant", area: "MM Alam Road, Gulberg", lat: 31.5095, lng: 74.3408, cuisine: "Pakistani / Continental", price: "PKR 2000–4000", phone: "+92 42 3578 9900", hours: "12 PM – 1 AM", emoji: "🪔" },
  { id: 4, name: "Haveli Restaurant", area: "Food Street, Gawalmandi", lat: 31.5680, lng: 74.3210, cuisine: "Pakistani / Traditional", price: "PKR 1500–3000", phone: "+92 42 3724 0890", hours: "12 PM – 1 AM", emoji: "🏯" },
  { id: 5, name: "Cafe Aylanto", area: "MM Alam Road, Gulberg III", lat: 31.5112, lng: 74.3397, cuisine: "Mediterranean / Continental", price: "PKR 3000–6000", phone: "+92 42 3578 2020", hours: "12 PM – 12 AM", emoji: "☕" },
  { id: 6, name: "Arcadian Cafe", area: "Gulberg II", lat: 31.5155, lng: 74.3361, cuisine: "Continental / Fusion", price: "PKR 2500–5000", phone: "+92 300 8424 800", hours: "11 AM – 12 AM", emoji: "🌿" },
  { id: 7, name: "Tuscany Courtyard", area: "Y-Block, DHA Phase 3", lat: 31.4815, lng: 74.3906, cuisine: "Italian / Continental", price: "PKR 3000–6000", phone: "+92 42 3589 4455", hours: "12 PM – 12 AM", emoji: "🇮🇹" },
  { id: 8, name: "Fuchsia Kitchen", area: "MM Alam Road, Gulberg", lat: 31.5088, lng: 74.3415, cuisine: "Asian Fusion", price: "PKR 2000–4000", phone: "+92 42 3578 4433", hours: "1 PM – 12 AM", emoji: "🌸" },
  { id: 9, name: "Bamboo Union", area: "Gulberg Galleria", lat: 31.5130, lng: 74.3370, cuisine: "Asian / Sushi", price: "PKR 3500–7000", phone: "+92 42 3571 5566", hours: "12 PM – 12 AM", emoji: "🎋" },
  { id: 10, name: "The Brasserie", area: "Hotel One, Gulberg", lat: 31.5142, lng: 74.3340, cuisine: "Continental / Breakfast", price: "PKR 2000–4500", phone: "+92 42 3579 0000", hours: "7 AM – 11 PM", emoji: "🍳" },
  { id: 11, name: "Meat The Cheese", area: "Packages Mall, Walton Road", lat: 31.5285, lng: 74.3740, cuisine: "Steakhouse / Grill", price: "PKR 3000–6000", phone: "+92 311 1282 328", hours: "12 PM – 12 AM", emoji: "🥩" },
  { id: 12, name: "Asian Wok", area: "Packages Mall / DHA", lat: 31.5270, lng: 74.3720, cuisine: "Chinese / Pan-Asian", price: "PKR 2000–4000", phone: "+92 42 3589 0011", hours: "12 PM – 11 PM", emoji: "🥢" },
  { id: 13, name: "Yum Cheese & Thai", area: "DHA Phase 6", lat: 31.4770, lng: 74.4020, cuisine: "Thai / Cheese Platters", price: "PKR 2500–5000", phone: "+92 300 0012 348", hours: "1 PM – 11 PM", emoji: "🧀" },
  { id: 14, name: "Cafe Zouk", area: "MM Alam Road, Gulberg", lat: 31.5106, lng: 74.3401, cuisine: "Continental / Desserts", price: "PKR 1500–3500", phone: "+92 42 3578 2211", hours: "11 AM – 1 AM", emoji: "🎵" },
  { id: 15, name: "Mouthfull Lahore", area: "Gulberg / Model Town", lat: 31.4990, lng: 74.3291, cuisine: "Pakistani / Desi", price: "PKR 1000–2500", phone: "+92 300 1234 567", hours: "12 PM – 12 AM", emoji: "🍲" },
  { id: 16, name: "Cooco's Den", area: "Food Street, Fort Road", lat: 31.5660, lng: 74.3195, cuisine: "Pakistani / Rooftop", price: "PKR 2000–4000", phone: "+92 42 3711 3555", hours: "6 PM – 1 AM", emoji: "🦜" }
];

// App State
let locations = JSON.parse(localStorage.getItem('outreach_locations')) || [...INITIAL_RESTAURANTS];
let nextId = Math.max(...locations.map(l => l.id), 0) + 1;

let startLocation = {
  name: "Your Location (Default)",
  area: "Shahdara, Lahore",
  lat: 31.701076,
  lng: 74.272889,
  emoji: "📍"
};
let endLocation = null; // null means route ends at the final stop

let currentRoute = null; // Holds indices of ALL_NODES in order
let map, markersLayer, routeLayer;
let changingType = 'start'; // 'start' or 'end'

const FUEL_COST_PER_KM = 31; // PKR (average fuel consumption vs current fuel price)
const AVG_SPEED_KMH = 25;    // traffic average in Lahore

// =============================================
// GEOLOCATION DETECTION
// =============================================
function detectGPS(callback) {
  const gpsIcon = document.getElementById('gps-icon');
  const gpsLabel = document.getElementById('gps-label');
  const gpsBtn = document.getElementById('btn-gps');
  
  if (!navigator.geolocation) {
    showToast("⚠️ Geolocation is not supported by your browser");
    if (callback) callback(null);
    return;
  }

  gpsIcon.textContent = "⏳";
  gpsIcon.classList.add("spinning");
  gpsLabel.textContent = "Accessing GPS...";
  gpsBtn.classList.add("active");

  navigator.geolocation.getCurrentPosition(
    (position) => {
      gpsIcon.textContent = "◎";
      gpsIcon.classList.remove("spinning");
      gpsLabel.textContent = "Use My GPS Location";
      gpsBtn.classList.remove("active");

      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      // Reverse geocode via free Nominatim API to get human-friendly name
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16`)
        .then(res => res.json())
        .then(data => {
          const name = "Current Location";
          const area = data.display_name ? data.display_name.split(',').slice(0, 3).join(',').trim() : "Detected Coordinates";
          callback({ name, area, lat, lng, emoji: "📍" });
        })
        .catch(() => {
          callback({ name: "GPS Location", area: `${lat.toFixed(4)}, ${lng.toFixed(4)}`, lat, lng, emoji: "📍" });
        });
    },
    (error) => {
      gpsIcon.textContent = "◎";
      gpsIcon.classList.remove("spinning");
      gpsLabel.textContent = "Use My GPS Location";
      gpsBtn.classList.remove("active");

      let msg = "GPS Access Denied";
      if (error.code === error.POSITION_UNAVAILABLE) msg = "GPS Location Unavailable";
      if (error.code === error.TIMEOUT) msg = "GPS Request Timeout";
      
      showToast(`⚠️ ${msg}. Using default location.`);
      if (callback) callback(null);
    },
    { enableHighAccuracy: true, timeout: 8000 }
  );
}

// =============================================
// HAVERSINE FORMULA (Distance in km)
// =============================================
function haversine(n1, n2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(n2.lat - n1.lat);
  const dLng = toRad(n2.lng - n1.lng);
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(n1.lat)) * Math.cos(toRad(n2.lat)) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
function toRad(deg) { return deg * Math.PI / 180; }

// =============================================
// TSP SOLVER ALGORITHMS
// =============================================
function buildDistanceMatrix(nodes) {
  const n = nodes.length;
  const matrix = Array.from({length: n}, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j) matrix[i][j] = haversine(nodes[i], nodes[j]);
    }
  }
  return matrix;
}

// Nearest Neighbor TSP with fixed Start and optional fixed End
function solveNearestNeighbor(matrix, hasEnd) {
  const n = matrix.length;
  const visited = new Array(n).fill(false);
  const route = [0]; // always start at index 0 (Start Location)
  visited[0] = true;

  const targetCount = hasEnd ? n - 1 : n;

  for (let step = 1; step < targetCount; step++) {
    const last = route[route.length - 1];
    let bestDist = Infinity;
    let bestIdx = -1;

    for (let j = 0; j < n; j++) {
      // If we have a fixed End (index n-1), skip visiting it early
      if (hasEnd && j === n - 1) continue;

      if (!visited[j] && matrix[last][j] < bestDist) {
        bestDist = matrix[last][j];
        bestIdx = j;
      }
    }

    if (bestIdx !== -1) {
      visited[bestIdx] = true;
      route.push(bestIdx);
    }
  }

  // Append fixed end location if present
  if (hasEnd) {
    route.push(n - 1);
  }

  return route;
}

// 2-Opt Optimization for Route (preserves fixed Start at index 0 and fixed End at last index if present)
function optimize2Opt(route, matrix, hasEnd) {
  let improved = true;
  let best = [...route];
  const n = best.length;

  while (improved) {
    improved = false;
    // We cannot swap the first element (index 0, Start Location)
    // We cannot swap the last element if we have a fixed End location
    const upperLimit = hasEnd ? n - 2 : n - 1;

    for (let i = 1; i < upperLimit; i++) {
      for (let j = i + 1; j <= upperLimit; j++) {
        // Calculate costs of current connections vs swapped connections
        const currCost = matrix[best[i-1]][best[i]] + matrix[best[j]][best[(j+1)%n]];
        const newCost = matrix[best[i-1]][best[j]] + matrix[best[i]][best[(j+1)%n]];

        if (newCost < currCost - 0.001) {
          // Reverse segment from index i to j
          best = [
            ...best.slice(0, i),
            ...best.slice(i, j + 1).reverse(),
            ...best.slice(j + 1)
          ];
          improved = true;
        }
      }
    }
  }
  return best;
}

// =============================================
// APP LOGIC & RENDERING
// =============================================
function initApp() {
  initMap();
  renderStartEndUI();
  renderLocationList();
  
  // Attempt to auto-detect GPS for starting point
  detectGPS((pos) => {
    if (pos) {
      startLocation = pos;
      renderStartEndUI();
      showToast("📍 Real-time GPS location detected successfully!");
    } else {
      showToast("📍 Using default starting coordinates (Shahdara)");
    }
    // Auto-optimize initial route on load
    optimizeRoute();
  });
}

function initMap() {
  map = L.map('map', {
    center: [31.5200, 74.3500],
    zoom: 12,
    zoomControl: false
  });

  L.control.zoom({ position: 'topright' }).addTo(map);

  // High quality dark mode map tiles
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap © CARTO',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);
  routeLayer = L.layerGroup().addTo(map);
}

function renderStartEndUI() {
  // Start location display
  document.getElementById('start-name').textContent = startLocation.name;
  document.getElementById('start-addr').textContent = startLocation.area;

  // End location display
  if (endLocation) {
    document.getElementById('end-name').textContent = endLocation.name;
    document.getElementById('end-addr').textContent = endLocation.area;
    document.getElementById('btn-clear-end').style.display = 'block';
  } else {
    document.getElementById('end-name').textContent = "End Point (Not Set)";
    document.getElementById('end-addr').textContent = "Route ends at last optimized stop";
    document.getElementById('btn-clear-end').style.display = 'none';
  }
}

// Draw route on leaflet map
// Draw route on leaflet map
function drawRouteOnMap(routeNodes, routeOrder, roadCoordinates) {
  routeLayer.clearLayers();
  
  // Use actual roadCoordinates if available, otherwise fallback to straight lines
  const coords = roadCoordinates || routeOrder.map(idx => [routeNodes[idx].lat, routeNodes[idx].lng]);

  // Glow line
  const glow = L.polyline(coords, {
    color: '#8b5cf6',
    weight: 7,
    opacity: 0.25,
    lineJoin: 'round'
  });
  routeLayer.addLayer(glow);

  // Animated dashed route line
  const routeLine = L.polyline(coords, {
    color: '#4f7bff',
    weight: 3,
    opacity: 0.9,
    dashArray: '10 7',
    lineJoin: 'round',
    lineCap: 'round'
  });
  routeLayer.addLayer(routeLine);

  // Fit bounds to fit the whole route
  map.fitBounds(routeLine.getBounds(), { padding: [40, 40] });
}

// Render dynamic marker pins
function renderMarkers(routeNodes, routeOrder) {
  markersLayer.clearLayers();

  routeNodes.forEach((node, idx) => {
    let orderNum = '';
    let color = '#4f7bff';
    let size = [30, 30];
    let anchor = [15, 30];

    const routeIndex = routeOrder ? routeOrder.indexOf(idx) : -1;

    if (idx === 0) {
      // Start node
      orderNum = 'S';
      color = '#f59e0b';
      size = [36, 36];
      anchor = [18, 18];
    } else if (endLocation && idx === routeNodes.length - 1) {
      // End node
      orderNum = 'E';
      color = '#f43f5e';
      size = [36, 36];
      anchor = [18, 18];
    } else if (routeIndex !== -1) {
      orderNum = routeIndex;
    }

    const iconHtml = idx === 0 || (endLocation && idx === routeNodes.length - 1)
      ? `<div style="
          width:${size[0]}px;height:${size[1]}px;
          background:radial-gradient(circle, ${color}, #00000088);
          border:3px solid #fff;
          border-radius:50%;
          box-shadow:0 0 10px ${color}, 0 4px 10px rgba(0,0,0,0.5);
          display:flex;align-items:center;justify-content:center;
          font-weight:800;color:#fff;font-size:12px;font-family:'Outfit';
        ">${orderNum}</div>`
      : `<div style="
          width:30px;height:30px;
          background:${color};
          border:2px solid #fff;
          border-radius:50% 50% 50% 0;
          transform:rotate(-45deg);
          box-shadow:0 4px 8px rgba(0,0,0,0.4);
          display:flex;align-items:center;justify-content:center;
        ">
          <span style="
            transform:rotate(45deg);
            font-size:11px;font-weight:700;color:#fff;
            font-family:'Inter';
          ">${orderNum}</span>
        </div>`;

    const customIcon = L.divIcon({
      className: '',
      html: iconHtml,
      iconSize: size,
      iconAnchor: anchor,
      popupAnchor: [0, -size[1]/2]
    });

    const m = L.marker([node.lat, node.lng], { icon: customIcon });
    
    // Popup info
    let popupContent = `
      <div class="popup-title">${node.emoji || '📌'} ${node.name}</div>
      <div class="popup-address">📍 ${node.area}</div>
      <div class="popup-meta">
        <span class="popup-tag area">${routeIndex === 0 ? 'Origin' : routeIndex === routeOrder.length - 1 ? 'Destination' : 'Stop ' + routeIndex}</span>
        ${node.cuisine ? `<span class="popup-tag cuisine">${node.cuisine}</span>` : ''}
      </div>
      <a href="https://maps.google.com/?q=${node.lat},${node.lng}" target="_blank" class="popup-btn">🗺️ Open in Google Maps</a>
    `;
    m.bindPopup(popupContent, { maxWidth: 260 });
    markersLayer.addLayer(m);
  });
}

// =============================================
// ROUTE OPTIMIZATION TRIGGER
// =============================================
async function optimizeRoute() {
  if (locations.length === 0) {
    showToast("⚠️ Add some locations first");
    return;
  }

  const optBtn = document.getElementById('btn-optimize');
  const optIcon = document.getElementById('opt-icon');
  optBtn.disabled = true;
  optIcon.classList.add('spinning');
  optIcon.textContent = '⏳';

  // Build combined ordered list of nodes
  // [Start Location, ...Outreach Locations, End Location]
  const routeNodes = [startLocation, ...locations];
  if (endLocation) {
    routeNodes.push(endLocation);
  }

  let matrix;
  let useRoadRouting = false;

  try {
    // Attempt OSRM Table API to calculate driving distance matrix in a single request
    const coordsString = routeNodes.map(node => `${node.lng},${node.lat}`).join(';');
    const url = `https://router.project-osrm.org/table/v1/driving/${coordsString}?annotations=distance`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("OSRM Table API error");
    const data = await response.json();
    if (data.code === 'Ok' && data.distances) {
      // OSRM returns distances in meters, convert to km
      matrix = data.distances.map(row => row.map(d => d / 1000));
      useRoadRouting = true;
    } else {
      throw new Error("Invalid OSRM response");
    }
  } catch (err) {
    console.warn("OSRM Table API failed, falling back to Haversine displacement:", err);
    matrix = buildDistanceMatrix(routeNodes);
  }

  const algoVal = document.querySelector('input[name="algo"]:checked').value;

  let routeOrder = solveNearestNeighbor(matrix, !!endLocation);
  if (algoVal === '2opt') {
    routeOrder = optimize2Opt(routeOrder, matrix, !!endLocation);
  }

  currentRoute = routeOrder;

  // Let's get the detailed route polyline and stats
  let totalDistKm = 0;
  let driveTimeMin = 0;
  let roadCoordinates = null;

  if (useRoadRouting) {
    try {
      const optimizedCoordsString = routeOrder.map(idx => `${routeNodes[idx].lng},${routeNodes[idx].lat}`).join(';');
      const routeUrl = `https://router.project-osrm.org/route/v1/driving/${optimizedCoordsString}?overview=full&geometries=geojson`;
      const routeResponse = await fetch(routeUrl);
      if (!routeResponse.ok) throw new Error("OSRM Route API error");
      const routeData = await routeResponse.json();
      if (routeData.code === 'Ok' && routeData.routes && routeData.routes[0]) {
        const routeObj = routeData.routes[0];
        totalDistKm = routeObj.distance / 1000;
        driveTimeMin = Math.round(routeObj.duration / 60);
        // OSRM GeoJSON coords are [lng, lat]
        roadCoordinates = routeObj.geometry.coordinates.map(coord => [coord[1], coord[0]]);
      } else {
        throw new Error("Invalid OSRM Route response");
      }
    } catch (err) {
      console.warn("OSRM Route API failed, falling back to straight lines:", err);
    }
  }

  // Fallback if OSRM Route failed or we are in straight-line displacement fallback mode
  if (!roadCoordinates) {
    totalDistKm = 0;
    for (let i = 0; i < routeOrder.length - 1; i++) {
      totalDistKm += matrix[routeOrder[i]][routeOrder[i+1]];
    }
    driveTimeMin = Math.round((totalDistKm / AVG_SPEED_KMH) * 60);
  }

  const fuelCostPkr = Math.round(totalDistKm * FUEL_COST_PER_KM);

  // Update Dashboard UI Stats
  document.getElementById('stat-distance').textContent = totalDistKm.toFixed(1) + ' km';
  document.getElementById('stat-stops').textContent = locations.length;
  document.getElementById('stat-time').textContent = driveTimeMin > 60 
    ? `${Math.floor(driveTimeMin/60)}h ${driveTimeMin%60}m` 
    : `${driveTimeMin} m`;
  document.getElementById('stat-fuel').textContent = `Rs. ${fuelCostPkr.toLocaleString()}`;

  // Render components
  drawRouteOnMap(routeNodes, routeOrder, roadCoordinates);
  renderMarkers(routeNodes, routeOrder);
  renderRouteListUI(routeNodes, routeOrder, matrix);

  optBtn.disabled = false;
  optIcon.classList.remove('spinning');
  optIcon.textContent = '🚀';

  if (useRoadRouting && roadCoordinates) {
    showToast("🚀 Route optimized using real street driving paths!");
  } else {
    showToast("🚀 Route optimized using straight-line displacement (offline fallback)");
  }
}

// Render outreach itinerary stop sequence
function renderRouteListUI(routeNodes, routeOrder, matrix) {
  const listContainer = document.getElementById('route-list');
  listContainer.innerHTML = '';

  routeOrder.forEach((nodeIdx, step) => {
    const node = routeNodes[nodeIdx];
    const isStart = nodeIdx === 0;
    const isEnd = endLocation && nodeIdx === routeNodes.length - 1;
    
    let distNext = '';
    if (step < routeOrder.length - 1) {
      const d = matrix[nodeIdx][routeOrder[step+1]];
      distNext = ` → ${d.toFixed(1)} km to next`;
    }

    const routeStopEl = document.createElement('div');
    routeStopEl.className = `route-stop ${isStart ? 'is-start' : isEnd ? 'is-end' : ''}`;
    routeStopEl.onclick = () => map.setView([node.lat, node.lng], 15);

    const stepLabel = isStart ? 'S' : isEnd ? 'E' : step;

    routeStopEl.innerHTML = `
      <div class="stop-num" style="${isStart ? 'background:#f59e0b' : isEnd ? 'background:#f43f5e' : ''}">${stepLabel}</div>
      <div class="stop-info">
        <div class="stop-name">${node.emoji || '📌'} ${node.name}</div>
        <div class="stop-dist">${node.area}${distNext}</div>
      </div>
      ${isStart ? '<span class="stop-badge start">Origin</span>' : isEnd ? '<span class="stop-badge end">Destination</span>' : ''}
    `;

    listContainer.appendChild(routeStopEl);

    // Connector line
    if (step < routeOrder.length - 1) {
      const line = document.createElement('div');
      line.className = 'route-connector-line';
      listContainer.appendChild(line);
    }
  });
}

// Render simple sidebar collection lists
function renderLocationList() {
  const container = document.getElementById('location-list');
  container.innerHTML = '';

  if (locations.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No custom targets added yet.</p></div>';
    return;
  }

  locations.forEach((loc, idx) => {
    const item = document.createElement('div');
    item.className = 'loc-item';
    item.onclick = (e) => {
      if (e.target.tagName !== 'BUTTON') {
        map.setView([loc.lat, loc.lng], 15);
      }
    };

    item.innerHTML = `
      <div class="loc-num">${idx + 1}</div>
      <div class="loc-item-info">
        <div class="loc-item-name">${loc.name}</div>
        <div class="loc-item-area">${loc.area}</div>
      </div>
      <div class="loc-emoji">${loc.emoji || '📌'}</div>
      <button class="loc-delete-btn" onclick="deleteLocation(${loc.id}); event.stopPropagation();" title="Remove stop">✕</button>
    `;

    container.appendChild(item);
  });
}

// Add Location Management
function addLocation(name, category, lat, lng, area, phone, hours) {
  const emojis = { restaurant: "🍽️", cafe: "☕", office: "🏢", hotel: "🏨", home: "🏠", other: "📌" };
  const newLoc = {
    id: nextId++,
    name,
    area: area || "Custom Address, Lahore",
    lat: parseFloat(lat),
    lng: parseFloat(lng),
    cuisine: category.charAt(0).toUpperCase() + category.slice(1),
    price: "—",
    phone: phone || "—",
    hours: hours || "—",
    emoji: emojis[category] || "📌"
  };

  locations.push(newLoc);
  localStorage.setItem('outreach_locations', JSON.stringify(locations));
  renderLocationList();
  optimizeRoute();
  showToast(`✅ Added ${name}!`);
}

function deleteLocation(id) {
  locations = locations.filter(l => l.id !== id);
  localStorage.setItem('outreach_locations', JSON.stringify(locations));
  renderLocationList();
  optimizeRoute();
  showToast("🗑️ Stop removed");
}

// =============================================
// PUBLIC EXPORTS & NAVIGATION
// =============================================
// Helper to generate Google Maps URL for a specific leg range (max 10 stops: 1 origin, 8 waypoints, 1 destination)
function generateLegUrl(stops, startIdx, endIdx) {
  const legStops = stops.slice(startIdx, endIdx + 1);
  const coords = legStops.map(s => `${s.lat},${s.lng}`);
  
  const origin = coords[0];
  const destination = coords[coords.length - 1];
  const waypoints = coords.slice(1, coords.length - 1).join('|');

  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
}

// Open Google Maps navigation modal with dynamically split sequential parts
function openGoogleMapsNavigationModal() {
  if (!currentRoute) {
    showToast("⚠️ Optimize route first");
    return;
  }

  const routeNodes = [startLocation, ...locations];
  if (endLocation) routeNodes.push(endLocation);

  const stops = currentRoute.map(idx => routeNodes[idx]);
  const totalStops = stops.length;

  const container = document.getElementById('gmaps-links-container');
  container.innerHTML = '';

  const MAX_WAYPOINTS = 8; // 1 origin + 8 intermediate waypoints + 1 destination = 10 total stops

  if (totalStops <= 10) {
    // Single Leg Route
    const url = generateLegUrl(stops, 0, totalStops - 1);
    
    const btn = document.createElement('button');
    btn.className = 'se-option-btn';
    btn.onclick = () => window.open(url, '_blank');
    btn.innerHTML = `
      <span class="se-icon">🗺️</span>
      <div style="flex:1;">
        <strong>Open Entire Route</strong>
        <small style="color:var(--text-secondary);display:block;font-size:11px;margin-top:1px;">Start → ${stops[totalStops - 1].name} (${totalStops} stops)</small>
      </div>
    `;
    container.appendChild(btn);
  } else {
    // Multi-Leg Route (automatically split to adhere to Google Maps 10-stop limit)
    let legNum = 1;
    for (let startIdx = 0; startIdx < totalStops - 1; startIdx += MAX_WAYPOINTS) {
      const endIdx = Math.min(startIdx + MAX_WAYPOINTS, totalStops - 1);
      const legStops = stops.slice(startIdx, endIdx + 1);
      const url = generateLegUrl(stops, startIdx, endIdx);
      
      const btn = document.createElement('button');
      btn.className = 'se-option-btn';
      btn.onclick = () => window.open(url, '_blank');
      btn.innerHTML = `
        <span class="se-icon">🗺️</span>
        <div style="flex:1;">
          <strong>Part ${legNum}: ${stops[startIdx].name} → ${stops[endIdx].name}</strong>
          <small style="color:var(--text-secondary);display:block;font-size:11px;margin-top:1px;">Stops ${startIdx} to ${endIdx} (${legStops.length} stops)</small>
        </div>
      `;
      container.appendChild(btn);
      legNum++;
    }
  }

  // Display the modal
  document.getElementById('modal-gmaps').classList.add('open');
}

function exportItinerary() {
  if (!currentRoute) { showToast("⚠️ Optimize route first"); return; }
  
  const routeNodes = [startLocation, ...locations];
  if (endLocation) routeNodes.push(endLocation);

  let text = `=========================================\n`;
  text += `   LAHORE BUSINESS OUTREACH ITINERARY   \n`;
  text += `=========================================\n\n`;

  currentRoute.forEach((nodeIdx, step) => {
    const node = routeNodes[nodeIdx];
    const role = step === 0 ? 'START POINT' : step === currentRoute.length - 1 ? 'FINAL POINT' : `STOP ${step}`;
    text += `${role}: ${node.name}\n`;
    text += `Address   : ${node.area}\n`;
    if (node.phone && node.phone !== '—') text += `Phone     : ${node.phone}\n`;
    if (node.hours && node.hours !== '—') text += `Hours     : ${node.hours}\n`;
    text += `Coordinates: ${node.lat}, ${node.lng}\n`;
    text += `-----------------------------------------\n`;
  });

  const blob = new Blob([text], {type: "text/plain;charset=utf-8"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "lahore-outreach-route.txt";
  link.click();
}

// =============================================
// MODAL CONTROLS & EVENT BINDINGS
// =============================================
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'toast show';
  setTimeout(() => { toast.className = 'toast'; }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  initApp();

  // Navigation panel toggle (Sidebar responsive layout)
  document.getElementById('menu-btn').onclick = () => {
    const lp = document.getElementById('left-panel');
    const rp = document.getElementById('right-panel');
    const backdrop = document.getElementById('overlay-backdrop');

    if (window.innerWidth <= 900) {
      if (lp.classList.contains('open')) {
        lp.classList.remove('open');
        backdrop.classList.remove('show');
      } else {
        lp.classList.add('open');
        rp.classList.remove('open');
        backdrop.classList.add('show');
      }
    } else {
      // Toggle right sidebar desktop layout
      rp.classList.toggle('open');
    }
  };

  // Add Custom Location Modal
  const modalAdd = document.getElementById('modal-add');
  document.getElementById('btn-add-loc').onclick = () => modalAdd.classList.add('open');
  document.getElementById('btn-add-loc-header').onclick = () => modalAdd.classList.add('open');
  document.getElementById('modal-add-close').onclick = () => modalAdd.classList.remove('open');

  // Nominatim Address Search / Geocoder
  document.getElementById('btn-geocode').onclick = () => {
    const q = document.getElementById('inp-search').value;
    const status = document.getElementById('geocode-status');
    const resultsDiv = document.getElementById('search-results');
    
    if (!q) { status.textContent = "Please enter an address"; return; }
    
    status.textContent = "Searching coordinates...";
    resultsDiv.innerHTML = '';

    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q + ', Lahore Pakistan')}&limit=3`)
      .then(res => res.json())
      .then(data => {
        if (data.length === 0) {
          status.textContent = "No matches found in Lahore.";
          return;
        }

        status.textContent = `Found ${data.length} match(es)`;
        data.forEach(item => {
          const div = document.createElement('div');
          div.className = 'search-result-item';
          div.textContent = item.display_name.split(',').slice(0, 4).join(', ');
          div.onclick = () => {
            document.getElementById('inp-lat').value = parseFloat(item.lat).toFixed(6);
            document.getElementById('inp-lng').value = parseFloat(item.lon).toFixed(6);
            document.getElementById('inp-name').value = item.display_name.split(',')[0];
            resultsDiv.innerHTML = '';
            status.textContent = "Location selected!";
          };
          resultsDiv.appendChild(div);
        });
      })
      .catch(() => {
        status.textContent = "Network error during search.";
      });
  };

  // Save new location form submission
  document.getElementById('btn-save-loc').onclick = () => {
    const name = document.getElementById('inp-name').value;
    const cat = document.getElementById('inp-category').value;
    const lat = document.getElementById('inp-lat').value;
    const lng = document.getElementById('inp-lng').value;
    const phone = document.getElementById('inp-phone').value;
    const hours = document.getElementById('inp-hours').value;

    if (!name || !lat || !lng) {
      showToast("⚠️ Missing required fields (Name, Lat, Lng)");
      return;
    }

    addLocation(name, cat, lat, lng, "Custom Target Area", phone, hours);
    modalAdd.classList.remove('open');
    
    // Clear fields
    document.getElementById('inp-name').value = '';
    document.getElementById('inp-lat').value = '';
    document.getElementById('inp-lng').value = '';
    document.getElementById('inp-phone').value = '';
    document.getElementById('inp-hours').value = '';
  };

  // Start / End Location Change Modals
  const modalSE = document.getElementById('modal-startend');
  const seTitle = document.getElementById('modal-se-title');

  document.getElementById('btn-change-start').onclick = () => {
    changingType = 'start';
    seTitle.textContent = "Set Start Location";
    modalSE.classList.add('open');
  };

  document.getElementById('btn-change-end').onclick = () => {
    changingType = 'end';
    seTitle.textContent = "Set End Location (Optional)";
    modalSE.classList.add('open');
  };

  document.getElementById('modal-se-close').onclick = () => modalSE.classList.remove('open');
  document.getElementById('modal-gmaps-close').onclick = () => {
    document.getElementById('modal-gmaps').classList.remove('open');
  };

  // Change Start/End: GPS Options
  document.getElementById('se-gps').onclick = () => {
    const status = document.getElementById('se-status');
    status.textContent = "Determining GPS coordinates...";
    detectGPS((pos) => {
      if (pos) {
        if (changingType === 'start') startLocation = pos;
        else endLocation = pos;
        renderStartEndUI();
        optimizeRoute();
        modalSE.classList.remove('open');
        status.textContent = '';
      } else {
        status.textContent = "GPS Access failed.";
      }
    });
  };

  // Change Start/End: Search custom address option toggles
  document.getElementById('se-search-btn').onclick = () => {
    document.getElementById('se-search-area').classList.toggle('hidden');
    document.getElementById('se-list-area').classList.add('hidden');
  };

  document.getElementById('se-geocode-btn').onclick = () => {
    const q = document.getElementById('se-search-input').value;
    const status = document.getElementById('se-status');
    const results = document.getElementById('se-search-results');

    if (!q) return;
    status.textContent = "Searching...";
    results.innerHTML = '';

    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q + ', Lahore Pakistan')}&limit=3`)
      .then(res => res.json())
      .then(data => {
        if (data.length === 0) { status.textContent = "No matches found."; return; }
        status.textContent = '';
        data.forEach(item => {
          const div = document.createElement('div');
          div.className = 'search-result-item';
          div.textContent = item.display_name.split(',').slice(0, 3).join(', ');
          div.onclick = () => {
            const loc = {
              name: item.display_name.split(',')[0],
              area: item.display_name.split(',').slice(1, 3).join(', '),
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon),
              emoji: "📍"
            };
            if (changingType === 'start') startLocation = loc;
            else endLocation = loc;

            renderStartEndUI();
            optimizeRoute();
            modalSE.classList.remove('open');
          };
          results.appendChild(div);
        });
      });
  };

  // Change Start/End: Pick from existing outreach target locations
  document.getElementById('se-from-list').onclick = () => {
    const listArea = document.getElementById('se-list-area');
    const container = document.getElementById('se-location-list');
    listArea.classList.toggle('hidden');
    document.getElementById('se-search-area').classList.add('hidden');

    container.innerHTML = '';
    locations.forEach(loc => {
      const div = document.createElement('div');
      div.className = 'se-loc-item';
      div.innerHTML = `<span>${loc.emoji}</span><div><strong>${loc.name}</strong><small>${loc.area}</small></div>`;
      div.onclick = () => {
        const copy = { ...loc };
        if (changingType === 'start') startLocation = copy;
        else endLocation = copy;

        renderStartEndUI();
        optimizeRoute();
        modalSE.classList.remove('open');
      };
      container.appendChild(div);
    });
  };

  // Reset/Clear Options
  document.getElementById('btn-clear-end').onclick = () => {
    endLocation = null;
    renderStartEndUI();
    optimizeRoute();
    showToast("🏁 End location cleared.");
  };

  // Event bindings
  document.getElementById('btn-gps').onclick = () => {
    detectGPS((pos) => {
      if (pos) {
        startLocation = pos;
        renderStartEndUI();
        optimizeRoute();
        showToast("📍 Starting point updated to your current location");
      }
    });
  };

  document.getElementById('btn-optimize').onclick = optimizeRoute;
  document.getElementById('fab-optimize').onclick = optimizeRoute;
  document.getElementById('btn-gmaps').onclick = openGoogleMapsNavigationModal;
  document.getElementById('btn-gmaps-header').onclick = openGoogleMapsNavigationModal;
  document.getElementById('btn-export').onclick = exportItinerary;
  document.getElementById('btn-reset').onclick = () => {
    if (confirm("Reset all target locations to default list?")) {
      localStorage.removeItem('outreach_locations');
      locations = [...INITIAL_RESTAURANTS];
      endLocation = null;
      renderLocationList();
      renderStartEndUI();
      optimizeRoute();
      showToast("↺ Reset complete.");
    }
  };

  // Backdrop click closes responsive drawer menu
  document.getElementById('overlay-backdrop').onclick = () => {
    document.getElementById('left-panel').classList.remove('open');
    document.getElementById('right-panel').classList.remove('open');
    document.getElementById('overlay-backdrop').classList.remove('show');
  };
});
