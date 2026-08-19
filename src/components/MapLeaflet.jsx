import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";

function MapLeaflet() {
  useEffect(() => {
    // Buat map
    const map = L.map("map").setView([-6.2, 106.816666], 7); // Jakarta sebagai center

    // Tambah tile layer OpenStreetMap
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Tambah route: Bandung → Jakarta
    L.Routing.control({
      waypoints: [
        L.latLng(-6.917464, 107.619123), // Bandung
        L.latLng(-6.2, 106.816666), // Jakarta
      ],
      routeWhileDragging: true,
    }).addTo(map);
  }, []);

  return <div id="map" style={{ height: "500px", width: "100%" }}></div>;
}

export default MapLeaflet;
