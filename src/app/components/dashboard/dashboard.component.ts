// src/app/components/dashboard/dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import * as L from 'leaflet';
import { BusService, Bus, RoutePoint } from '../../services/bus.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class DashboardComponent implements OnInit {
  buses: Bus[] = [];
  routePoints: RoutePoint[] = [];
  map!: L.Map;
  routeLayer?: L.Polyline;
  busMarkers: L.Marker[] = [];
  stopMarkers: L.Marker[] = [];

  constructor(
    private busService: BusService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit() {
    // Load buses from service
    this.buses = this.busService.getBuses();

    // If URL has a 'route' query param, decode it and use it;
    // otherwise load default route from service.
    const qp = this.activatedRoute.snapshot.queryParams;
    if (qp['route']) {
      const decoded = this.decodeRouteParam(qp['route']);
      if (decoded.length) {
        this.routePoints = decoded;
      } else {
        this.routePoints = this.busService.getRoutePoints();
      }
    } else {
      this.routePoints = this.busService.getRoutePoints();
    }

    // Choose initial center from query params if present
    const lat = parseFloat(qp['lat']) || 12.9716;
    const lng = parseFloat(qp['lng']) || 77.5946;
    const zoom = parseInt(qp['zoom'], 10) || 13;

    // Initialize map (after data ready)
    this.initMap(lat, lng, zoom);
  }

  private initMap(initialLat: number, initialLng: number, initialZoom: number) {
    // Create map (remove if exists)
    if (this.map) {
      this.map.remove();
    }
    this.map = L.map('map', { center: [initialLat, initialLng], zoom: initialZoom });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    // Draw route and markers
    this.drawRouteAndMarkers();

    // Update URL after initial draw (so it includes route)
    this.updateUrl();

    // When user pans/zooms, update URL (debounce not required for basic)
    this.map.on('moveend', () => {
      this.updateUrl();
    });
  }

  private drawRouteAndMarkers() {
    // clear previous layers
    if (this.routeLayer) this.routeLayer.remove();
    this.busMarkers.forEach(m => m.remove());
    this.stopMarkers.forEach(m => m.remove());
    this.busMarkers = [];
    this.stopMarkers = [];

    // Build LatLng tuples for polyline
    const latlngs: L.LatLngTuple[] = this.routePoints.map(p => [p.lat, p.lng] as L.LatLngTuple);

    // Add polyline if we have points
    if (latlngs.length) {
      this.routeLayer = L.polyline(latlngs, { color: 'blue', weight: 4 }).addTo(this.map);
    }

    // Add bus markers
    this.buses.forEach(b => {
      const m = L.marker([b.lat, b.lng]).addTo(this.map).bindPopup(`<b>${b.name}</b>`);
      this.busMarkers.push(m);
    });

    // Add stop markers (custom icon)
    const stopIcon = L.icon({
      iconUrl: 'https://cdn-icons-png.flaticon.com/512/190/190411.png',
      iconSize: [26, 26],
      iconAnchor: [13, 26],
      popupAnchor: [0, -26]
    });

    this.routePoints.forEach(p => {
      const m = L.marker([p.lat, p.lng], { icon: stopIcon })
        .addTo(this.map)
        .bindPopup(`<b>${p.stopName}</b>`);
      this.stopMarkers.push(m);
    });

    // Fit map bounds to show route + buses (if anything exists)
    const groupLayers: L.Layer[] = [];
    if (this.routeLayer) groupLayers.push(this.routeLayer);
    groupLayers.push(...this.busMarkers);
    groupLayers.push(...this.stopMarkers);

    if (groupLayers.length) {
      try {
        const group = L.featureGroup(groupLayers);
        this.map.fitBounds(group.getBounds().pad(0.2));
      } catch (e) {
        // fallback: set view to first point
        if (this.routePoints.length) {
          this.map.setView([this.routePoints[0].lat, this.routePoints[0].lng], 13);
        }
      }
    }
  }

  // Called by "Center" button
  centerOnBus(bus: Bus) {
    if (!this.map) return;
    this.map.setView([bus.lat, bus.lng], 15);
    this.updateUrl();
  }

  // Called by "Go" button for route points
  goToRoutePoint(point: RoutePoint) {
    if (!this.map) return;
    this.map.setView([point.lat, point.lng], 17);
    this.updateUrl();
  }

  // Encode routePoints to a compact url-safe string: "lat,lng;lat,lng;..."
  private encodeRouteParam(points: RoutePoint[]): string {
    return points.map(p => `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`).join(';');
  }

  // Parse route param back to RoutePoint[]
  private decodeRouteParam(param: string): RoutePoint[] {
    if (!param) return [];
    try {
      const parts = param.split(';').map(s => s.trim()).filter(Boolean);
      const out: RoutePoint[] = [];
      for (const part of parts) {
        const [latStr, lngStr] = part.split(',');
        const lat = parseFloat(latStr);
        const lng = parseFloat(lngStr);
        if (!isNaN(lat) && !isNaN(lng)) {
          out.push({ id: out.length + 1, stopName: 'Route stop', lat, lng });
        }
      }
      return out;
    } catch {
      return [];
    }
  }

  // Update the browser URL with center, zoom, and encoded route
  private updateUrl() {
    if (!this.map) return;
    const c = this.map.getCenter();
    const zoom = this.map.getZoom();
    const routeParam = this.encodeRouteParam(this.routePoints);

    // Use router to update query params without navigation
    this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams: {
        lat: c.lat.toFixed(6),
        lng: c.lng.toFixed(6),
        zoom: zoom,
        route: routeParam || null // set null to remove param if empty
      },
      queryParamsHandling: 'merge'
    });
  }
}
