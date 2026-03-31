# Estructura y Presentacion del Proyecto RecargaCredencial

## 1. Nombre del proyecto
`RecargaCredencial`

Proyecto base orientado a la administracion de alumnos, credenciales, recargas y transacciones.
Sobre este proyecto se agrego un modulo nuevo para el Proyecto Final de Integracion de Sistemas.

## 2. Idea general del sistema
El sistema ahora tiene dos bloques principales:

### A. Modulo original del proyecto
Administra recursos locales:
- alumnos
- credenciales
- recargas
- transacciones

### B. Modulo nuevo del proyecto final
Integra informacion de APIs externas y la muestra en un tablero web.

Ese modulo nuevo permite consultar un pais y mostrar:
- informacion general
- clima
- referencia economica
- equipos de futbol

## 3. Estructura general del proyecto
La estructura respeta la arquitectura que ya tenia el proyecto.

### Paquetes principales en backend
- `controller`
- `service`
- `service/impl`
- `repository`
- `entity`
- `dto`
- `mapper`
- `config`
- `security`

### Recursos frontend
Dentro de:
- `src/main/resources/static`

Ahi estan:
- `index.html`
- `alumno.html`
- `credencial.html`
- `recarga.html`
- `transaccion.html`
- `integracion.html`
- `js/*`
- `css/main.css`

## 4. Estructura explicada por capas

### 4.1 Controller
Se encarga de exponer endpoints.

Ejemplos:
- `AlumnoController`
- `CrendencialController`
- `RecargaController`
- `TransaccionController`
- `CountryDashboardController`
- `SecurityController`

Funcion:
- recibir peticiones HTTP
- delegar la logica al servicio
- devolver la respuesta al frontend

### 4.2 Service
Define los contratos de negocio.

Ejemplos:
- `AlumnoService`
- `CredencialService`
- `RecargaService`
- `TransaccionService`
- `CountryDashboardService`

Funcion:
- declarar lo que cada modulo hace
- separar el contrato de la implementacion

### 4.3 Service Impl
Contiene la logica de negocio.

Ejemplos:
- `AlumnoServiceImpl`
- `CredencialServiceImpl`
- `RecargaServiceImpl`
- `TransaccionServiceImpl`
- `CountryDashboardServiceImpl`

Funcion:
- consultar repositorios locales
- consultar APIs externas
- validar reglas del negocio
- construir datos para respuesta

### 4.4 Repository
Se encarga del acceso a base de datos.

Ejemplos:
- `AlumnoRepository`
- `CredencialRepository`
- `RecargaRepository`
- `TransaccionRepository`

Funcion:
- operaciones CRUD sobre entidades locales

### 4.5 Entity
Representa las tablas o modelos persistentes.

Ejemplos:
- `Alumno`
- `Credencial`
- `Recarga`
- `Transaccion`
- `TipoOperacion`

Funcion:
- modelar la informacion almacenada en base de datos

### 4.6 DTO
Se usan para transportar datos entre capas o hacia el frontend.

Ejemplos locales:
- `AlumnoDTO`
- `CredencialDTO`
- `RecargaDTO`
- `TransaccionDTO`

Ejemplos del modulo de integracion:
- `CountryDashboardResponse`
- `CountrySummary`
- `WeatherSummary`
- `CurrencySummary`
- `FootballTeamSummary`
- `SecuritySummary`

Funcion:
- desacoplar entidades internas de la respuesta publica

### 4.7 Mapper
Se encarga de transformar modelos.

Ejemplos:
- `AlumnoMapper`
- `CredencialMapper`
- `RecargaMapper`
- `TransaccionMapper`
- `CountryDashboardMapper`

Funcion:
- convertir entidades a DTOs
- convertir DTOs a entidades
- convertir respuestas externas a objetos internos del sistema

### 4.8 Config
Aqui estan configuraciones generales.

Ejemplo:
- `WebConfig`

Funcion:
- configurar `RestClient.Builder`
- resolver CORS para `/api/**`

### 4.9 Security
Aqui esta la configuracion de autenticacion y autorizacion.

Ejemplo:
- `SecurityConfig`

Funcion:
- definir usuarios
- definir roles
- restringir acceso segun tipo de peticion

## 5. Modulo nuevo del proyecto final
Este fue el bloque agregado para cumplir con la materia.

### 5.1 Endpoint integrador
`GET /api/integracion/pais/{country}`

Este endpoint se encarga de consultar varias APIs externas y devolver una sola respuesta.

### 5.2 APIs que usa
- REST Countries
- Open-Meteo
- CoinGecko
- TheSportsDB

### 5.3 Flujo del modulo de integracion
1. el usuario escribe un pais en `integracion.html`
2. el frontend llama a `/api/integracion/pais/{country}`
3. `CountryDashboardController` recibe la peticion
4. `CountryDashboardServiceImpl` consulta las APIs externas
5. `CountryDashboardMapper` transforma y arma la respuesta
6. el frontend renderiza el tablero

## 6. Seguridad del proyecto
Se agrego Spring Security sobre los recursos locales.

### Usuarios
- `adminrecarga / Admin123!`
- `consulta / Consulta123!`

### Tipos de usuario
- `Administrador`
- `Estandar`

### Regla de permisos
#### Administrador
Puede:
- consultar
- agregar
- editar
- eliminar

#### Estandar
Puede:
- consultar solamente

### Sobre que recursos aplica
- alumno
- credencial
- recarga
- transaccion

### Comportamiento en frontend
En la parte superior derecha se muestra:
- usuario autenticado
- tipo de usuario

Si un usuario estandar intenta:
- agregar
- editar
- eliminar

el sistema muestra un mensaje como:
- `Usuario sin acceso para agregar.`
- `Usuario sin acceso para editar.`
- `Usuario sin acceso para eliminar.`

## 7. Frontend del proyecto
El frontend esta dentro del mismo proyecto Spring Boot.

### Paginas principales
- `index.html`: menu principal
- `alumno.html`: administracion de alumnos
- `credencial.html`: administracion de credenciales
- `recarga.html`: administracion de recargas
- `transaccion.html`: administracion de transacciones
- `integracion.html`: tablero del proyecto final

### JavaScript
En `static/js` se maneja la logica de consumo de endpoints.

Ejemplos:
- `alumno.js`
- `credencial.js`
- `recarga.js`
- `transaccion.js`
- `integracion.js`
- `security-ui.js`
- `permission-guards.js`

### CSS
Todo se centraliza en:
- `static/css/main.css`

## 8. Base de datos
El proyecto sigue usando MySQL para los recursos locales.

Configuracion en:
- `application.properties`

Tablas o entidades relacionadas:
- alumno
- credencial
- recarga
- transaccion

## 9. Dependencias importantes del proyecto
En `pom.xml` se usan dependencias como:
- Spring Boot Web MVC
- Spring Data JPA
- MySQL Connector
- MapStruct
- Spring Security
- Jackson Databind

## 10. Como explicarlo en la presentacion

### Diapositiva 1. Portada
- nombre del proyecto
- integrantes
- materia

### Diapositiva 2. Problema que resuelve
- administrar recursos de credencial
- integrar informacion externa en un solo tablero
- aplicar seguridad sobre recursos locales

### Diapositiva 3. Arquitectura
Mostrar las capas:
- controller
- service
- service impl
- repository
- entity
- dto
- mapper
- config
- security

### Diapositiva 4. APIs externas
Mencionar:
- REST Countries
- Open-Meteo
- CoinGecko
- TheSportsDB

Explicar:
- pagina principal
- ruta consultada
- datos recibidos

### Diapositiva 5. Backend del modulo nuevo
Mostrar:
- `CountryDashboardController`
- `CountryDashboardServiceImpl`
- `CountryDashboardMapper`
- `CountryDashboardResponse`

Explicar donde:
- se consultan APIs
- se transforman datos
- se arma la respuesta final

### Diapositiva 6. Frontend del modulo nuevo
Mostrar `integracion.html` funcionando.

Hacer 3 consultas:
- Mexico
- Argentina
- Spain

### Diapositiva 7. Seguridad
Mostrar login con:
- `adminrecarga`
- `consulta`

Demostrar:
- el administrador si puede agregar, editar y eliminar
- el estandar solo puede leer

### Diapositiva 8. CORS
Explicar:
- el frontend no llama directo a las APIs externas
- el backend centraliza las consultas
- eso evita el problema de CORS

### Diapositiva 9. Conclusiones
- se reutilizo la estructura del proyecto original
- se agrego integracion externa
- se agrego seguridad
- se mantuvo coherencia con el diseño del sistema

## 11. Resumen para decirlo rapido en exposicion
"Nuestro proyecto se llama RecargaCredencial. Ya contaba con entidades locales como alumno, credencial, recarga y transaccion. Sobre esa estructura agregamos un modulo nuevo de integracion que consulta cuatro APIs externas: REST Countries, Open-Meteo, CoinGecko y TheSportsDB. El backend centraliza esas consultas en un endpoint propio y el frontend muestra los resultados en un tablero. Tambien agregamos Spring Security con dos usuarios: administrador y estandar. El administrador puede consultar y modificar recursos locales, mientras que el estandar solo puede consultar. De esta forma cumplimos con integracion de APIs, arquitectura por capas, mappers, frontend funcional, CORS y seguridad." 
