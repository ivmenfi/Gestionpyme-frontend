class RegistroModulo {
  constructor() {
    this.form = document.getElementById('form-registro');
    this.inputPassword = document.getElementById('password');
    this.inputPassword.addEventListener('input', () => this.evaluarFortaleza());
    this.form.addEventListener('submit', (e) => this.manejarRegistro(e));
  }

  evaluarFortaleza() {
    const val = this.inputPassword.value;
    let puntos = 0;
    if (val.length >= 8) puntos++;
    if (/[A-Z]/.test(val)) puntos++;
    if (/[0-9]/.test(val)) puntos++;
    if (/[^A-Za-z0-9]/.test(val)) puntos++;

    const porcentaje = (puntos / 4) * 100;
    const colores = ['#e74c3c', '#e67e22', '#f1c40f', '#27ae60'];
    const etiquetas = ['Muy debil', 'Debil', 'Moderada', 'Fuerte'];

    document.getElementById('barra-relleno').style.width      = porcentaje + '%';
    document.getElementById('barra-relleno').style.background = colores[puntos - 1] || '#e0e0e0';
    document.getElementById('texto-fortaleza').textContent    = puntos > 0 ? etiquetas[puntos - 1] : '';
  }

  async manejarRegistro(e) {
    e.preventDefault();
    const nombre   = document.getElementById('nombre').value.trim();
    const correo   = document.getElementById('correo').value.trim();
    const password = document.getElementById('password').value;
    const rol      = document.getElementById('rol').value;

    const datos = await Api.llamar('/auth/registro', 'POST', { nombre, correo, password, rol });

    if (datos.ok) {
      alert('Usuario registrado. Ahora puede iniciar sesion.');
      window.location.href = 'index.html';
    } else {
      document.getElementById('mensaje-error').textContent = datos.mensaje;
    }
  }
}

document.addEventListener('DOMContentLoaded', () => new RegistroModulo());