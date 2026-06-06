// HR Compensation Analytics Platform — Interactive SVG Map
// Viewport projection mapping geographical coords to SVG space

function renderUSMap() {
  const mapContainer = document.getElementById("mapContainer");
  if (!mapContainer) return;
  
  mapContainer.innerHTML = "";
  
  // Create SVG element
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", MAP_CONFIG.viewBox);
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  svg.style.overflow = "visible";
  
  // Render States Group
  const statesGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
  statesGroup.setAttribute("class", "map-states");
  
  US_STATES.forEach(state => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    
    // Extract coordinate sequence from path definition
    const dAttr = state.path.replace('d="', '').replace('"', '');
    path.setAttribute("d", dAttr);
    path.setAttribute("id", `state-${state.id}`);
    path.setAttribute("class", "state-path");
    path.setAttribute("fill", "#fafafc");
    path.setAttribute("stroke", "#e0e0e0");
    path.setAttribute("stroke-width", "1");
    
    // Add a hover title for accessibility
    const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
    title.textContent = state.name;
    path.appendChild(title);
    
    statesGroup.appendChild(path);
  });
  
  svg.appendChild(statesGroup);
  
  // Render Cities Group
  const citiesGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
  citiesGroup.setAttribute("class", "map-cities");
  
  // Map coordinates projection
  function project(lat, lng, state) {
    if (state === "AK") {
      // Reposition Alaska to bottom-left area of Wikimedia map projection
      const x = 110 + ((lng - (-170)) / 40) * 110;
      const y = 520 + ((65 - lat) / 20) * 70;
      return { x, y };
    }
    if (state === "HI") {
      // Reposition Hawaii to bottom-left area
      const x = 280 + ((lng - (-160)) / 6) * 50;
      const y = 540 + ((23 - lat) / 4) * 35;
      return { x, y };
    }
    
    // Contiguous US linear bounding Box
    const minLat = 24.5, maxLat = 49.0;
    const minLng = -125.0, maxLng = -66.9;
    
    // Map to 960x600 viewBox
    const x = (((lng - minLng) / (maxLng - minLng)) * 880 + 60) * 0.96;
    const y = (1.0 - (lat - minLat) / (maxLat - minLat)) * 480 + 60;
    
    return { x, y };
  }
  
  const tooltip = document.getElementById("mapTooltip");
  const tooltipCity = document.getElementById("mapTooltipCity");
  const tooltipData = document.getElementById("mapTooltipData");
  
  // Renders a representative sample of locations to keep DOM clean (e.g., top 100 cities by population or just a subset of 300)
  // We can filter to select cities that are diverse
  const renderedCities = LOCATIONS.slice(0, 150); // Show 150 cities to keep it clean but dense
  
  renderedCities.forEach(city => {
    const pos = project(city.lat, city.lng, city.state);
    
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", pos.x);
    circle.setAttribute("cy", pos.y);
    circle.setAttribute("r", "5.5");
    circle.setAttribute("class", "city-node");
    
    // Color Scale based on geoMultiplier: low pay (light blue) -> high pay (dark blue)
    let fill = "#c8d3ff";
    if (city.geoMultiplier >= 1.20) fill = "#0066cc";
    else if (city.geoMultiplier >= 1.08) fill = "#2997ff";
    else if (city.geoMultiplier >= 0.98) fill = "#5ac8fa";
    
    circle.setAttribute("fill", fill);
    circle.setAttribute("stroke", "#ffffff");
    circle.setAttribute("stroke-width", "1.5");
    circle.style.cursor = "pointer";
    circle.style.transition = "transform var(--transition-fast)";
    
    // Hover interactions
    circle.onmouseover = (e) => {
      circle.setAttribute("r", "8");
      circle.setAttribute("stroke-width", "2");
      circle.setAttribute("stroke", "#000000");
      
      tooltipCity.textContent = `${city.city}, ${city.state}`;
      tooltipData.innerHTML = `
        <div>Geo Multiplier: <strong>${Math.round(city.geoMultiplier * 100)}%</strong></div>
        <div>Avg Base Salary: <strong>$${city.avgBase.toLocaleString()}</strong></div>
        <div>Cost of Living Index: <strong>${city.colIndex}</strong></div>
      `;
      
      tooltip.style.opacity = "1";
      
      const containerRect = mapContainer.getBoundingClientRect();
      const left = e.clientX - containerRect.left + 15;
      const top = e.clientY - containerRect.top + 15;
      
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    };
    
    circle.onmousemove = (e) => {
      const containerRect = mapContainer.getBoundingClientRect();
      tooltip.style.left = `${e.clientX - containerRect.left + 15}px`;
      tooltip.style.top = `${e.clientY - containerRect.top + 15}px`;
    };
    
    circle.onmouseout = () => {
      circle.setAttribute("r", "5.5");
      circle.setAttribute("stroke-width", "1.5");
      circle.setAttribute("stroke", "#ffffff");
      tooltip.style.opacity = "0";
    };
    
    circle.onclick = () => {
      // Load city in relocation wizard inputs if on home page
      const relocNewLoc = document.getElementById("relocNewLoc");
      if (relocNewLoc) {
        relocNewLoc.value = city.city;
        const event = new Event('change');
        relocNewLoc.dispatchEvent(event);
      }
    };
    
    citiesGroup.appendChild(circle);
  });
  
  svg.appendChild(citiesGroup);
  mapContainer.appendChild(svg);
}
