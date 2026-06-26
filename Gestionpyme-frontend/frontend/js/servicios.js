class ServiciosModulo {
  constructor() {
    if (!Api.getToken()) { window.location.href = 'index.html'; return; }

    this.tbody       = document.getElementById('tabla-servicios');
    this.overlay     = document.getElementById('overlay-servicio');
    this.form        = document.getElementById('form-servicio');
    this.tituloModal = document.getElementById('titulo-modal-servicio');
    this.editandoId  = null;

    document.getElementById('nombre-usuario').textContent = sessionStorage.getItem('gp_nombre');
    document.getElementById('btn-cerrar').addEventListener('click', () => this.cerrarSesion());
    document.getElementById('btn-nuevo').addEventListener('click', () => this.abrirModal());
    document.getElementById('btn-cerrar-modal').addEventListener('click', () => this.cerrarModal());
    this.form.addEventListener('submit', (e) => this.guardar(e));

    this.cargarServicios();
  }

  async cargarServicios() {
    const datos = await Api.llamar('/servicios');
    if (!datos.ok) return;
    this.tbody.innerHTML = datos.servicios.map(s => `
      <tr>
        <td>${s.id}</td>
        <td>${s.nombre}</td>
        <td>${s.descripcion || '-'}</td>
        <td>$${Number(s.precio).toLocaleString('es-CO')}</td>
        <td>${s.duracion_min} min</td>
        <td>
          <button class="btn-editar" onclick="moduloSvc.abrirEditar(${s.id})">Editar</button>
          <button class="btn-eliminar" onclick="moduloSvc.eliminar(${s.id})">Eliminar</button>
        </td>
      </tr>`).join('');
  }

  abrirModal(servicio = null) {
    this.tituloModal.textContent = servicio ? 'Editar servicio' : 'Nuevo servicio';
    document.getElementById('svc-nombre').value      = servicio ? servicio.nombre : '';
    document.getElementById('svc-descripcion').value = servicio ? servicio.descripcion : '';
    document.getElementById('svc-precio').value      = servicio ? servicio.precio : '';
    document.getElementById('svc-duracion').value    = servicio ? servicio.duracion_min : '60';
    this.editandoId = servicio ? servicio.id : null;
    this.overlay.classList.add('activo');
  }

  async abrirEditar(id) {
    const datos = await Api.llamar(`/servicios/${id}`);
    if (datos.ok) this.abrirModal(datos.servicio);
  }

  cerrarModal() { this.overlay.classList.remove('activo'); }

  async guardar(e) {
    e.preventDefault();
    const cuerpo = {
      nombre:       document.getElementById('svc-nombre').value.trim(),
      descripcion:  document.getElementById('svc-descripcion').value.trim(),
      precio:       parseFloat(document.getElementById('svc-precio').value),
      duracion_min: parseInt(document.getElementById('svc-duracion').value),
      activo: 1
    };

    const ruta   = this.editandoId ? `/servicios/${this.editandoId}` : '/servicios';
    const metodo = this.editandoId ? 'PUT' : 'POST';
    const datos  = await Api.llamar(ruta, metodo, cuerpo);

    if (datos.ok) {
      this.cerrarModal();
      this.cargarServicios();
      this.mostrarNotificacion(datos.mensaje, 'exito');
    } else {
      this.mostrarNotificacion(datos.mensaje, 'error');
    }
  }

  async eliminar(id) {
    if (!confirm('Confirmar eliminacion del servicio')) return;
    const datos = await Api.llamar(`/servicios/${id}`, 'DELETE');
    if (datos.ok) { this.cargarServicios(); this.mostrarNotificacion(datos.mensaje, 'exito'); }
  }

  mostrarNotificacion(texto, tipo) {
    const n = document.getElementById('notificacion');
    n.textContent = texto;
    n.className = `notificacion ${tipo} visible`;
    setTimeout(() => n.classList.remove('visible'), 3000);
  }

  cerrarSesion() { sessionStorage.clear(); window.location.href = 'index.html'; }
}

const moduloSvc = new ServiciosModulo();