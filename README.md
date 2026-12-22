# Nexo · Edición múltiple de proyectos GIT

Maqueta navegable de la edición de varios proyectos a la vez en el "Centro de edición de proyectos GIT" de Nexo. Los proyectos, clientes y contactos son **ficticios** y nada se envía a GIT.

## Cómo verla

- **En línea:** https://raulberriosj-hash.github.io/nexo-edicion-multiple/
- **Sin internet:** descarga `maqueta-edicion-multiple.html` y ábrela con doble clic. Es un solo archivo.

## Archivos

| Archivo | Qué es |
|---|---|
| `maqueta-edicion-multiple.html` | Versión actual |
| `maqueta-edicion-multiple-v1-aprobada.html` | Versión que aprobó jefatura, antes de los nuevos filtros. No se modifica |
| `maqueta-edicion-masiva.html` | Primera idea. La versión actual toma de aquí sus datos ficticios |
| `index.html` | Abre la versión actual desde el enlace web |
| `fuentes/` | Archivos con los que se genera la versión actual |

## Qué incluye la versión actual

- Edición múltiple: elegir qué cambiar, en qué proyectos, y guardar como borrador. Se puede deshacer.
- Filtros. Tienen segundo nivel solo los que dependen de otro dato: Responsabilidad y causa, Categoría y estado, Multa y valor.
- Filtro "Sin cambios" por 3, 7 o 15+ días.
- Orden por fechas, avance, cliente o Nº Solución.
- Agrupación de hasta 3 niveles.

Pendiente: definir de dónde sale la "fecha de planificación". En la maqueta es inventada.

## Cómo modificarla

`maqueta-edicion-multiple.html` se genera, así que los cambios se hacen en `fuentes/` y luego se ejecuta:

```bash
python3 fuentes/build.py
```
