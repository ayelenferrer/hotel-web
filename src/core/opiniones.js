if (typeof require !== 'undefined' && typeof obtenerReservasDeCliente === 'undefined') {
  var { obtenerReservasDeCliente } = require('./reservas');
}
// ===========================
// OPINIONES
// ===========================
// Este módulo administra las opiniones de los clientes.
//
// Por el momento utiliza un arreglo en memoria con datos de prueba.
// La validación de "el cliente tiene al menos una reserva registrada"
// se apoya en T05 (obtenerReservasDeCliente).

// ===========================
// ARRAY DE OPINIONES
// ===========================

const OPINIONES = [
  {
    usuarioId: 1,
    nombre: "Ana López",
    comentario: "Excelente atención y muy buena ubicación. Volvería sin dudarlo.",
    estrellas: 5
  },
  {
    usuarioId: 2,
    nombre: "Martín Pereira",
    comentario: "Ideal para viajes de trabajo. WiFi impecable y escritorio cómodo.",
    estrellas: 5
  },
  {
    usuarioId: 3,
    nombre: "Lucía Fernández",
    comentario: "Muy cómoda la habitación Business, todo limpio y bien atendido.",
    estrellas: 4
  },
  {
    usuarioId: 4,
    nombre: "Carlos Sosa",
    comentario: "El desayuno buffet es excelente y el traslado al aeropuerto salió puntual.",
    estrellas: 5
  }
];

// ===========================
// OBTENER TODAS LAS OPINIONES
// ===========================

function obtenerOpiniones() {
  return OPINIONES;
}

// ===========================
// AGREGAR UNA OPINIÓN
// ===========================
// opinion = { usuarioId, nombre, comentario, estrellas }

function agregarOpinion(opinion) {
  OPINIONES.push(opinion);
}

// ===========================
// VALIDAR SI UN CLIENTE PUEDE OPINAR
// ===========================

function clientePuedeOpinar(email) {
  if (!email) {
    return false;
  }

  const reservasCliente =
    obtenerReservasDeCliente(email);

  return reservasCliente.some(function (reserva) {
    return reserva.estado === 'Activa';
  });
}

// ===========================
// VALIDAR DATOS DE LA OPINIÓN
// ===========================

function validarOpinion(datos) {
  const errores = [];

  if (!datos.nombre || datos.nombre.trim() === '') {
    errores.push('El nombre es obligatorio.');
  }

  if (!datos.comentario || datos.comentario.trim() === '') {
    errores.push('El comentario es obligatorio.');
  }

  if (
    !datos.estrellas ||
    isNaN(datos.estrellas) ||
    Number(datos.estrellas) < 1 ||
    Number(datos.estrellas) > 5
  ) {
    errores.push('Seleccioná una calificación de 1 a 5 estrellas.');
  }

  return {
    valido: errores.length === 0,
    errores: errores
  };
}
/*
  Este bloque SOLO se ejecuta en Jest (Node).
  En el navegador se ignora.
*/
if (typeof module !== "undefined") {
  module.exports = {
    obtenerOpiniones,
    agregarOpinion,
    clientePuedeOpinar,
    validarOpinion
  };
}