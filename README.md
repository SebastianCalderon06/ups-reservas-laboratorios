
# Sistema de Gestión de Reservas de Laboratorios - UPS

## Información del proyecto

- Universidad: Universidad Politécnica Salesiana
- Carrera: Computación
- Asignatura: Programación y Plataformas Web
- Estudiante: Sebastián Andrés Calderón Maldonado
- Docente: Ing. Cristian Timbi Sisalima

## Descripción

Aplicación web desarrollada para gestionar las reservas de laboratorios, puestos y equipos de la Universidad Politécnica Salesiana.

El sistema permite administrar laboratorios, controlar horarios, gestionar reservas, reportar incidencias, recibir notificaciones y consultar reportes administrativos.

La aplicación cuenta con tres roles diferenciados: Administrador, Docente y Estudiante.

## Objetivo

Desarrollar una aplicación web que facilite la gestión de los recursos de los laboratorios universitarios, evitando conflictos de horarios y permitiendo controlar la disponibilidad de los equipos.

## Tecnologías utilizadas

- React: desarrollo de interfaces.
- Vite: entorno de desarrollo.
- JavaScript: lógica de la aplicación.
- Tailwind CSS: diseño de interfaces responsive.
- IndexedDB: almacenamiento local.
- Dexie.js: acceso y gestión de la base de datos.
- bcryptjs: hash de contraseñas.
- React Router: navegación y protección de rutas.
- Lucide React: iconos.
- Figma: prototipo navegable.
- Draw.io: diagrama entidad-relación.
- Git y GitHub: control de versiones.
- GitHub Projects: gestión de tareas mediante Kanban.

## Arquitectura

El proyecto utiliza la Opción B, correspondiente a una aplicación web con persistencia local en el navegador.

La arquitectura separa las interfaces, la lógica de negocio y el acceso a los datos mediante componentes, repositorios, servicios y hooks.

No requiere un servidor backend ni un motor de base de datos externo.

## Requisitos previos

- Node.js compatible con la versión de Vite del proyecto.
- npm.
- Git.
- Navegador web moderno.

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/SebastianCalderon06/ups-reservas-laboratorios.git
```

### 2. Ingresar al proyecto

```bash
cd ups-reservas-laboratorios
```

### 3. Instalar las dependencias

```bash
npm install
```

### 4. Ejecutar la aplicación

```bash
npm run dev
```

### 5. Abrir la aplicación

Ingresar desde el navegador a la dirección indicada por Vite en la terminal.

Generalmente:

http://localhost:5173

## Base de datos

La aplicación utiliza IndexedDB mediante la biblioteca Dexie.js.

La base de datos se denomina UPS_ReservasLaboratoriosDB.

Su estructura se encuentra definida en:

src/db/db.js

La creación de la base de datos y la carga de los datos semilla se realizan automáticamente al iniciar la aplicación cuando la base se encuentra vacía.

No es necesario ejecutar scripts SQL ni instalar servicios adicionales.

### Entidades

- usuarios
- laboratorios
- equipos
- horarios_bloqueos
- reservas
- incidencias
- notificaciones

### Diagrama entidad-relación

![Diagrama entidad-relación](docs/DER_Reservas_Laboratorios.png)

Las relaciones entre entidades se gestionan mediante la lógica de la aplicación, debido a que IndexedDB no implementa restricciones de claves foráneas como una base de datos relacional.

## Usuarios de prueba

Todos los usuarios de demostración utilizan la contraseña:

123456

| Rol | Correo |
| --- | --- |
| Administrador | admin@ups.edu.ec |
| Docente | ctimbi@ups.edu.ec |
| Docente | mperez@ups.edu.ec |
| Estudiante | scalderon@est.ups.edu.ec |
| Estudiante | mmolina@est.ups.edu.ec |

Estas credenciales son exclusivamente para pruebas y demostración.

## Funcionalidades

### Administrador

- Gestión de laboratorios.
- Gestión de equipos.
- Gestión de usuarios.
- Configuración de horarios y bloqueos.
- Consulta del calendario semanal.
- Aprobación y rechazo de solicitudes.
- Gestión de incidencias.
- Actualización del estado de equipos.
- Consulta de notificaciones.
- Reportes de ocupación de laboratorios.
- Reportes de equipos con incidencias.

### Docente

- Solicitud de reservas de laboratorios completos.
- Consulta del historial de reservas.
- Cancelación de reservas antes de su inicio.
- Consulta del calendario semanal.
- Reporte de incidencias.
- Consulta de notificaciones.

### Estudiante

- Reserva de puestos y equipos.
- Confirmación automática según disponibilidad.
- Consulta del historial de reservas.
- Cancelación de reservas antes de su inicio.
- Consulta del calendario semanal.
- Reporte de incidencias.
- Consulta de notificaciones.

## Validaciones del sistema

- Control de acceso según el rol.
- Validación de disponibilidad de laboratorios.
- Control de capacidad.
- Prevención de solapamiento de reservas.
- Restricción de reservas en fechas pasadas.
- Validación de franjas horarias.
- Restricción de reservas en horarios bloqueados.
- Restricción de reservas de equipos dañados o en reparación.
- Cancelación únicamente antes del inicio de la reserva.

## Estados de las reservas

- PENDIENTE
- APROBADA
- RECHAZADA
- CANCELADA
- FINALIZADA

Las reservas aprobadas cambian automáticamente a FINALIZADA cuando termina su horario y la aplicación ejecuta la comprobación correspondiente.

## Estados de los equipos

- OPERATIVO
- DANADO
- EN_REPARACION

## Estados de las incidencias

- ABIERTA
- EN_PROCESO
- RESUELTA

## Estructura del proyecto

ups-reservas-laboratorios/
- docs/ : documentación y diagrama entidad-relación.
- src/components/ : componentes de interfaz.
- src/context/ : contexto de autenticación.
- src/db/ : configuración de la base de datos y datos semilla.
- src/hooks/ : hooks personalizados.
- src/pages/ : pantallas de la aplicación.
- src/repositories/ : acceso a los datos.
- src/services/ : servicios y lógica de negocio.
- src/App.jsx : configuración principal y rutas.
- README.md : documentación del proyecto.
- package.json : dependencias y scripts.

## Seguridad

Las contraseñas se almacenan utilizando hashes generados con bcryptjs.

Las rutas se encuentran protegidas mediante autenticación y validación de roles.

Al tratarse de una aplicación académica con almacenamiento local, estos mecanismos no sustituyen la seguridad de una arquitectura de producción con servidor backend.

## Diseño de interfaz

La aplicación presenta interfaces diferenciadas para cada rol y un diseño adaptable a diferentes tamaños de pantalla.

El prototipo de Figma contiene 20 pantallas navegables correspondientes a los módulos del sistema.

Enlace al prototipo:

https://www.figma.com/design/B3PUmLW59IrMTPn2YtCgjV/UPS---Sistema-de-Reservas-de-Laboratorios?node-id=0-1&t=ZbxXqIsbZotTR0e7-1

## Gestión del proyecto

El desarrollo se organizó mediante GitHub Projects utilizando un tablero Kanban con las columnas:

- To Do
- In Progress
- Done

Las funcionalidades se distribuyeron en issues y se registraron los avances mediante commits en GitHub.

Enlace al tablero:

https://github.com/SebastianCalderon06/ups-reservas-laboratorios

## Consideraciones

- La información se almacena localmente en el navegador.
- Los datos no se sincronizan entre diferentes navegadores o dispositivos.
- La eliminación de los datos del sitio puede reiniciar la información almacenada.
- Los procesos automáticos se ejecutan mientras la aplicación está activa y al volver a iniciarla.
- Los reportes representan la ocupación según las reservas registradas, no la asistencia física real.

## Autor

Sebastián Andrés Calderón Maldonado

Universidad Politécnica Salesiana

Proyecto académico de Programación y Plataformas Web.
