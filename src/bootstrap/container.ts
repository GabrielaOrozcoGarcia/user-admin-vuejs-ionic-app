import { BrowserSessionStore } from '../adapters/storage/BrowserSessionStore';
import { HttpClient } from '../adapters/http/HttpClient';
import { UserHttpAdapter } from '../adapters/http/UserHttpAdapter';
import { CalificacionHttpAdapter } from '../adapters/http/CalificacionHttpAdapter';
import { UserApplicationService } from '../application/services/UserApplicationService';
import { CalificacionApplicationService } from '../application/services/CalificacionApplicationService';
import { Capacitor } from '@capacitor/core';
const store = new BrowserSessionStore(localStorage);
const baseUrl = Capacitor.isNativePlatform()
  ? import.meta.env.VITE_NATIVE_API_BASE_URL || 'https://calificaciones-gorozco.onrender.com/api'
  : import.meta.env.VITE_API_BASE_URL || '/api';
const http = new HttpClient(baseUrl, store, () => window.dispatchEvent(new Event('session-expired')));
export const useCases = new UserApplicationService(new UserHttpAdapter(http), store);
export const calificacionUseCases = new CalificacionApplicationService(new CalificacionHttpAdapter(http));
