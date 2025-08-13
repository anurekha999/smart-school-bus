import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { DashboardComponent } from './components/dashboard/dashboard.component';
import { MapPageComponent } from './components/map-page/map-page.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { FormsModule } from '@angular/forms'; // for ngModel

@NgModule({
  declarations: [],

  imports: [
    BrowserModule,
    AppRoutingModule,
    CommonModule,
    FormsModule,
    AppComponent,
    DashboardComponent,
    MapPageComponent,
    NotFoundComponent
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
