const {
  obtenerOpiniones,
  agregarOpinion,
  validarOpinion,
  clientePuedeOpinar
} = require("../core/opiniones");

test("Obtener todas las opiniones", function () {
  expect(obtenerOpiniones().length).toBeGreaterThan(0);
});
test("Agregar una opinión al listado", function () {
  const cantidadInicial = obtenerOpiniones().length;
  agregarOpinion({ usuarioId: 99, nombre: "Juan Pérez", comentario: "Excelente hotel.", estrellas: 5 });
  expect(obtenerOpiniones().length).toBe(cantidadInicial + 1);
});
test("Validar una opinión con datos correctos", function () {
  const datos = { nombre: "Juan Pérez", comentario: "Muy buena atención.", estrellas: 5 };
  const resultado = validarOpinion(datos);
  expect(resultado.valido).toBe(true);
  expect(resultado.errores.length).toBe(0);
});
test("Detectar cuando falta el nombre", function () {
  const datos = { nombre: "", comentario: "Muy buena atención.", estrellas: 5 };
  const resultado = validarOpinion(datos);
  expect(resultado.valido).toBe(false);
  expect(resultado.errores).toContain("El nombre es obligatorio.");
});
test("Detectar cuando falta el comentario", function () {
  const datos = { nombre: "Juan", comentario: "", estrellas: 5 };
  const resultado = validarOpinion(datos);
  expect(resultado.valido).toBe(false);
  expect(resultado.errores).toContain("El comentario es obligatorio.");
});
test("No permitir una calificación mayor a cinco", function () {
  const datos = { nombre: "Juan", comentario: "Excelente", estrellas: 6 };
  const resultado = validarOpinion(datos);
  expect(resultado.valido).toBe(false);
  expect(resultado.errores).toContain("Seleccioná una calificación de 1 a 5 estrellas.");
});
test("validarOpinion rechaza un nombre compuesto solo por espacios", function () {
  const datos = { nombre: "   ", comentario: "Excelente", estrellas: 5 };
  expect(validarOpinion(datos).valido).toBe(false);
});
test("validarOpinion rechaza un comentario compuesto solo por espacios", function () {
  const datos = { nombre: "Juan", comentario: "     ", estrellas: 5 };
  expect(validarOpinion(datos).valido).toBe(false);
});
test("validarOpinion rechaza una calificación de cero estrellas", function () {
  const datos = { nombre: "Juan", comentario: "Bien", estrellas: 0 };
  expect(validarOpinion(datos).valido).toBe(false);
});
test("validarOpinion rechaza una calificación no numérica", function () {
  const datos = { nombre: "Juan", comentario: "Bien", estrellas: "cinco" };
  expect(validarOpinion(datos).valido).toBe(false);
});

describe("clientePuedeOpinar", function () {
  beforeEach(function () {
    const store = {};
    global.localStorage = {
      getItem: function (key) { return store.hasOwnProperty(key) ? store[key] : null; },
      setItem: function (key, value) { store[key] = String(value); },
      removeItem: function (key) { delete store[key]; }
    };
  });

  test("devuelve false si el cliente nunca reservó", function () {
    expect(clientePuedeOpinar("nadie@gmail.com")).toBe(false);
  });

  test("devuelve true si el cliente tiene al menos una reserva activa", function () {
    global.localStorage.setItem("reservas", JSON.stringify([
      { clienteEmail: "juan@gmail.com", codigo: "RES-001", estado: "Activa" }
    ]));
    expect(clientePuedeOpinar("juan@gmail.com")).toBe(true);
  });

  test("devuelve false si el cliente solo tiene reservas canceladas", function () {
    global.localStorage.setItem("reservas", JSON.stringify([
      { clienteEmail: "juan@gmail.com", codigo: "RES-002", estado: "Cancelada" }
    ]));
    expect(clientePuedeOpinar("juan@gmail.com")).toBe(false);
  });
});