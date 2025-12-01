// src/api.js
const URL_BASE_API = '/api';

// Singleton para manejar el estado de autenticación
class AuthManager {
  constructor() {
    this.token = null;
    this.user = null;
    this.listeners = [];
    
    // Intentar cargar desde localStorage al iniciar
    this.cargarDesdeLocalStorage();
  }

  cargarDesdeLocalStorage() {
    try {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      
      if (token && userStr) {
        this.token = token;
        this.user = JSON.parse(userStr);
      }
    } catch (error) {
      console.error('Error al cargar autenticación desde localStorage:', error);
      this.limpiarLocalStorage();
    }
  }

  guardarEnLocalStorage() {
    try {
      if (this.token && this.user) {
        localStorage.setItem('token', this.token);
        localStorage.setItem('user', JSON.stringify(this.user));
      } else {
        this.limpiarLocalStorage();
      }
    } catch (error) {
      console.error('Error al guardar autenticación en localStorage:', error);
    }
  }

  limpiarLocalStorage() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  setAuthData(token, user) {
    this.token = token;
    this.user = user;
    this.guardarEnLocalStorage();
    this.notifyListeners();
  }

  // Alias para setAuthData (para mantener compatibilidad)
  setToken(token, user) {
    this.setAuthData(token, user);
  }

  clearAuthData() {
    this.token = null;
    this.user = null;
    this.limpiarLocalStorage();
    this.notifyListeners();
  }

  getToken() {
    return this.token;
  }

  getUser() {
    return this.user;
  }

  addListener(listener) {
    this.listeners.push(listener);
  }

  removeListener(listener) {
    this.listeners = this.listeners.filter(l => l !== listener);
  }

  notifyListeners() {
    this.listeners.forEach(listener => listener(this.token, this.user));
  }
}

// Instancia global
const authManager = new AuthManager();

export const api = {
  // Métodos para manejar autenticación
  setAuthData: (token, user) => authManager.setAuthData(token, user),
  setToken: (token, user) => authManager.setToken(token, user),
  clearAuthData: () => authManager.clearAuthData(),
  getToken: () => authManager.getToken(),
  getUser: () => authManager.getUser(),
  addAuthListener: (listener) => authManager.addListener(listener),
  removeAuthListener: (listener) => authManager.removeListener(listener),

  // Método principal para hacer solicitudes
  async solicitar(endpoint, opciones = {}) {
    const token = authManager.getToken();
    
    // DEBUG: Verifica el token
    console.log('=== DEBUG API SOLICITAR ===');
    console.log('Endpoint:', endpoint);
    console.log('Token presente:', token ? 'SÍ' : 'NO');
    console.log('Usuario:', authManager.getUser());
    
    const configuracion = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 
          'Authorization': `Bearer ${token}`,
          'X-Debug-Token': 'Presente' 
        }),
        ...opciones.headers,
      },
      ...opciones,
    };

    // DEBUG: Muestra qué se está enviando
    console.log(`API Request to ${endpoint}:`, {
      method: configuracion.method || 'GET',
      headers: configuracion.headers
    });

    if (configuracion.body && typeof configuracion.body === 'object') {
      configuracion.body = JSON.stringify(configuracion.body);
      console.log('Body (JSON):', configuracion.body);
    }

    try {
      console.log('URL completa:', `${URL_BASE_API}${endpoint}`);
      const respuesta = await fetch(`${URL_BASE_API}${endpoint}`, configuracion);
      
      console.log('Status respuesta:', respuesta.status, respuesta.statusText);
      console.log('Headers respuesta:', Object.fromEntries(respuesta.headers.entries()));
      
      // Si la respuesta es 401 (No autorizado)
      if (respuesta.status === 401) {
        console.error('ERROR 401: Token inválido o expirado');
        console.error('Token que se envió:', token);
        
        // Limpiar TODO
        authManager.clearAuthData();
        
        // Redirigir al login si estamos en el navegador
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        
        throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
      }
      
      if (!respuesta.ok) {
        let errorData;
        try {
          errorData = await respuesta.json();
        } catch {
          errorData = { 
            message: `Error ${respuesta.status}: ${respuesta.statusText}` 
          };
        }
        console.error('Error en respuesta del servidor:', errorData);
        throw new Error(errorData.message || 'Error en la solicitud');
      }
      
      const data = await respuesta.json();
      console.log('Respuesta exitosa:', data);
      return data;
      
    } catch (error) {
      console.error('Error completo en solicitud API:', error);
      throw error;
    }
  }
};