const ADMIN_USUARIO = 'admin';
const ADMIN_PASSWORD = 'hotel';

function esCredencialAdmin(usuario, password) {
  const usuarioNormalizado = String(usuario || '').trim().toLowerCase();
  const passwordNormalizada = String(password || '').trim();
  return (usuarioNormalizado === ADMIN_USUARIO && passwordNormalizada === ADMIN_PASSWORD);
}

function validarDatosRegistro(datos) {
  const errores = [];

  if (!datos.nombre || datos.nombre.trim() === '') {
    errores.push('El nombre es obligatorio.');
  }

  if (!datos.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) {
    errores.push('Ingresá un correo válido.');
  }

  if (
    datos.edad === '' ||
    datos.edad === null ||
    isNaN(datos.edad) ||
    Number(datos.edad) < 0
  ) {
    errores.push('Ingresá una edad válida.');
  }

  if (!datos.telefono || datos.telefono.trim() === '') {
    errores.push('El teléfono es obligatorio.');
  }

  if (!datos.password || datos.password.trim() === '') {
    errores.push('La contraseña es obligatoria.');
  }

  return {
    valido: errores.length === 0,
    errores: errores
  };
}

// ===========================
// CLIENTES
// ===========================

function buscarClientePorEmail(email, clientes) {
  return clientes.some(function (cliente) {
    return cliente.email.toLowerCase() === email.toLowerCase();
  });
}

function iniciarSesionCliente(email, password, clientes) {

  const cliente = clientes.find(function (c) {
    return c.email.toLowerCase() === email.toLowerCase();
  });

  if (!cliente) {
    return {
      ok: false,
      cliente: null
    };
  }

  if (cliente.password !== password) {
    return {
      ok: false,
      cliente: null
    };
  }

  return {
    ok: true,
    cliente: cliente
  };
}
/*
  Este bloque SOLO se ejecuta en Jest (Node).
  En el navegador se ignora.
*/
if (typeof module !== "undefined") {
  module.exports = {
    esCredencialAdmin,
    validarDatosRegistro,
    buscarClientePorEmail,
    iniciarSesionCliente
  };
}