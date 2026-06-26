class UsuariosModulo {
  constructor() {
    if (!Api.getToken()) { window.location.href = 'index.html'; return; }

    this.tbody       = document.getElementById('tabla-usuarios');
    this.overlay     = document.getElementById('overlay-usuario');
    this.form        = document.getElementById('form-usuario');
    this.tituloModal = document.getElementById('titulo-modal-usuario');
    this.editandoId  = null;

    document.getElementById('nombre-usuario').textContent = sessionStorage.getItem('gp_nombre');
    document.getElementById('btn-cerrar').addEventListener('click', () => this.cerrarSesion());
    document.getElementById('btn-nuevo').addEventListener('click', () => this.abrirModal());
    document.getElementById('btn-cerrar-modal').addEventListener('click', () => this.cerrarModal());
    this.form.addEventListener('submit', (e) => this.guardar(e));

    this.cargarUsuarios();
  }

  async cargarUsuarios() {
    const datos = await Api.llamar('/usuarios');
    if (!datos.ok) return;
    this.tbody.innerHTML = datos.usuarios.map(u => `
      <tr>
        <td>${u.id}</td>
        <td>${u.nombre}</td>
        <td>${u.correo}</td>
        <td>${u.rol}</td>
        <td>${u.activo ? 'Activo' : 'Inactivo'}</td>
        <td>
          <button class="btn-editar" onclick="moduloUsr.abrirEditar(${u.id})">Editar</button>
          <button class="btn-eliminar" onclick="moduloUsr.eliminar(${u.id})">Eliminar</button>
        </td>
      </tr>`).join('');
  }

  abrirModal(usuario = null) {
    this.tituloModal.textContent = usuario ? 'Editar usuario' : 'Nuevo usuario';
    document.getElementById('usr-nombre').value = usuario ? usuario.nombre : '';
    document.getElementById('usr-correo').value = usuario ? usuario.correo : '';
    document.getElementById('usr-rol').value    = usuario ? usuario.rol : 'usuario';
    document.getElementById('usr-activo').value = usuario ? usuario.activo : '1';
    const campoPassword = document.getElementById('campo-password');
    campoPassword.style.display = usuario ? 'none' : 'block';
    this.editandoId = usuario ? usuario.id : null;
    this.overlay.classList.add('activo');
  }

  async abrirEditar(id) {
    const datos = await Api.llamar(`/usuarios/${id}`);
    if (datos.ok) this.abrirModal(datos.usuario);
  }

  cerrarModal() { this.overlay.classList.remove('activo'); }

  async guardar(e) {
    e.preventDefault();
    const cuerpo = {
      nombre: document.getElementById('usr-nombre').value.trim(),
      correo: document.getElementById('usr-correo').value.trim(),
      rol:    document.getElementById('usr-rol').value,
      activo: parseInt(document.getElementById('usr-activo').value)
    };

    let ruta, metodo;
    if (this.editandoId) {
      ruta = `/usuarios/${this.editandoId}`; metodo = 'PUT';
    } else {
      cuerpo.password = document.getElementById('usr-password').value;
      ruta = '/usuarios'; metodo = 'POST';
    }

    const datos = await Api.llamar(ruta, metodo, cuerpo);

    if (datos.ok) {
      this.cerrarModal();
      this.cargarUsuarios();
      this.mostrarNotificacion(datos.mensaje, 'exito');
    } else {
      this.mostrarNotificacion(datos.mensaje, 'error');
    }
  }

  async eliminar(id) {
    if (!confirm('Confirmar eliminacion del usuario')) return;
    const datos = await Api.llamar(`/usuarios/${id}`, 'DELETE');
    if (datos.ok) { this.cargarUsuarios(); this.mostrarNotificacion(datos.mensaje, 'exito'); }
  }

  mostrarNotificacion(texto, tipo) {
    const n = document.getElementById('notificacion');
    n.textContent = texto;
    n.className = `notificacion ${tipo} visible`;
    setTimeout(() => n.classList.remove('visible'), 3000);
  }

  cerrarSesion() { sessionStorage.clear(); window.location.href = 'index.html'; }
}

const moduloUsr = new UsuariosModulo();