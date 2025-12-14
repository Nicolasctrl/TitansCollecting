document.addEventListener('DOMContentLoaded', () => {
    
    const mapElement = document.getElementById('leaflet-map');
    if (!mapElement) return;

    // 1. Initialiseer de kaart
    const map = L.map('leaflet-map').setView([50.85, 4.35], 9); 

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // 2. Definieer de Custom Icon (Het logo)
    const ShopIcon = L.Icon.extend({
        options: {
            iconUrl: 'assets/logo.png', 
            iconSize: [50, 50],     
            iconAnchor: [25, 50],   
            popupAnchor: [0, -50],  
            className: 'shop-marker' 
        }
    });

    const shopIcon = new ShopIcon();

    // 3. Definieer de Locaties
    const locations = [
        {
            coords: [51.22, 4.40], 
            name: "TitansCollecting (Hoofdkantoor Antwerpen)",
            message: "Hoofdkantoor - Afhaal Service beschikbaar."
        },
        {
            coords: [50.84, 3.25], 
            name: "TitansCollecting (Filiaal Kortrijk)",
            message: "Filiaal - Zichtbare collectie en events."
        }
    ];

    // 4. Plaats de Markers
    locations.forEach(loc => {
        L.marker(loc.coords, { icon: shopIcon })
            .addTo(map)
            .bindPopup(`
                <b>${loc.name}</b><br>
                ${loc.message}
            `);
    });
    
    // Centreer de kaart automatisch op basis van de markers
    if (locations.length > 0) {
        const group = new L.featureGroup(locations.map(loc => L.marker(loc.coords)));
        map.fitBounds(group.getBounds().pad(0.1));
    }
});