class DashboardModulo {
  constructor() {
    if (!Api.getToken()) { window.location.href = 'index.html'; return; }
    document.getElementById('nombre-usuario').textContent = sessionStorage.getItem('gp_nombre');
    document.getElementById('btn-cerrar').addEventListener('click', () => this.cerrarSesion());
    this.cargarMetricas();
  }

  async cargarMetricas() {
    const datos = await Api.llamar('/metricas');
    if (datos.ok) {
      document.getElementById('cnt-usuarios').textContent  = datos.usuarios;
      document.getElementById('cnt-productos').textContent = datos.productos;
      document.getElementById('cnt-servicios').textContent = datos.servicios;
    }
  }

  cerrarSesion() {
    sessionStorage.clear();
    window.location.href = 'index.html';
  }
}

document.addEventListener('DOMContentLoaded', () => new DashboardModulo());