# ALQUIPC – Facturación de Alquiler de Equipos (HTML/CSS/JS)

Aplicativo web estático que calcula y genera el resumen de cobro para el alquiler de equipos de cómputo de **ALQUIPC**. Diseñado para usarse en **Visual Studio Code** y desplegarse en **GitHub Pages**.

## 🚀 Características
- Tarifa base: **$35.000 por equipo por día**.
- Opciones:
  - Dentro de la ciudad → *sin recargos*.
  - Fuera de la ciudad → *+5%* (domicilio).
  - Dentro del establecimiento → *-5%*.
- Días adicionales: *-2%* sobre el valor de esos días.
- Validaciones (mínimo 2 equipos, días enteros, etc.).
- Genera **ID de cliente** automático y **resumen para e-mail** (copiar).
- Persistencia ligera en `localStorage` para comodidad del usuario.
- Autopruebas en consola para verificación rápida del cálculo.

## 📂 Estructura
```
ALQUIPC-Facturacion-Web/
├─ index.html
├─ styles.css
├─ app.js
└─ README.md
```

## 🧩 Instrucciones de uso (local con VS Code)
1. Descarga este proyecto o clónalo.
2. Abre la carpeta en **Visual Studio Code**.
3. Opción A: haz doble clic en `index.html` para abrir en el navegador.  
   Opción B: usa una extensión de servidor local (ej. **Live Server**) y navega a `index.html`.
4. Completa el formulario y pulsa **Calcular**. Puedes **copiar** el resumen para enviarlo por e-mail.

## ☁️ Despliegue en GitHub Pages
1. Crea un repositorio en GitHub llamado, por ejemplo, `alquipc-facturacion`.
2. Sube los 3 archivos (`index.html`, `styles.css`, `app.js`) y este `README.md`.
3. En el repositorio: **Settings → Pages → Source**: selecciona **Deploy from a branch**, elige la rama (p. ej. `main`) y la carpeta `/root`.
4. Guarda. GitHub generará una URL del estilo:  
   `https://<tu-usuario>.github.io/alquipc-facturacion/`
5. Verifica que la página carga correctamente.

## ✅ Estándares de calidad (Norma McCall) aplicados
A continuación, un mapeo práctico de factores/criterios de **McCall** a decisiones del proyecto:

- **Corrección**:  
  - Función pura `calcularFactura()` con entradas validadas.  
  - Autopruebas con casos de ejemplo en `app.js` (consola).
- **Fiabilidad**:  
  - Manejo de errores con mensajes claros en UI.  
  - Cálculos redondeados y deterministas.
- **Eficiencia**:  
  - Lógica O(1), sin dependencias pesadas.  
  - App estática, sin llamadas de red.
- **Integridad (seguridad)**:  
  - Sin almacenamiento de datos sensibles.  
  - Sanitización implícita (sin inserción de HTML arbitrario).
- **Usabilidad**:  
  - Formulario con validaciones, mensajes de ayuda y accesibilidad básica (labels, `aria-live`).  
  - Persistencia de entradas con `localStorage`.  
  - Botón “Copiar resumen” para e-mail.
- **Mantenibilidad**:  
  - Configuración centralizada en `CONFIG`.  
  - Código comentado y funciones pequeñas.
- **Flexibilidad**:  
  - Porcentajes y tarifa en `CONFIG` para ajustarlos sin tocar la lógica.
- **Testabilidad**:  
  - Núcleo de negocio en una función pura testeable; autopruebas incluidas.
- **Portabilidad**:  
  - HTML/CSS/JS sin frameworks → funciona en cualquier navegador moderno.
- **Reusabilidad**:  
  - `calcularFactura()` puede importarse en otros módulos/proyectos.
- **Interoperabilidad**:  
  - El resultado se puede serializar a JSON para integrarse con APIs o backends.

> **Nota sobre la regla de días adicionales:** actualmente aplica un **2% de descuento por día adicional** sobre el valor de esos días. Si afecta la sostenibilidad del negocio, ajustar `DISCOUNT_EXTRA_DAY` en `CONFIG` (ej. 0.01 o escalonar por rangos).

## 🧪 Casos de prueba sugeridos
1. **Caso base**: 2 equipos, 1 día, ciudad → Total = 2 × 35.000 = **70.000**.  
2. **Fuera de la ciudad**: 3 equipos, 4 días, 2 adicionales → Total = `round(3×35000×4×1.05) + round(3×35000×2×0.98)` = **646.800**.  
3. **En establecimiento**: 5 equipos, 2 días, 5 adicionales → `round(5×35000×2×0.95) + round(5×35000×5×0.98)`.

## 📝 Licencia
Uso educativo.

---

Hecho con ♥ para el curso.
