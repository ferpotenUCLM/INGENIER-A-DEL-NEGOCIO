# Caso práctico INEG — Admisión a Máster Universitario
Guía paso a paso para Bizagi Modeler 4.3 y Bizagi Studio 11.2

> Los puntos marcados con ⚠️ dependen de cómo tu versión exacta muestre los menús. Si algo no coincide, busca la opción equivalente o pídeme que lo revise contigo en pantalla.

---

## 0. Cobertura de requisitos (guía `ineg_cp_trabajo.pdf`)

| Requisito | Dónde se cumple |
|---|---|
| a) 2 lanes | 4 lanes: Estudiante, OAA, ORA, CAP |
| b) 2 tareas de usuario | 6: Cumplimentar solicitud, Subsanar documentación, Revisar completitud, Verificar inglés, Evaluar equivalencia (en el subproceso), Resolver admisión CAP |
| c) Tarea manual | *Enviar documentación firmada por correo postal* y *Enviar carta oficial de admisión* |
| d) Tarea de servicio | *Consultar registro de universidades* (servicio web REST real) |
| e) Tarea de script | *Enviar email con la resolución* (SMTP real) |
| f) 3 tipos de gateway | Exclusivo (¿Completo?, ¿Cumple requisitos?, ¿Admitido?), Paralelo (validaciones ORA + inglés), Inclusivo (canales de notificación) |
| **g) Subproceso (opcional)** | *Evaluar título de acceso* (lane ORA) |
| **h) Colaboración con pool caja negra (opcional)** | Pool *Registro externo de universidades* con 2 flujos de mensaje |
| Implementación a) Expresión de salida de gateway | ¿Cumple requisitos? y los demás gateways |
| Implementación a) Acción de actividad con cálculo | Cálculo de *InglesValido*, *UniversidadVerificada* y *Puntuacion* (baremo) |
| Implementación b) Organigrama con jerarquía | Cargos con jefe (apartado 4) |
| Implementación c) Criterio de reparto | *Revisar completitud*: reparto por carga de trabajo |
| Implementación d) Servicio web real | API REST de universidades (apartado 5.1) |
| Implementación e) Script con SMTP real | `CHelper.sendEmail` vía Gmail o el relay de la UCLM (apartado 5.2) |
| **Implementación f) Tarea manual completada por email (opcional)** | *Enviar documentación firmada…* (apartado 5.3) |
| Extra | Evento temporizador de borde (plazo de 10 días para subsanar) y 4 eventos de fin distintos |

---

## 1. Bizagi Modeler → archivo .bpm (entregable E2)

1. Abre Bizagi Modeler y crea un modelo en blanco.
2. Importa `AdmisionPosgrado.bpmn` desde **Archivo → Importar → BPMN 2.0** ⚠️.
3. Comprueba después de importar:
   - Aparecen las 4 lanes y el pool caja negra *Registro externo de universidades* debajo.
   - Haz doble clic en el subproceso **Evaluar título de acceso**: dentro debe haber *Inicio → Consultar registro de universidades → Evaluar equivalencia del título → Fin*. Si viene vacío, dibuja esas 4 piezas (2 minutos).
   - Los iconos de tipo de tarea son correctos: usuario (persona), manual (mano), servicio (engranajes), script (pergamino).
   - El temporizador está pegado al borde de *Subsanar documentación*.
   - Los dos flujos de mensaje (línea discontinua) unen el subproceso y el pool externo.
4. Ajusta lo que quieras y guarda como **`AdmisionPosgrado.bpm`**. Ese archivo es el entregable **E2**.
5. Exporta una imagen PNG del diagrama para el informe (Archivo → Exportar → Imagen).

## 2. Bizagi Studio: crear el proyecto

1. Crea un proyecto nuevo, por ejemplo **AdmisionMaster**.
2. En *Modelar proceso*, importa el `.bpm` de Modeler ⚠️.
3. Comprueba que el diagrama llegó completo. Studio sigue el asistente de 6 pasos de las prácticas: Modelo de datos, Formas, Reglas de negocio, Participantes, Integración y Ejecución.

---

## 3. Modelo de datos

### Entidad de proceso (maestra): `SolicitudAdmision`

| Atributo | Tipo | Se rellena en |
|---|---|---|
| FechaSolicitud | Fecha | Cumplimentar (por defecto, hoy) |
| Nombre, Apellidos, DNI | Texto | Cumplimentar |
| Email | Texto | Cumplimentar |
| Programa | → `P_Programa` | Cumplimentar |
| TituloAcceso | Texto | Cumplimentar |
| UniversidadOrigen | Texto | Cumplimentar |
| PaisTitulo | Texto (en inglés, p. ej. "Spain") | Cumplimentar |
| NotaMedia | Decimal (0–10) | Cumplimentar |
| ExperienciaAnios | Entero | Cumplimentar |
| NivelIngles | → `P_NivelMCER` | Cumplimentar |
| CodigoCertificado | Texto | Cumplimentar |
| DocumentacionCompleta | Booleano | Revisar completitud |
| Deficiencias | Texto largo | Revisar completitud |
| Universidades | Colección → `UniversidadEncontrada` | Tarea de servicio |
| UniversidadVerificada | Booleano | Acción (calculado) |
| EquivalenciaFavorable | Booleano | Evaluar equivalencia |
| InformeORA | Texto largo | Evaluar equivalencia |
| CertificadoAutentico | Booleano | Verificar inglés |
| InglesValido | Booleano | Acción (calculado) |
| Puntuacion | Decimal | Acción (calculado) |
| Admitido | Booleano | Resolver CAP |
| MotivoResolucion | Texto largo | Resolver CAP o script |
| FechaResolucion | Fecha | Acción |
| EmailEnviado | Booleano | Script |
| CartaEnviada | Booleano | Enviar carta |

### Entidades paramétricas (con valores precargados)

- **`P_Programa`** (Codigo, Nombre, Plazas, NotaMinima). Ejemplos:
  - MUII: Máster en Ingeniería Informática, 40 plazas, nota mínima 6
  - MCIB: Máster en Ciberseguridad, 25 plazas, nota mínima 6,5
  - MCD: Máster en Ciencia de Datos, 30 plazas, nota mínima 6
- **`P_NivelMCER`** (Codigo, Orden): A1 = 1, A2 = 2, B1 = 3, B2 = 4, C1 = 5, C2 = 6.

### Entidad de colección: `UniversidadEncontrada`
Atributos: Nombre, Pais, Web. Relación 1‑N desde `SolicitudAdmision`.

> Para el informe, haz una captura del diagrama de datos de Studio.

---

## 4. Formas

| Tarea | Campos editables | Campos de solo lectura |
|---|---|---|
| Cumplimentar solicitud | Todos los datos del candidato y la titulación | — |
| Enviar documentación (manual) | Casilla "He enviado la documentación por correo postal" | Resumen de la solicitud |
| Revisar completitud | DocumentacionCompleta, Deficiencias | Datos del candidato |
| Subsanar documentación | Campos que haya que corregir, CodigoCertificado | Deficiencias |
| Consultar registro (servicio) | Sin forma (automática) | — |
| Evaluar equivalencia | EquivalenciaFavorable, InformeORA | TituloAcceso, UniversidadOrigen, PaisTitulo, **tabla Universidades** (devuelta por el servicio), UniversidadVerificada |
| Verificar inglés | CertificadoAutentico | NivelIngles, CodigoCertificado |
| Resolver admisión CAP | Admitido, MotivoResolucion | Puntuacion, NotaMedia, InformeORA, nivel de inglés |
| Enviar carta (manual) | CartaEnviada | Nombre, programa, dirección |

Consejos:
- Agrupa los campos en **grupos** (Datos personales, Titulación, Idioma) para que la forma quede presentable.
- Marca los campos clave como obligatorios.
- En *Revisar completitud*, haz **visible** el campo *Deficiencias* solo cuando *DocumentacionCompleta* sea No. Es una acción de forma y queda bien en el vídeo.

---

## 5. Reglas de negocio

### 5.1 Expresiones de los gateways

| Gateway | Rama | Expresión |
|---|---|---|
| ¿Expediente completo? | Sí | `<DocumentacionCompleta> == true` |
| | No | `<DocumentacionCompleta> != true` |
| **¿Cumple requisitos de acceso?** | Sí | `<EquivalenciaFavorable> == true && <InglesValido> == true` |
| | No | *Else* (o la negación de la expresión del Sí) |
| Canales de notificación (inclusivo) | Siempre | `true` |
| | Si admitido | `<Admitido> == true` |
| ¿Admitido? | Sí | `<Admitido> == true` |
| | No | `<Admitido> != true` |

### 5.2 Acciones de actividad con cálculo

**Al salir de *Verificar acreditación de inglés*:**
```javascript
// Inglés válido si el certificado es auténtico y el nivel es B2 o superior
<InglesValido> = (<CertificadoAutentico> == true) && (<NivelIngles.Orden> >= 4);
```

**Al salir de *Consultar registro de universidades*:**
```javascript
// La universidad existe si el servicio devolvió al menos un resultado
<UniversidadVerificada> = (<count(Universidades)> > 0);
```
⚠️ Si `count()` no te funciona en esa sintaxis, usa el editor de expresiones de Studio (Funciones → Colecciones → Count).

**Al entrar en *Resolver admisión en sesión de la CAP* (baremo):**
```javascript
// Baremo sobre 100: expediente 60 % + experiencia 20 % + idioma 20 %
var p = <NotaMedia> * 6;                                  // máx. 60
p = p + Math.min(<ExperienciaAnios>, 5) * 4;              // máx. 20
p = p + Math.max(<NivelIngles.Orden> - 3, 0) * 6.67;      // B2 6,7 · C1 13,3 · C2 20
<Puntuacion> = Math.round(p * 100) / 100;
```

**Al salir de *Resolver admisión*:** `<FechaResolucion> = DateTime.Today;`

### 5.3 Temporizador "10 días sin subsanar"
Configura la duración en las reglas de negocio ⚠️. En el entorno de desarrollo, ponle **2 minutos** para poder enseñar el camino "Solicitud desistida" en el vídeo. Explica en el informe que en producción serían 10 días.

> El Scheduler de Bizagi tiene que estar arrancado para que salten los temporizadores. Se activa desde la pestaña *Ejecución/Configuración* de Studio ⚠️.

---

## 6. Participantes

### Organigrama (cargos con jerarquía)
```
Vicerrector/a de Posgrado
├── Director/a de la OAA
│   └── Administrativo/a OAA
├── Jefe/a de la ORA
│   └── Evaluador/a ORA
└── Presidente/a de la CAP
    └── Vocal CAP
```
Crea cada cargo e indica de quién depende (jefe). Crea también los **roles** *Administrativo OAA*, *Evaluador ORA*, *Miembro CAP* y *Candidato*.

### Usuarios de prueba (dominio `domain`, o `domain_uclm` si no se guardan)
| Usuario | Cargo | Rol |
|---|---|---|
| candidato1 | — | Candidato |
| ana.oaa | Administrativo/a OAA | Administrativo OAA |
| luis.oaa | Administrativo/a OAA | Administrativo OAA |
| dir.oaa | Director/a OAA | Administrativo OAA |
| eva.ora | Evaluador/a ORA | Evaluador ORA |
| pres.cap | Presidente/a CAP | Miembro CAP |

### Asignación
| Tarea | Regla de asignación |
|---|---|
| Cumplimentar, Enviar documentación, Subsanar | **Creador del caso** |
| **Revisar completitud** | Rol *Administrativo OAA*, **método por carga de trabajo** (con ana.oaa y luis.oaa se ve el reparto). Cumple el requisito c) |
| Verificar inglés, Enviar carta | Rol *Administrativo OAA* |
| Evaluar equivalencia | Rol *Evaluador ORA* |
| Resolver admisión | Cargo *Presidente/a CAP* |
| Script y servicio | Automáticas (sin asignación) |

---

## 7. Integración

### 7.1 Tarea de servicio: servicio web REST real
- **Servicio propuesto:** *Hipolabs Universities API*, pública y sin clave.
  `GET http://universities.hipolabs.com/search?name={UniversidadOrigen}&country={PaisTitulo}`
- **Antes de configurarlo**, ábrelo en el navegador con un ejemplo (`...search?name=Castilla&country=Spain`) para comprobar que responde. Yo no lo he podido probar desde aquí.
- En Studio: Integración → Interfaces, tarea *Consultar registro de universidades*, tipo **REST** ⚠️.
  - Entradas: `name` ← `<UniversidadOrigen>`, `country` ← `<PaisTitulo>`.
  - Salida: el array de respuesta a la colección `Universidades`: `name` → Nombre, `country` → Pais, `web_pages[0]` → Web.
- **Alternativas** si ese servicio fallara:
  - `https://date.nager.at/api/v3/PublicHolidays/2027/ES` (festivos, por ejemplo para fijar la fecha de la sesión de la CAP).
  - `https://api.frankfurter.app/latest?from=EUR&to=USD` (cambio de divisa para la tasa de un candidato extranjero).
- El ESB de ejemplo de Bizagi (`ESBServices.asmx`) me devolvió **403**, así que puede que ya no esté disponible. Si el profesor insiste en él, pruébalo en el navegador.
- Si tu Studio 11.2 no ofrece REST, la vía es SOAP (con el ESB) o un conector REST de Bizagi.

### 7.2 Tarea de script: email por SMTP real
Expresión de la tarea **Enviar email con la resolución**:
```javascript
var asunto = "Resolución de su solicitud de admisión - " + <Programa.Nombre>;
var cuerpo = "Estimado/a " + <Nombre> + " " + <Apellidos> + ":<br><br>";

if (<Admitido> == true) {
    cuerpo += "Nos complace comunicarle que ha sido <b>ADMITIDO/A</b> en el " + <Programa.Nombre> +
              " con una puntuación de " + <Puntuacion> + " puntos.<br>" +
              "En los próximos días recibirá la carta oficial por correo postal.";
} else {
    var motivo = <MotivoResolucion>;
    if (<EquivalenciaFavorable> != true) motivo = "El título de acceso no ha obtenido informe de equivalencia favorable.";
    else if (<InglesValido> != true) motivo = "No acredita el nivel B2 de inglés exigido.";
    <MotivoResolucion> = motivo;
    <Admitido> = false;
    cuerpo += "Lamentamos comunicarle que su solicitud <b>no ha sido admitida</b>.<br>Motivo: " + motivo;
}
cuerpo += "<br><br>Oficina de Admisiones Académicas";

CHelper.sendEmail("TU_CUENTA@gmail.com", <Email>, asunto, cuerpo);
<EmailEnviado> = true;
```
⚠️ Comprueba con el autocompletado del editor el nombre exacto del método (`sendEmail` o `SendEmail`).

**Configuración SMTP** (según `ineg-cp_configurar_smtp.pdf`, con un cambio importante):
1. En Studio: Configuración → Entorno → Correo. Servidor `smtp.gmail.com`, puerto 587, tu cuenta, y activa el envío de correo.
2. Usa IIS completo en lugar de IIS Express (Configuración → Servidor web). Después, en el Administrador de IIS, abre *SMTP E-mail* de tu proyecto y pon las credenciales.
3. En `C:\Bizagi\Projects\<Proyecto>\WebApplication\web.config` añade `enableSsl="true"` en `<network …>`.
4. ⚠️ **La guía está desactualizada en un punto:** Google eliminó el "acceso de aplicaciones poco seguras". **No desactives la verificación en dos pasos.** Haz lo contrario:
   - Actívala.
   - Genera una **contraseña de aplicación** (Cuenta de Google → Seguridad → Contraseñas de aplicaciones).
   - Usa esa contraseña de 16 caracteres en IIS, no tu contraseña normal.
   - Mejor aún, usa una cuenta de Gmail creada solo para la práctica.
5. Desde la red de la UCLM, puede salir *TimeOut*. Usa los datos del móvil o el relay `relay.mail.uclm.es` (puerto 25, sin SSL), como dice la guía.

### 7.3 (Opcional f) Tarea manual completada por email
Configúralo para **Enviar documentación firmada por correo postal**: el candidato recibe un email y, al **responderlo**, la tarea se completa.
1. Configuración → Entorno → **Integración de correo electrónico** ⚠️: buzón de entrada (Gmail IMAP `imap.gmail.com`, puerto 993, SSL, misma contraseña de aplicación).
2. En la tarea manual, activa la opción de completar por correo electrónico.
3. Referencia: https://help.bizagi.com/bpm-suite/es/index.html?email_integration.htm
4. En el vídeo, enséñalo explícitamente: llega el correo, lo respondes y el caso avanza. La guía exige mostrar los opcionales de forma explícita.

---

## 8. Ejecución: casos de prueba (todos los caminos para el vídeo E3)

| # | Datos | Camino esperado | Fin |
|---|---|---|---|
| 1 | Completo, título OK, B2 auténtico, CAP admite | Paralelo → CAP → email **y** carta | Candidato admitido |
| 2 | Completo, título OK, C1, CAP **rechaza** | Paralelo → CAP → solo email | Solicitud rechazada |
| 3 | Completo, nivel **B1** | Paralelo → no cumple requisitos (no pasa por CAP) → email | Solicitud rechazada |
| 4 | Incompleto → subsana → completo → caso 1 | Bucle de subsanación | Candidato admitido |
| 5 | Incompleto → no subsana (temporizador de 2 min) | Evento de borde | Solicitud desistida |

**Guion del vídeo (máx. 12 min):**
- 0:00–2:30 Modelo en Modeler: lanes, subproceso, pool externo y gateways.
- 2:30–4:00 Resumen rápido de Studio: datos, formas, reglas, participantes e integración.
- 4:00–11:00 Casos 1 a 5 en el Portal de Trabajo, cambiando de usuario. Enseña el email recibido y la respuesta que completa la tarea manual.
- 11:00–12:00 Cierre.

Ahorra tiempo de grabación preparando los casos 2 a 5 antes y enseñando en detalle solo los pasos nuevos de cada uno.
