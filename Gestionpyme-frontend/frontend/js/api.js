const API_URL = 'http://localhost:3000/api';

class Api {
  static getToken() {
    return sessionStorage.getItem('gp_token');
  }

  static async llamar(ruta, metodo = 'GET', cuerpo = null) {
    const opciones = {
      method: metodo,
      headers: { 'Content-Type': 'application/json' }
    };
    const token = Api.getToken();
    if (token) opciones.headers['Authorization'] = `Bearer ${token}`;
    if (cuerpo) opciones.body = JSON.stringify(cuerpo);

    const respuesta = await fetch(`${API_URL}${ruta}`, opciones);
    return respuesta.json();
  }
}