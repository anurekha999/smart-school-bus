import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';
import { BusService, Bus, RoutePoint } from '../../services/bus.service';

@Component({
  selector: 'app-map-page',
  templateUrl: './map-page.component.html',
  styleUrls: ['./map-page.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class MapPageComponent implements OnInit {
  buses: Bus[] = [];
  routePoints: RoutePoint[] = [];
  map!: L.Map;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private busService: BusService
  ) {}

  ngOnInit() {
    this.buses = this.busService.getBuses();
    this.routePoints = this.busService.getRoutePoints();

    this.route.queryParams.subscribe(params => {
      const lat = parseFloat(params['lat']) || 12.9716;
      const lng = parseFloat(params['lng']) || 77.5946;
      const zoom = parseInt(params['zoom']) || 13;
      if (this.map) {
        this.map.setView([lat, lng], zoom);
      } else {
        this.initMap(lat, lng, zoom);
      }
    });
  }

  initMap(lat: number, lng: number, zoom: number) {
    this.map = L.map('map').setView([lat, lng], zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    const routeLatLngs: L.LatLngTuple[] = this.routePoints.map(p => [p.lat, p.lng] as L.LatLngTuple);
    L.polyline(routeLatLngs, { color: 'blue' }).addTo(this.map);

    this.buses.forEach(bus => {
      L.marker([bus.lat, bus.lng]).addTo(this.map).bindPopup(bus.name);
    });

    this.routePoints.forEach(point => {
      L.marker([point.lat, point.lng], { icon: this.stopIcon() })
        .addTo(this.map)
        .bindPopup(point.stopName);
    });

    this.map.on('moveend', () => {
      const center = this.map.getCenter();
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: {
          lat: center.lat.toFixed(6),
          lng: center.lng.toFixed(6),
          zoom: this.map.getZoom()
        },
        queryParamsHandling: 'merge'
      });
    });
  }

  stopIcon() {
    return L.icon({
      iconUrl: 'https://cdn-icons-png.flaticon.com/512/190/190411.png',
      iconSize: [25, 25],
      iconAnchor: [12, 25],
      popupAnchor: [0, -25]
    });
  }

  goToRoutePoint(p: RoutePoint) {
    const zoom = 17;
    this.map.setView([p.lat, p.lng], zoom);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        lat: p.lat.toFixed(6),
        lng: p.lng.toFixed(6),
        zoom: zoom
      },
      queryParamsHandling: 'merge'
    });
  }

  centerOnBus(bus: Bus) {
    const zoom = 15;
    this.map.setView([bus.lat, bus.lng], zoom);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        lat: bus.lat.toFixed(6),
        lng: bus.lng.toFixed(6),
        zoom: zoom
      },
      queryParamsHandling: 'merge'
    });
  }
}
