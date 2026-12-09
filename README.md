<div align="center">

# ⚖️ Notaría Digital

### Sistema integral de gestión notarial

*Trámites, expedientes, documentos y pagos en una sola plataforma moderna.*

<br/>

![Laravel](https://img.shields.io/badge/Laravel-10-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Inertia](https://img.shields.io/badge/Inertia.js-1.0-9553E9?style=for-the-badge&logo=inertia&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-4-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.1+-777BB4?style=for-the-badge&logo=php&logoColor=white)

</div>

---

## 📌 Acerca del proyecto

**Notaría Digital** es una plataforma web pensada para modernizar la operación diaria de una notaría pública. Centraliza el ciclo de vida de los trámites notariales —desde la apertura del expediente hasta el pago y el envío al Registro Público— ofreciendo a clientes y personal una experiencia clara, rápida y segura.

> 🎯 **Objetivo:** reducir el papeleo, agilizar la atención al cliente y dar trazabilidad completa a cada trámite.

---

## ✨ Funcionalidades

| Módulo | Descripción |
|---|---|
| 🏠 **Bienvenida** | Portada informativa de la notaría con accesos rápidos a los servicios. |
| ⚡ **Inicio Rápido** | Panel con atajos a: agendar cita, clientes registrados, consultar documentos, registrar escritura, trámites pendientes y configuración. |
| 💳 **Mis Pagos** | Historial de pagos, pagos pendientes y pasarela de pago con múltiples métodos (ver abajo). |
| 📊 **Reportes Generales** | Estado de cuenta, archivos adjuntos, métodos de pago y notificaciones. |
| 📁 **Carga de Archivos** | Subida de documentos (PDF, Word, imágenes · máx. 20 MB) al almacenamiento público. |
| 🛡️ **Roles y Accesos** | CRUD de roles para controlar qué puede hacer cada usuario. |
| 🔐 **Autenticación** | Registro, inicio de sesión, recuperación de contraseña, verificación de correo y perfil de usuario. |

### 💳 Pasarela de pagos

El módulo **Mis Pagos** exige sesión iniciada: si un invitado intenta entrar, se muestra una ventana de **acceso restringido** que lo dirige a iniciar sesión o registrarse.

Ya autenticado, el usuario puede pagar una o varias facturas con cuatro métodos:

- 🏪 **Tienda departamental o banco** — OXXO, 7‑Eleven, Farmacias del Ahorro, Walmart, BBVA, Citibanamex, Santander y Banorte. Genera ficha con **número de referencia, convenio, CLABE, vigencia y código de barras**, lista para **imprimir**.
- 💳 **Tarjeta de crédito** — tarjeta **3D animada** que muestra en vivo el número y vencimiento conforme se escriben, detecta la marca (Visa / Mastercard / Amex), gira al reverso al capturar el **CVV, que siempre se muestra con asteriscos**, y ofrece **meses sin intereses**.
- 🏧 **Tarjeta de débito** — misma experiencia interactiva con diseño propio.
- 🅿️ **PayPal** — flujo de checkout estilo PayPal: inicio de sesión, selección de fondos, autorización y confirmación con ID de transacción.

Cada pago completado se refleja al instante en el **Historial de Pagos**, con comprobante consultable.

---

## 🗂️ Modelo de datos

Las migraciones contemplan el flujo completo de un trámite notarial:

```mermaid
erDiagram
    USERS ||--o{ ROLE_USER : tiene
    ROLES ||--o{ ROLE_USER : asigna
    DEPARTAMENTOS ||--o{ EXPEDIENTES : gestiona
    ESTADOS_TRAMITE ||--o{ EXPEDIENTES : clasifica
    EXPEDIENTES ||--o{ DOCUMENTOS_EXPEDIENTE : requiere
    DOCUMENTOS ||--o{ DOCUMENTOS_EXPEDIENTE : es
    EXPEDIENTES ||--o{ AUTORIZACIONES : recibe
    EXPEDIENTES ||--o{ RECHAZOS : puede_tener
    EXPEDIENTES ||--o{ AUDITORIA_EXPEDIENTES : registra
    EXPEDIENTES ||--o{ ENVIO_REGISTRO_PUBLICO : envia
    USERS ||--o{ NOTIFICACIONES : recibe
    USERS ||--o{ AUTORIZACIONES : autoriza
    USERS ||--o{ RECHAZOS : rechaza
```

| Tabla | Propósito |
|---|---|
| `expedientes` | Trámite de un cliente: departamento, estado, observaciones y si está completado. |
| `documentos` / `documentos_expediente` | Catálogo de documentos y control de cuáles ya fueron entregados. |
| `autorizaciones` / `rechazos` | Flujo de aprobación o rechazo con motivo y responsable. |
| `auditoria_expedientes` | Bitácora de cada cambio realizado sobre un expediente. |
| `envio_registro_publico` | Seguimiento del envío al Registro Público (Enviado · Autorizado · Rechazado). |
| `notificaciones` | Avisos para los usuarios, con estado de lectura. |
| `roles` / `role_user` | Control de acceso basado en roles. |
| `archivos` | Archivos subidos por los usuarios. |

---

## 🛠️ Stack tecnológico

- **Backend:** Laravel 10 · PHP 8.1+ · Sanctum · Breeze
- **Frontend:** React 18 · Inertia.js · Tailwind CSS · Headless UI
- **Rutas en JS:** Ziggy
- **Build:** Vite
- **Base de datos:** SQLite (desarrollo) o MySQL / MariaDB
- **Contenedores:** Docker (opcional)

---

## 🚀 Instalación

### Requisitos

- PHP **8.1** o superior (con `pdo_sqlite` o `pdo_mysql`)
- Composer **2**
- Node.js **18+** y npm

### Pasos

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd ProjectNotaria

# 2. Instalar dependencias
composer install
npm install

# 3. Configurar entorno
cp .env.example .env
php artisan key:generate

# 4. Base de datos (SQLite por defecto)
#    En .env:  DB_CONNECTION=sqlite
#    Crear el archivo vacío database/database.sqlite
php artisan migrate

# 5. Enlazar almacenamiento público (para archivos subidos)
php artisan storage:link

# 6. Compilar assets
npm run build
```

> 💡 **Windows / PowerShell:** si `npm` está bloqueado por la política de ejecución, usa `npm.cmd` en su lugar (por ejemplo `npm.cmd run dev`).

### Usar MySQL en lugar de SQLite

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=notaria
DB_USERNAME=root
DB_PASSWORD=
```

Crea la base de datos `notaria` y ejecuta `php artisan migrate`.

---

## ▶️ Ejecución

```bash
# Servidor de Laravel
php artisan serve

# (Opcional, en otra terminal) recarga en caliente del frontend
npm run dev
```

Abre 👉 **http://127.0.0.1:8000**

### 🐳 Con Docker

```bash
docker compose up --build
```

La app queda disponible en **http://localhost:8000**.

---

## 🧭 Rutas principales

| Ruta | Acceso | Descripción |
|---|---|---|
| `/` | Público | Bienvenida |
| `/inicio-rapido` | Público | Panel de accesos rápidos |
| `/pagos` | 🔐 Requiere sesión | Historial, pendientes y pasarela de pago |
| `/reportes` | Público | Reportes generales |
| `/subir-archivos` | Público | Carga de documentos |
| `/roles/access` | Público | Acceso a gestión de roles |
| `/roles` | 🔐 Autenticado y verificado | CRUD de roles |
| `/dashboard` | 🔐 Autenticado y verificado | Panel del usuario |
| `/login` · `/register` | Invitados | Autenticación |
| `/profile` | 🔐 Autenticado | Perfil de usuario |

---

## 📂 Estructura del proyecto

```
ProjectNotaria/
├── app/
│   ├── Http/Controllers/      # Controladores (Archivos, Roles, Perfil, Auth)
│   └── Models/                # Expediente, Documento, Autorizacion, Rechazo, Role…
├── database/
│   └── migrations/            # Esquema completo del flujo notarial
├── resources/
│   ├── css/app.css            # Tailwind + animaciones 3D y estilos de impresión
│   └── js/
│       ├── Components/
│       │   └── Pagos/         # PaymentModal, InteractiveCard, BankStoreReceipt, PayPalCheckout
│       ├── Layouts/           # AuthenticatedLayout, GuestLayout
│       └── Pages/             # Bienvenida, Pagos, Reportes, InicioRapido, Roles, Auth…
├── routes/
│   ├── web.php                # Rutas de la aplicación
│   └── auth.php               # Rutas de autenticación
└── docker/                    # Dockerfile
```

---

## 🧪 Pruebas

```bash
php artisan test
```

Las pruebas usan SQLite en memoria, por lo que **no afectan tu base de datos de desarrollo**.

---

## 🗺️ Roadmap

- [x] Autenticación completa (registro, login, recuperación de contraseña)
- [x] Gestión de roles
- [x] Carga de archivos
- [x] Interfaz de pagos con 4 métodos y control de acceso
- [ ] Persistir pagos e historial en base de datos (migraciones `pagos` / `facturas`)
- [ ] Integración real con pasarelas (Stripe / Conekta / OpenPay / PayPal SDK)
- [ ] Módulo de expedientes con flujo de autorización y rechazo
- [ ] Seguimiento de envíos al Registro Público
- [ ] Agenda de citas con recordatorios
- [ ] Notificaciones en tiempo real
- [ ] Reportes exportables (PDF / Excel)
- [ ] Asignación de permisos por rol a cada módulo

---

## 🔒 Seguridad

- Protección **CSRF** en todos los formularios.
- Contraseñas cifradas con **bcrypt**.
- Rutas sensibles protegidas con middleware `auth`.
- El CVV nunca se muestra en claro en la interfaz.
- ⚠️ Los métodos de pago actualmente operan en **modo simulado**: no se procesan cargos reales ni se almacenan datos de tarjetas. Antes de producción deben integrarse con un proveedor certificado **PCI‑DSS**.

---

## 🤝 Contribuir

1. Haz un *fork* del proyecto.
2. Crea una rama: `git checkout -b feature/nueva-funcionalidad`
3. Haz *commit*: `git commit -m "feat: agrega nueva funcionalidad"`
4. Sube la rama: `git push origin feature/nueva-funcionalidad`
5. Abre un **Pull Request**.

---

## 📄 Licencia

Distribuido bajo la licencia **MIT**.

<div align="center">

<br/>

**⚖️ Notaría Digital** — *Certeza jurídica, ahora en digital.*

</div>
