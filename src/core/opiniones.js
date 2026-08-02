// ===========================
// OPINIONES
// ===========================
// Este módulo administra las opiniones de los clientes.
//
// Por el momento utiliza un arreglo en memoria con datos de prueba.
// Cuando la T05 (Reservas) esté integrada, se validará que el cliente
// tenga al menos una reserva registrada antes de permitir publicar
// una nueva opinión.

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
// Devuelve el arreglo completo de opiniones.

function obtenerOpiniones() {
  return OPINIONES;
}

// ===========================
// AGREGAR UNA OPINIÓN
// ===========================
// Recibe un objeto opinión y lo agrega al arreglo.
//
// opinion = {
//    usuarioId,
//    nombre,
//    comentario,
//    estrellas
// }

function agregarOpinion(opinion) {
  OPINIONES.push(opinion);
}

// ===========================
// VALIDAR SI UN CLIENTE PUEDE OPINAR
// ===========================
//
// TEMPORAL:
//
// Mientras la T05 no esté terminada,
// se devuelve true para permitir las pruebas.
//
// Luego esta función deberá consultar el
// arreglo de reservas y verificar que el
// usuario tenga al menos una reserva.

function clientePuedeOpinar(usuarioId) {
  return true;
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