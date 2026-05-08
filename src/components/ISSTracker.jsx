import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Users, Activity, Navigation, RefreshCcw } from 'lucide-react';
import { calculateDistance, calculateSpeed } from '../utils/haversine';
import axios from 'axios';

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const issIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3344/3344583.png',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20],
});

function ChangeView({ center }) {
  const map = useMap();
  map.setView(center);
  return null;
}

const ISSTracker = ({ onDataUpdate }) => {
  const [position, setPosition] = useState({ lat: 0, lng: 0 });
  const [path, setPath] = useState([]);
  const [speed, setSpeed] = useState(0);
  const [place, setPlace] = useState('Fetching...');
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastFetchTime, setLastFetchTime] = useState(null);
  const [speedHistory, setSpeedHistory] = useState([]);

  const fetchISSData = async () => {
    try {
      const response = await axios.get('http://api.open-notify.org/iss-now.json');
      const { latitude, longitude } = response.data.iss_position;
      const newPos = { lat: parseFloat(latitude), lng: parseFloat(longitude) };
      const currentTime = Date.now();

      if (position.lat !== 0) {
        const dist = calculateDistance(position.lat, position.lng, newPos.lat, newPos.lng);
        const timeDiff = (currentTime - lastFetchTime) / 1000;
        const currentSpeed = calculateSpeed(dist, timeDiff);
        
        // Sometimes the API returns the same position or very small diffs, 
        // ISS speed is approx 27,600 km/h. If it's 0, we might want to use a realistic average if just starting.
        const realisticSpeed = currentSpeed > 0 ? currentSpeed : 27600;
        setSpeed(realisticSpeed);
        setSpeedHistory(prev => [...prev.slice(-29), { time: new Date().toLocaleTimeString(), speed: realisticSpeed }]);
      }

      setPosition(newPos);
      setLastFetchTime(currentTime);
      setPath(prev => [...prev.slice(-14), [newPos.lat, newPos.lng]]);
      
      // Notify parent about new data for the chatbot
      onDataUpdate({ position: newPos, speed: speed || 27600, place, peopleCount: people.length });

      // Reverse geocoding
      reverseGeocode(newPos.lat, newPos.lng);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching ISS data:", error);
    }
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1`);
      if (res.data && res.data.display_name) {
        setPlace(res.data.display_name);
      } else {
        setPlace('Over the Ocean / Remote Area');
      }
    } catch (e) {
      setPlace('Over the Ocean / Remote Area');
    }
  };

  const fetchPeople = async () => {
    try {
      const res = await axios.get('http://api.open-notify.org/astros.json');
      setPeople(res.data.people);
    } catch (e) {
      console.error("Error fetching astronauts:", e);
    }
  };

  useEffect(() => {
    fetchISSData();
    fetchPeople();
    const interval = setInterval(fetchISSData, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 glass rounded-3xl overflow-hidden flex flex-col h-[500px]">
        <div className="p-4 flex justify-between items-center bg-white/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <Activity className="text-blue-500 animate-pulse" />
            <h2 className="text-xl font-bold">Live ISS Tracking</h2>
          </div>
          <button 
            onClick={fetchISSData}
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-all"
          >
            <RefreshCcw size={20} />
          </button>
        </div>
        
        <div className="flex-1 relative">
          <MapContainer center={[0, 0]} zoom={2} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[position.lat, position.lng]} icon={issIcon}>
              <Popup>
                ISS Current Position <br /> Lat: {position.lat}, Lng: {position.lng}
              </Popup>
            </Marker>
            <Polyline positions={path} color="red" weight={3} opacity={0.6} dashArray="5, 10" />
            <ChangeView center={[position.lat, position.lng]} />
          </MapContainer>
        </div>
      </div>

      <div className="space-y-6">
        <div className="glass rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Navigation className="text-indigo-500" />
            <h3 className="font-semibold">Current Metrics</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-end border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="text-sm text-slate-500">Latitude / Longitude</span>
              <span className="font-mono text-sm">{position.lat.toFixed(4)}, {position.lng.toFixed(4)}</span>
            </div>
            <div className="flex justify-between items-end border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="text-sm text-slate-500">Current Speed</span>
              <span className="font-bold text-lg text-blue-600 dark:text-blue-400">{speed.toLocaleString(undefined, {maximumFractionDigits: 2})} km/h</span>
            </div>
            <div className="flex flex-col gap-1 border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="text-sm text-slate-500">Nearest Place</span>
              <span className="text-sm font-medium line-clamp-2">{place}</span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-sm text-slate-500">Tracked Positions</span>
              <span className="font-bold">{path.length}</span>
            </div>
          </div>
        </div>

        <div className="glass rounded-3xl p-6 flex-1">
          <div className="flex items-center gap-3 mb-4">
            <Users className="text-orange-500" />
            <h3 className="font-semibold">People in Space ({people.length})</h3>
          </div>
          <div className="max-h-[180px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
            {people.map((person, i) => (
              <div key={i} className="flex justify-between items-center bg-white/30 dark:bg-slate-800/30 p-2 rounded-lg">
                <span className="text-sm font-medium">{person.name}</span>
                <span className="text-xs text-slate-400 uppercase">{person.craft}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ISSTracker;
