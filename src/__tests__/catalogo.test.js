const {
  HABITACIONES,
  SERVICIOS
} = require("../core/catalogo");

test("El catálogo contiene habitaciones", function () {

  expect(HABITACIONES.length).toBeGreaterThan(0);

});

test("El catálogo contiene servicios", function () {

  expect(SERVICIOS.length).toBeGreaterThan(0);

});

test("Todas las habitaciones tienen un precio mayor que cero", function () {

  HABITACIONES.forEach(function(habitacion){

    expect(habitacion.precio).toBeGreaterThan(0);

  });

});

test("Todas las habitaciones tienen capacidad mayor que cero", function () {

  HABITACIONES.forEach(function(habitacion){

    expect(habitacion.capacidadMax).toBeGreaterThan(0);

  });

});

test("Existe la habitación Suite Junior", function () {

  const habitacion = HABITACIONES.find(function(h){

    return h.id === "suite-junior";

  });

  expect(habitacion).toBeDefined();

});

test("Existe el servicio WiFi", function () {

  const servicio = SERVICIOS.find(function(s){

    return s.id === "wifi";

  });

  expect(servicio).toBeDefined();

});

test("Todos los servicios tienen nombre", function () {

  SERVICIOS.forEach(function(servicio){

    expect(servicio.nombre).not.toBe("");

  });

});

//casos borde
test("todas las habitaciones tienen un id", function () {

  HABITACIONES.forEach(function (h) {
    expect(h.id).toBeTruthy();
  });

});

test("ningún servicio tiene costo negativo", function () {

  SERVICIOS.forEach(function (s) {
    expect(s.costo).toBeGreaterThanOrEqual(0);
  });

});

test("no hay ids repetidos entre las habitaciones", function () {
  const ids = HABITACIONES.map(function (h) { return h.id; });
  const idsUnicos = new Set(ids);
  expect(idsUnicos.size).toBe(ids.length);
});

test("todas las habitaciones tienen cantidadDisponible numérica y positiva", function () {
  HABITACIONES.forEach(function (h) {
    expect(typeof h.cantidadDisponible).toBe("number");
    expect(h.cantidadDisponible).toBeGreaterThan(0);
  });
});

test("no hay ids repetidos entre los servicios", function () {
  const ids = SERVICIOS.map(function (s) { return s.id; });
  const idsUnicos = new Set(ids);
  expect(idsUnicos.size).toBe(ids.length);
});