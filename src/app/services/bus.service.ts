import { Injectable } from '@angular/core';

export interface Bus {
  id: number;
  name: string;
  lat: number;
  lng: number;
}

export interface RoutePoint {
  id: number;
  lat: number;
  lng: number;
  stopName: string;
}

@Injectable({ providedIn: 'root' })
export class BusService {
  buses: Bus[] = [
    { id: 1, name: 'Bus 1', lat: 12.9716, lng: 77.5946 },
    { id: 2, name: 'Bus 2', lat: 12.2958, lng: 76.6394 }
  ];

  routePoints: RoutePoint[] = [
    { id: 1, lat: 12.9716, lng: 77.5946, stopName: 'School' },
    { id: 2, lat: 12.9735, lng: 77.5920, stopName: 'Stop 1' },
    { id: 3, lat: 12.9750, lng: 77.5900, stopName: 'Stop 2' }
  ];

  getBuses() { return this.buses; }
  getRoutePoints() { return this.routePoints; }
}
