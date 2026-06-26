class LoginModulo {
  constructor() {
    this.form = document.getElementById('form-login');
    this.form.addEventListener('submit', (e) => this.manejarLogin(e));
  }

  async manejarLogin(e) {
    e.preventDefault();
    const correo   = document.getElementById('correo').value.trim();
    const password = document.getElementById('password').value;

    const datos = await Api.llamar('/auth/login', 'POST', { correo, password });

    if (datos.ok) {
      sessionStorage.setItem('gp_token',  datos.token);
      sessionStorage.setItem('gp_nombre', datos.nombre);
      sessionStorage.setItem('gp_rol',    datos.rol);
      window.location.href = 'dashboard.html';
    } else {
      document.getElementById('mensaje-error').textContent = datos.mensaje;
    }
  }
}

document.addEventListener('DOMContentLoaded', () => new LoginModulo());