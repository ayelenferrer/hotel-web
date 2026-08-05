const {
  obtenerOpiniones,
  agregarOpinion,
  validarOpinion
} = require("../core/opiniones");

test("Obtener todas las opiniones", function () {

  expect(obtenerOpiniones().length).toBeGreaterThan(0);

});

test("Agregar una opinión al listado", function () {

  const cantidadInicial = obtenerOpiniones().length;

  agregarOpinion({
    usuarioId: 99,
    nombre: "Juan Pérez",
    comentario: "Excelente hotel.",
    estrellas: 5
  });

  expect(obtenerOpiniones().length).toBe(cantidadInicial + 1);

});

test("Validar una opinión con datos correctos", function () {

  const datos = {
    nombre: "Juan Pérez",
    comentario: "Muy buena atención.",
    estrellas: 5
  };

  const resultado = validarOpinion(datos);

  expect(resultado.valido).toBe(true);
  expect(resultado.errores.length).toBe(0);

});

test("Detectar cuando falta el nombre", function () {

  const datos = {
    nombre: "",
    comentario: "Muy buena atención.",
    estrellas: 5
  };

  const resultado = validarOpinion(datos);

  expect(resultado.valido).toBe(false);
  expect(resultado.errores).toContain("El nombre es obligatorio.");

});

test("Detectar cuando falta el comentario", function () {

  const datos = {
    nombre: "Juan",
    comentario: "",
    estrellas: 5
  };

  const resultado = validarOpinion(datos);

  expect(resultado.valido).toBe(false);
  expect(resultado.errores).toContain("El comentario es obligatorio.");

});

test("No permitir una calificación mayor a cinco", function () {

  const datos = {
    nombre: "Juan",
    comentario: "Excelente",
    estrellas: 6
  };

  const resultado = validarOpinion(datos);

  expect(resultado.valido).toBe(false);
  expect(resultado.errores).toContain("Seleccioná una calificación de 1 a 5 estrellas.");

});

//casos borde

test("validarOpinion rechaza un nombre compuesto solo por espacios", function () {

  const datos = {
    nombre: "   ",
    comentario: "Excelente",
    estrellas: 5
  };

  expect(validarOpinion(datos).valido).toBe(false);

});

test("validarOpinion rechaza un comentario compuesto solo por espacios", function () {

  const datos = {
    nombre: "Juan",
    comentario: "     ",
    estrellas: 5
  };

  expect(validarOpinion(datos).valido).toBe(false);

});

