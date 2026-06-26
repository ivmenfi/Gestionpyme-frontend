class ProductosModulo {
  constructor() {
    if (!Api.getToken()) { window.location.href = 'index.html'; return; }

    this.tbody       = document.getElementById('tabla-productos');
    this.overlay     = document.getElementById('overlay-producto');
    this.form        = document.getElementById('form-producto');
    this.tituloModal = document.getElementById('titulo-modal-producto');
    this.editandoId  = null;

    document.getElementById('nombre-usuario').textContent = sessionStorage.getItem('gp_nombre');
    document.getElementById('btn-cerrar').addEventListener('click', () => this.cerrarSesion());
    document.getElementById('btn-nuevo').addEventListener('click', () => this.abrirModal());
    document.getElementById('btn-cerrar-modal').addEventListener('click', () => this.cerrarModal());
    this.form.addEventListener('submit', (e) => this.guardar(e));

    this.cargarProductos();
  }

  async cargarProductos() {
    const datos = await Api.llamar('/productos');
    if (!datos.ok) return;
    this.tbody.innerHTML = datos.productos.map(p => `
      <tr>
        <td>${p.id}</td>
        <td>${p.nombre}</td>
        <td>${p.descripcion || '-'}</td>
        <td>$${Number(p.precio).toLocaleString('es-CO')}</td>
        <td>${p.stock}</td>
        <td>
          <button class="btn-editar" onclick="modulo.abrirEditar(${p.id})">Editar</button>
          <button class="btn-eliminar" onclick="modulo.eliminar(${p.id})">Eliminar</button>
        </td>
      </tr>`).join('');
  }

  abrirModal(producto = null) {
    this.tituloModal.textContent = producto ? 'Editar producto' : 'Nuevo producto';
    document.getElementById('prod-nombre').value      = producto ? producto.nombre : '';
    document.getElementById('prod-descripcion').value = producto ? producto.descripcion : '';
    document.getElementById('prod-precio').value      = producto ? producto.precio : '';
    document.getElementById('prod-stock').value       = producto ? producto.stock : '';
    this.editandoId = producto ? producto.id : null;
    this.overlay.classList.add('activo');
  }

  async abrirEditar(id) {
    const datos = await Api.llamar(`/productos/${id}`);
    if (datos.ok) this.abrirModal(datos.producto);
  }

  cerrarModal() { this.overlay.classList.remove('activo'); }

  async guardar(e) {
    e.preventDefault();
    const cuerpo = {
      nombre:      document.getElementById('prod-nombre').value.trim(),
      descripcion: document.getElementById('prod-descripcion').value.trim(),
      precio:      parseFloat(document.getElementById('prod-precio').value),
      stock:       parseInt(document.getElementById('prod-stock').value)
    };

    const ruta   = this.editandoId ? `/productos/${this.editandoId}` : '/productos';
    const metodo = this.editandoId ? 'PUT' : 'POST';
    const datos  = await Api.llamar(ruta, metodo, cuerpo);

    if (datos.ok) {
      this.cerrarModal();
      this.cargarProductos();
      this.mostrarNotificacion(datos.mensaje, 'exito');
    } else {
      this.mostrarNotificacion(datos.mensaje, 'error');
    }
  }

  async eliminar(id) {
    if (!confirm('Confirmar eliminacion del producto')) return;
    const datos = await Api.llamar(`/productos/${id}`, 'DELETE');
    if (datos.ok) { this.cargarProductos(); this.mostrarNotificacion(datos.mensaje, 'exito'); }
  }

  mostrarNotificacion(texto, tipo) {
    const n = document.getElementById('notificacion');
    n.textContent = texto;
    n.className = `notificacion ${tipo} visible`;
    setTimeout(() => n.classList.remove('visible'), 3000);
  }

  cerrarSesion() { sessionStorage.clear(); window.location.href = 'index.html'; }
}

const modulo = new ProductosModulo();