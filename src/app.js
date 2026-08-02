document.addEventListener('DOMContentLoaded', function () {

  renderHabitaciones();
  renderServicios();
  renderOpiniones();

  const formRegister = document.getElementById('form-register');
  const formLogin = document.getElementById('form-login');

  formRegister.addEventListener('submit', manejarRegistro);
  formLogin.addEventListener('submit', manejarLogin);
  document.getElementById('btn-logout-personal').addEventListener('click', cerrarSesionPersonal);
  document.getElementById('btn-logout-cliente').addEventListener('click', cerrarSesionPersonal);
  document.getElementById('welcome-continue').addEventListener('click', cerrarBienvenida);
  document.getElementById('form-opinion').addEventListener('submit', manejarOpinion);
  document.getElementById('reviews-prev').addEventListener('click', function () {
    desplazarOpiniones(-1);
  });
  document.getElementById('reviews-next').addEventListener('click', function () {
    desplazarOpiniones(1);
  });
  document.getElementById('reviews-container').addEventListener('scroll', actualizarLimitesCarrusel);
  actualizarLimitesCarrusel();

  // Limpia los mensajes de error/éxito cada vez que se abre el modal de login/registro
  document.getElementById('modal-toggle').addEventListener('change', function (e) {
    if (e.target.checked) {
      limpiarMensajes();
    }
  });

  restaurarSesion();

});

// ===========================
// CATÁLOGO (T02)
// ===========================

function renderHabitaciones() {
  const contenedor = document.getElementById('rooms-container');
  if (!contenedor) return;

  contenedor.innerHTML = HABITACIONES.map(function (habitacion) {
    const features = habitacion.caracteristicas.map(function (f) {
      return '<span class="room-feat"><i class="fa-solid ' + f.icon + '"></i> ' + f.label + '</span>';
    }).join('');

    return (
      '<div class="room-slide">' +
        '<div class="room-card">' +
          '<img src="' + habitacion.imagen + '" alt="' + habitacion.nombre + '">' +
          '<div class="room-content">' +
            '<h3>' + habitacion.nombre + '</h3>' +
            '<p>' + habitacion.descripcion + '</p>' +
            '<div class="price">USD ' + habitacion.precio + ' / noche</div>' +
            '<div class="room-features">' + features + '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }).join('');
}

function renderServicios() {
  const contenedor = document.getElementById('services-container');
  if (!contenedor) return;

  contenedor.innerHTML = SERVICIOS.map(function (servicio) {
    const badge = servicio.costo === 0
      ? '<span class="service-badge included">Incluido</span>'
      : '<span class="service-badge paid">+USD ' + servicio.costo + '</span>';

    return (
      '<div class="service-item">' +
        badge +
        '<div class="service-icon"><i class="fa-solid ' + servicio.icon + '"></i></div>' +
        '<div class="service-body">' +
          '<h3>' + servicio.nombre + '</h3>' +
          '<p>' + servicio.descripcion + '</p>' +
        '</div>' +
      '</div>'
    );
  }).join('');
}

function renderOpiniones() {
  const contenedor = document.getElementById('reviews-container');
  if (!contenedor) return;

  const opiniones = obtenerOpiniones();

  contenedor.innerHTML = opiniones.map(function (op) {
    const estrellas = '★'.repeat(op.estrellas) + '☆'.repeat(5 - op.estrellas);
    return (
      '<div class="review-card">' +
        '<div class="stars">' + estrellas + '</div>' +
        '<h4>' + op.nombre + '</h4>' +
        '<p>' + op.comentario + '</p>' +
        '<div class="reviewer-role"><i class="fa-solid fa-circle-check"></i> Huésped verificado</div>' +
      '</div>'
    );
  }).join('');

  actualizarLimitesCarrusel();
}

function desplazarOpiniones(direccion) {
  const contenedor = document.getElementById('reviews-container');
  const tarjeta = contenedor.querySelector('.review-card');
  if (!tarjeta) return;

  const ancho = tarjeta.getBoundingClientRect().width + 24; // 24px = gap de 1.5rem
  contenedor.scrollBy({ left: direccion * ancho, behavior: 'smooth' });
}

function actualizarLimitesCarrusel() {
  const carrusel = document.querySelector('.reviews-carousel');
  const contenedor = document.getElementById('reviews-container');
  if (!carrusel || !contenedor) return;

  const alInicio = contenedor.scrollLeft <= 4;
  const alFinal = contenedor.scrollLeft + contenedor.clientWidth >= contenedor.scrollWidth - 4;

  carrusel.classList.toggle('at-start', alInicio);
  carrusel.classList.toggle('at-end', alFinal);
}

function manejarOpinion(evento) {
  evento.preventDefault();

  const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual'));

  if (!usuarioActual || usuarioActual.rol !== 'cliente') {
    mostrarMensaje('opinion-message', 'Iniciá sesión como cliente para dejar tu opinión.', 'error');
    return;
  }

  if (!clientePuedeOpinar(usuarioActual.email)) {
    mostrarMensaje('opinion-message', 'Necesitás tener una reserva registrada para poder opinar.', 'error');
    return;
  }

  const datos = {
    usuarioId: usuarioActual.email,
    nombre: document.getElementById('opinion-nombre').value,
    comentario: document.getElementById('opinion-comentario').value,
    estrellas: document.getElementById('opinion-estrellas').value
  };

  const validacion = validarOpinion(datos);

  if (!validacion.valido) {
    mostrarMensaje('opinion-message', validacion.errores[0], 'error');
    return;
  }

  datos.estrellas = Number(datos.estrellas);
  agregarOpinion(datos);
  renderOpiniones();

  document.getElementById('opinion-toggle').checked = false;
  document.getElementById('form-opinion').reset();
  document.getElementById('opinion-message').textContent = '';
  document.getElementById('opinion-message').className = 'form-message';

  mostrarTarjetaMensaje('¡Gracias!', 'Tu opinión fue publicada con éxito.', 'success');
}

// ===========================
// LOGIN / REGISTRO
// ===========================

function obtenerUsuarios() {
  const datos = localStorage.getItem('usuarios');
  return datos ? JSON.parse(datos) : [];
}

function guardarUsuarios(usuarios) {
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

function mostrarMensaje(idMensaje, texto, tipo) {
  const el = document.getElementById(idMensaje);
  el.textContent = texto;
  el.className = 'form-message ' + tipo;
}

function limpiarMensajes() {
  const login = document.getElementById('login-message');
  const register = document.getElementById('register-message');
  login.textContent = '';
  login.className = 'form-message';
  register.textContent = '';
  register.className = 'form-message';
}

function manejarRegistro(evento) {
  evento.preventDefault();

  const datos = {
    nombre: document.getElementById('register-nombre').value,
    email: document.getElementById('register-email').value,
    edad: document.getElementById('register-edad').value,
    telefono: document.getElementById('register-telefono').value,
    password: document.getElementById('register-password').value
  };

  const validacion = validarDatosRegistro(datos);

  if (!validacion.valido) {
    mostrarMensaje('register-message', validacion.errores[0], 'error');
    return;
  }

  const usuarios = obtenerUsuarios();

  if (buscarClientePorEmail(datos.email, usuarios)) {
    mostrarMensaje('register-message', 'Ese correo ya está registrado.', 'error');
    return;
  }

  datos.edad = Number(datos.edad);
  usuarios.push(datos);
  guardarUsuarios(usuarios);

  mostrarMensaje('register-message', 'Cuenta creada con éxito. Ya podés iniciar sesión.', 'success');
  document.getElementById('form-register').reset();
}

function manejarLogin(evento) {
  evento.preventDefault();

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  // Login del administrador
  if (esCredencialAdmin(email, password)) {
    localStorage.setItem('usuarioActual', JSON.stringify({
      rol: 'admin',
      nombre: 'Administrador'
    }));

    cerrarModalLogin();

    mostrarTarjetaMensaje(
      'Bienvenido',
      'Accediste al panel de administración.',
      'success'
    );

    return;
  }

  // Login de cliente
  const usuarios = obtenerUsuarios();
  const resultado = iniciarSesionCliente(email, password, usuarios);

  if (!resultado.ok) {
    mostrarTarjetaMensaje(
      'Acceso denegado',
      'Correo o contraseña incorrectos. Intentá nuevamente.',
      'error'
    );
    return;
  }

  resultado.cliente.rol = 'cliente';
  localStorage.setItem('usuarioActual', JSON.stringify(resultado.cliente));
  cerrarModalLogin();

  mostrarTarjetaMensaje(
    'Bienvenido',
    'Hola ' + resultado.cliente.nombre + '.',
    'success'
  );
}

function cerrarModalLogin() {
  document.getElementById('modal-toggle').checked = false;
  document.getElementById('form-login').reset();
  limpiarMensajes();
}

function mostrarTarjetaMensaje(titulo, texto, tipo) {
  tipo = tipo || 'success';

  document.getElementById('welcome-title').textContent = titulo;
  document.getElementById('welcome-text').textContent = texto;

  const icono = document.getElementById('welcome-icon');
  if (icono) {
    icono.className = 'welcome-icon ' + tipo;
    icono.innerHTML = tipo === 'error'
      ? '<i class="fa-solid fa-triangle-exclamation"></i>'
      : '<i class="fa-solid fa-check"></i>';
  }

  document.getElementById('welcome-overlay').classList.remove('hidden');
}

function cerrarBienvenida() {
  document.getElementById('welcome-overlay').classList.add('hidden');

  const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual'));

  if (!usuarioActual) return;

  actualizarNavSegunSesion(usuarioActual);
}

function actualizarNavSegunSesion(usuarioActual) {
  if (usuarioActual.rol === 'admin') {
    document.getElementById('sitio-publico').style.display = 'none';
    document.getElementById('panel-personal').classList.remove('hidden');
  } else {
    document.getElementById('btn-login-nav').style.display = 'none';
    document.getElementById('usuario-nav').style.display = 'flex';
    document.getElementById('nombre-usuario').textContent =
      'Hola, ' + usuarioActual.nombre + ' 👋';
  }
}

function cerrarSesionPersonal() {
  localStorage.removeItem('usuarioActual');

  document.getElementById('panel-personal').classList.add('hidden');
  document.getElementById('sitio-publico').style.display = 'block';

  document.getElementById('btn-login-nav').style.display = 'inline-block';
  document.getElementById('usuario-nav').style.display = 'none';

  limpiarMensajes();
}

function restaurarSesion() {
  const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual'));

  if (!usuarioActual) {
    return;
  }

  actualizarNavSegunSesion(usuarioActual);
}