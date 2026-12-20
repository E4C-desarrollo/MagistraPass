# Manual de Usuario — MagistraPass (V3.0)

<p align="center">
  <img src="./docs/screenshots/Logo.jpeg" alt="Logo oficial de MagistraPass — Credenciales Docentes" width="180" />
</p>

Bienvenido/a a **MagistraPass (Versión V3.0)**, la plataforma de **validación de cursos docentes por medio de blockchain en Stellar**, que permite a docentes activos acceder luego a un **marketplace de herramientas didácticas** listas para usar en clase.

> **¿Necesito saber de programación, tecnología o criptomonedas para usar MagistraPass?**
> **Para nada.** Todo funciona con botones claros, gráficos fáciles de leer y guías paso a paso, como cualquier página web o tienda online. No tenés que instalar programas raros ni anotar claves secretas en un papel.

---

## Novedades de la Versión V3.0 (Qué vas a ver al entrar)

Pensamos esta versión para que cualquier persona pueda entender todo de un solo vistazo:

- **Nueva imagen y colores cómodos para la vista:** incorporamos el logo oficial de **MagistraPass** y adaptamos toda la página a tonos **azul marino profundo, celeste brillante, azul y dorado**, logrando una lectura relajada y un contraste ideal para escanear códigos QR desde cualquier celular.
- **Gráficos visuales en todas las pantallas (dashboards):** en la parte superior de cada sección ahora vas a encontrar **paneles gráficos simples** (círculos de progreso, mapas paso a paso y barras visuales) que te muestran al instante dónde estás parado/a y qué te falta:
  - **Catálogo:** gráfico circular con los 7 cursos agrupados por tema, mapa del recorrido en 4 pasos y ventajas principales.
  - **Mi Curso:** círculo con tu porcentaje de avance, línea de progreso módulo por módulo y checklist de cursada.
  - **Credencial:** indicador circular de los 4 pasos hacia tu certificado, mapa del ciclo de vida de la credencial y garantías de seguridad.
  - **Toolkit:** gráfico circular con el detalle de rúbricas, plantillas y guías de IA incluidas, más tu estado de desbloqueo.
  - **Pase Cultural:** cantidad de espacios culturales aliados y mapa de validación rápida en puerta (5 segundos).
  - **Panel Organizador:** gráfico de cohortes por tema, guía operativa en 3 pasos y barra de ocupación de cupos.
  - **Verificar:** mapa visual de consulta en vivo y garantías de transparencia para escuelas e instituciones.

---

## ¿Qué problema resuelve MagistraPass?

Muchas veces invertís tiempo y dinero en un curso, descargás un certificado en PDF y lo guardás en tu computadora o celular. Si el equipo se rompe, lo cambiás o una escuela, universidad o institución necesita comprobar que ese certificado es verdadero, el archivo PDF se pierde o cuesta validarlo — y después de pagar no te queda ninguna herramienta práctica adicional.

Con **MagistraPass** (lanzamiento comercial el **domingo 20 de diciembre de 2026**):
1. **Aprendés cosas aplicables hoy mismo:** cursos cortos y prácticos diseñados para tu trabajo docente real.
2. **Tu certificado no se pierde nunca:** al terminar, recibís una **credencial digital oficial** con un **código QR** y un **enlace público** que cualquier persona o institución puede comprobar en segundos.
3. **Desbloqueás materiales listos para el aula:** esa misma credencial habilita automáticamente tu **Toolkit Docente** (rúbricas, secuencias didácticas y guías de Inteligencia Artificial listas para copiar y adaptar).
4. **Siempre tenés acompañamiento:** un **Asistente Docente IA** integrado te acompaña en cada pantalla para resolver dudas y ayudarte a bajar cada tema a tu materia.

---

## ¿Cómo funciona todo por detrás? (Explicado en simple)

No hace falta entender aspectos técnicos para usar la plataforma, pero si te da curiosidad saber cómo cuidamos tu cuenta y tus certificados, este mapa lo resume en un vistazo:

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '18px', 'primaryColor': '#1e293b', 'primaryTextColor': '#f8fafc', 'primaryBorderColor': '#38bdf8', 'lineColor': '#38bdf8', 'edgeLabelBackground': '#0f172a', 'tertiaryColor': '#0f172a'}}}%%
flowchart TD
    Docente["Vos en MagistraPass\nmagistrapass.vercel.app"]
    Acceso["Acceso y Pagos Seguros (Pollar)\nEntrás con tu correo o Google\nSin contraseñas difíciles ni claves secretas"]
    Certificado["Validación en Blockchain Stellar\nValida tu curso docente de forma permanente\npara que nunca se pierda ni pueda adulterarse"]
    Marketplace["Marketplace de Herramientas Didácticas\nRúbricas, secuencias didácticas y guías IA\nque se habilitan al validar tu curso"]
    QR["Verificación Pública con QR\nCualquier escuela o institución comprueba\ntu certificado en 5 segundos sin registrarse"]

    Docente <-->|"1. Ingreso y cursada"| Acceso
    Docente -->|"2. Validás tu curso"| Certificado
    Certificado -->|"3. Habilita tu acceso"| Marketplace
    Certificado <-->|"4. Consulta oficial en vivo"| QR
    Docente -->|"5. Compartís tu QR o enlace"| QR

    linkStyle default stroke:#38bdf8,stroke-width:3px
```

---

## Recorrido paso a paso (con pantallas reales)

Ingresá a la plataforma desde cualquier navegador en: **[https://magistrapass.vercel.app](https://magistrapass.vercel.app)**

### Paso 1 — Entrá con tu cuenta docente y elegí tu perfil
1. Tocá el botón azul **"Ingresar con Pollar"** arriba a la derecha.
2. Elegí ingresar con tu **correo electrónico** o con tu cuenta de **Google**.
3. La primera vez que ingreses, la plataforma te va a preguntar cómo querés usarla:
   - **Asistente (Docente):** si venís a realizar cursos, obtener tus credenciales y usar tu Toolkit de aula.
   - **Organizador:** si además coordinás talleres, cohortes docentes o validás accesos presenciales en recepción (habilita el **Panel Organizador**).
4. Tu elección queda recordada para tus próximos ingresos. Cuando quieras cerrar sesión, solo tenés que tocar el botón **"Salir"** arriba a la derecha.

---

### Paso 2 — Elegí y adquirí tu curso (Catálogo y Checkout)

En la pantalla principal (**Catálogo**) vas a ver primero un **resumen gráfico** con los 7 cursos repartidos por temática, el mapa del recorrido en 4 pasos y los beneficios clave. Debajo encontrarás los cursos organizados en **Cursos Presenciales** (talleres con sede y acreditación con QR) y **Cursos Virtuales** (100% online a tu ritmo). También podés filtrar por tema:

- **Trayecto Inteligencia Artificial (IA):**
  - **IA Inicial:** `$ 5.000 ARS`
  - **IA Intermedio:** `$ 15.000 ARS`
  - **IA Avanzado:** `$ 25.000 ARS`
- **Trayecto Blockchain y Tokenización:**
  - **Inicial:** `$ 5.000 ARS`
  - **Intermedio:** `$ 15.000 ARS`
  - **Avanzado:** `$ 25.000 ARS`
- **Trayecto Ley 7018 — Educación Digital Integral (EDI, CABA):**
  - **Curso Integral para Docentes:** `$ 20.000 ARS` (4 módulos claros sobre ciudadanía digital, criterios de IA en el aula, implementación institucional, roles FPD/RPD y prevención).

Todos los precios están expresados en **Pesos Argentinos (ARS)** y muestran automáticamente su referencia actualizada según la cotización oficial del **Banco de la Nación Argentina (BNA)**.

![Catálogo y Checkout de MagistraPass](./docs/screenshots/01-catalogo-checkout.png)

1. Tocá **"Ver qué incluye"** en cualquier curso para conocer sus módulos y materiales.
2. Tocá **"Adquirir con Pollar"** para confirmar tu inscripción en segundos.
3. Si elegiste un **Curso Presencial**, además vas a recibir un **Ticket QR de recepción de un solo uso** (imprimible o desde el celular) para acreditar tu ingreso en la sede sin demoras.

*Consejo: arriba a la derecha siempre tenés el botón **"Guía"** para abrir esta ayuda rápida desde cualquier pantalla, sin perder lo que estabas haciendo.*

---

### Paso 3 — Cursá a tu ritmo (Mi Curso)

Al confirmar tu inscripción se habilita la pestaña **"Mi Curso"**. Arriba de todo vas a ver tu **panel gráfico de progreso** (un círculo con tu porcentaje completado, una línea que marca cada módulo terminado hasta llegar al QR y un checklist rápido). Debajo verás tus módulos ordenados de forma clara:
- Un resumen directo de lo que vas a aprender.
- Una propuesta concreta de **cómo llevarlo a tu próxima clase**.
- Un espacio para guardar tus **notas personales de planificación**.

![Mi Curso — Reproductor y progreso docente](./docs/screenshots/02-mi-curso.png)

1. A medida que terminés cada módulo, tocá **"Marcar como completado"**.
2. Tu progreso se guarda automáticamente, así que podés cerrar la página y retomar cuando quieras.
3. Cuando completes todos los módulos, la plataforma te avisa que ya podés emitir tu credencial.

---

### Paso 4 — Reclamá tu Credencial Verificable (con foto opcional y código QR)

En la pestaña **"Credencial"** vas a ver un **panel visual de avance** (que te muestra cuántos de los 4 pasos ya completaste y cómo funciona el recorrido completo de tu certificado) junto con la lista simple de requisitos (**Billetera Pollar**, **Checkout del curso** y **Módulos completos**).

![Credencial Verificable en Stellar](./docs/screenshots/03-credencial-stellar.png)

1. Si querés personalizar tu credencial, podés subir una **foto retrato opcional** (JPG, PNG o WebP; se recorta automáticamente de forma prolija).
2. Tocá el botón **"Reclamar credencial en Stellar"** y esperá unos segundos.
3. Vas a recibir tu **Credencial Docente Digital** con:
   - Tu nombre, foto (si la cargaste) y el título del curso.
   - Un **código QR** listo para escanear desde cualquier celular.
   - El botón **"Copiar enlace verificable"** para sumar a tu currículum, LinkedIn o enviar por correo.
   - Un enlace directo para ver el registro público oficial en internet.

---

### Paso 5 — Usá tu Toolkit Docente desbloqueado

Apenas se emite tu credencial, se desbloquea automáticamente la pestaña **"Toolkit"**. En la parte superior vas a ver un **gráfico circular** con el detalle de los materiales incluidos y el indicador de desbloqueo, y debajo los recursos prácticos listos para usar hoy mismo:
- **Rúbrica Analítica de 4 niveles:** para evaluar trabajos con criterios claros y ahorrar tiempo.
- **Plantilla de Secuencia Didáctica de 80 minutos:** estructurada paso a paso para tu clase.
- **Guía de Prompts de IA:** indicaciones listas para adaptar lecturas, crear actividades y redactar devoluciones.

![Toolkit Docente Desbloqueable](./docs/screenshots/04-toolkit-docente.png)

Solo tenés que tocar **"Copiar recurso"** y pegarlo en Word, Google Docs o tu carpeta de planificación.

---

### Paso 6 — Verificación Pública en Vivo y Pase Cultural Docente

Cualquier escuela, directivo, universidad o institución cultural (como futuras alianzas con *Casa de la Cultura* a través del **Pase Cultural Docente**) puede comprobar en 5 segundos que tu credencial es real y está vigente. Tanto en **"Pase Cultural"** como en **"Verificar"** vas a encontrar gráficos explicativos que muestran paso a paso cómo funciona el escaneo en puerta y la consulta oficial en tiempo real:

- **Escaneando tu código QR** con la cámara de cualquier celular.
- **Abriendo el enlace verificable** que le compartiste.
- **Ingresando a la pestaña "Verificar QR"** en MagistraPass y pegando el código de tu credencial.

![Verificación Pública en Vivo en Stellar Horizon Testnet](./docs/screenshots/05-verificacion-qr.png)

La plataforma consulta el registro público oficial en tiempo real y confirma la fecha y validez del certificado, **sin que la institución tenga que crear una cuenta ni pagar nada**.

---

### ¿Qué pasa con tu credencial a lo largo del tiempo? (Ciclo de vida simple)

Tu credencial digital no es un papel rígido que queda congelado para siempre; acompaña tu recorrido profesional de forma clara y segura:

- **Renovación del pase:** si actualizás tu capacitación o necesitás confirmar que tu credencial sigue al día, podés renovarla desde tu propia cuenta manteniendo todo tu historial intacto.
- **Anulación (revocación) si hubo un error:** si alguna vez hace falta dar de baja una credencial, queda marcada como anulada al instante para que cualquier persona que escanee el QR vea el estado real.
- **Reactivación (rehabilitación) con respaldo oficial:** si una credencial se anuló por error o vuelve a habilitarse, solo la institución emisora autorizada puede reactivarla de forma transparente.
- **Sello oficial de finalización de curso:** además de tu credencial, la institución puede agregar un sello digital verificable que respalda que completaste el trayecto, cuidando siempre tu privacidad y sin exponer datos personales sensibles.
- **Continuidad garantizada:** incluso si con los años cambia el equipo o la autoridad responsable de emitir certificados, la institución puede traspasar esa responsabilidad de forma ordenada sin que ningún docente pierda sus credenciales ya obtenidas.

---

### Paso 7 — Apoyate en el Asistente Docente IA (siempre disponible)

En todas las pantallas tenés disponible al **Asistente Docente IA**:
- Reconoce en qué paso estás (catálogo, curso, credencial o toolkit) para responderte con precisión.
- Podés tocar las preguntas sugeridas o escribir tu propia consulta en lenguaje cotidiano, por ejemplo: *"¿Cómo adapto esta actividad para mi materia?"* o *"¿Cuál es el siguiente paso?"*.

---

## Lo que viene en MagistraPass (Hoja de Ruta)

- **Fase 1 (Lanzamiento — 20 de diciembre de 2026):** Catálogo de cursos presenciales y virtuales con acceso y pago vía Pollar, asistente docente IA contextual, credenciales digitales verificables con QR y desbloqueo automático del Toolkit Docente.
- **Alianzas Culturales:** Expansión del **Pase Cultural Docente** con espacios culturales (como *Casa de la Cultura*) mediante verificación instantánea con el mismo código QR.
- **Formación Avanzada y Herramientas Financieras:** Incorporación de contenidos avanzados sobre economía digital, tokenización y nuevas soluciones de ahorro y tesorería para docentes.

---

## Preguntas Frecuentes

**¿Qué pasa si se rompe mi computadora o cambio de celular?**  
No perdés nada. Como tu credencial y tu avance no dependen de un archivo PDF guardado en tu equipo, al volver a entrar con tu correo o Google todo sigue exactamente donde lo dejaste.

**¿Tengo que recordar contraseñas raras o claves secretas?**  
No. Tu acceso funciona con tu correo electrónico o cuenta de Google a través de Pollar. MagistraPass nunca te pide ni guarda claves privadas.

**¿Tiene algún costo verificar un código QR?**  
No. Cualquier institución o persona puede verificar una credencial de forma gratuita, abierta e inmediata.

**¿Puedo usar MagistraPass si soy coordinador o directivo que organiza capacitaciones?**  
Sí. Al ingresar por primera vez elegí el rol **Organizador** para habilitar el **Panel Organizador**, donde vas a ver gráficos claros con tus cohortes por tema y el nivel de ocupación de cupos, además de poder crear grupos docentes, generar enlaces verificables y validar tickets QR en recepción con un solo clic.

**¿Cómo cuida MagistraPass mi privacidad y mis datos?**  
MagistraPass está diseñada exclusivamente para **docentes activos**. Nunca te pide ni guarda claves secretas o frases semilla, y protege tu información de progreso y credenciales con estándares modernos de seguridad.

---

## Comprobantes Públicos de Referencia

Para quienes deseen inspeccionar cómo se ve un registro público oficial en internet (sin necesidad de saber programación), estos enlaces muestran ejemplos reales registrados públicamente en la red de pruebas oficial:

- **Ejemplo de credencial registrada públicamente:** [Ver comprobante en línea](https://stellar.expert/explorer/testnet/tx/25aa2ccf58c7158587c65ea663c01f6c492af151fe645644ecb67e7685f5e0d5)
- **Registro oficial de emisión de credencial:** [Ver registro en línea](https://stellar.expert/explorer/testnet/tx/7277895bb0ca7742649c4baf1c37f53d18910b1d63156748f2126276b8590e04)
- **Registro oficial de desbloqueo de Toolkit:** [Ver registro en línea](https://stellar.expert/explorer/testnet/tx/bb07f21e81f1242faa9c4124a82f5f0c6adc8fe04ee75b896ca875a88a6847fa)
- **Registro oficial de renovación de credencial:** [Ver registro en línea](https://stellar.expert/explorer/testnet/tx/42ab5cd3d67ff3c6b54ce513ca9986c199e7f1d353bd01d9285ac0c3b38ca3a5)
- **Registro oficial de anulación y reactivación controlada:** [Ver anulación](https://stellar.expert/explorer/testnet/tx/cef9bfe8de83e8d9856ec317fc6586dc5824105a6c2e8423535e51af3512cba8) · [Ver reactivación](https://stellar.expert/explorer/testnet/tx/158ac231423babb19d54c44a1974b53ea4d0204682762745058841f1603424c4)
- **Sello oficial de finalización de curso (atestación institucional):** [Ver sello en línea](https://stellar.expert/explorer/testnet/tx/dbe7f51a4286014b6461b5191c9d78d4dd53f681273d35972d6a43885418966b)
- **Traspaso seguro de autoridad emisora:** [Ver registro en línea](https://stellar.expert/explorer/testnet/tx/5892053e343447c41006b24ca396d80c5f9bfc3e7c95cb77bb11dc87bb1d3c3e)

---

**Equipo, Autoría y Derechos de Autor:**  
**Elsa Gisela Miranda — CEO de MagistraPass** (Liderazgo de Producto, Estrategia Pedagógica y Comunicaciones) · Colaboración y soporte técnico de **Pablo Sebastián Gómez** (Arquitectura y Desarrollo Técnico)  
`Copyright © 2026 MagistraPass · Elsa Gisela Miranda — CEO de MagistraPass. Todos los derechos reservados.`  
Código abierto para consulta, auditoría y forks con atribución obligatoria. Uso comercial y derechos de marca reservados conforme a [LICENSE](LICENSE) y [NOTICE](NOTICE).
