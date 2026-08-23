# Hotel Las Gaviotas — Sistema de Gestión de Reservas

Prototipo web navegable para la gestión de reservas del hotel **Las Gaviotas**, desarrollado 100% del lado del cliente con HTML5, CSS3 y JavaScript Vanilla.

Permite a los huéspedes conocer el hotel, consultar habitaciones y disponibilidad, y solicitar una reserva online. A su vez, le brinda a la administradora del hotel un panel simple para gestionar las reservas recibidas sin necesidad de conocimientos técnicos.

El sistema no utiliza backend ni base de datos; trabaja con **LocalStorage** y datos precargados.

## Funcionalidades principales

- Visualización del hotel, sus servicios y comodidades
- Catálogo de tipos de habitaciones disponibles con precios
- Consulta de opiniones y comentarios de otros huéspedes
- Solicitud de reserva online
- Cálculo de disponibilidad según fechas y tipo de habitación
- Confirmación visual de la reserva realizada
- Panel de administrador con login
- Listado y gestión de las reservas recibidas
- Persistencia local con LocalStorage

## Reglas de negocio

- Reservas sujetas a la disponibilidad de habitaciones por fecha
- Distintos tipos de habitación, cada uno con su precio y comodidades asociadas
- Confirmación de la reserva únicamente tras validar los datos del huésped
- Gestión de reservas restringida al usuario administrador

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript Vanilla
- LocalStorage
- Jest para testing

## Estructura del proyecto

```
├── index.html          # Estructura principal
├── styles.css           # Estilos y diseño responsive
├── img/                  # Recursos gráficos
├── src/
│   ├── app.js            # Interacción con el DOM y persistencia
│   ├── core/              # Lógica del sistema y validaciones
│   │   ├── catalogo.js     # Gestión del catálogo de habitaciones/servicios
│   │   ├── opiniones.js    # Gestión de opiniones de huéspedes
│   │   ├── reservas.js     # Lógica de reservas y disponibilidad
│   │   └── usuarios.js     # Autenticación y gestión de administrador
│   └── __tests__/         # Suite de tests unitarios (Jest)
│       ├── app.test.js
│       ├── catalogo.test.js
│       ├── opiniones.test.js
│       ├── reservas.test.js
│       └── usuarios.test.js
├── coverage/             # Reporte de cobertura de tests
├── package.json
└── package-lock.json
```

## Cómo ejecutar

1. Clonar o descargar el proyecto
2. Abrir `index.html` en el navegador

> Recomendado: usar Live Server para trabajar con mayor comodidad.

## Testing

```bash
npm install
npm test
```

Los tests cubren la lógica de catálogo, opiniones, reservas y usuarios, ubicados en `src/__tests__/`.

## Acceso administrador

- **Usuario:** `admin`
- **Contraseña:** `hotel`

## Autores
- Ayelen Ferrer
- Catherine Mezquita
