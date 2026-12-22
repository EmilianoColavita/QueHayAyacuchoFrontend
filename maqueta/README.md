# Maqueta HTML — versiones

La maqueta se guarda **por versiones, cada una en su carpeta**, para poder volver a una anterior cuando haga falta.

**Cómo verlas:** abrí `maqueta/index.html` con doble clic. Es una portada con links a cada versión. Para comparar,
abrí cada versión en su pestaña. No necesitan servidor, pero sí internet (fuentes, íconos y fotos vienen de afuera).

| Versión | Carpeta | Estado | Para abrirla |
| --- | --- | --- | --- |
| **v1** | [`v1/`](v1/) | **Vigente.** Congelada: no se modifica. | `maqueta/v1/index.html` |
| **v2** | [`borradores/v2/`](borradores/v2/) | Borrador del rediseño del Home. Queda **intacto** para comparar. | `maqueta/borradores/v2/index.html` |
| **v3** | [`borradores/v3/`](borradores/v3/) | **Borrador en curso** (tarjetas #17 a #24) | `maqueta/borradores/v3/index.html` |
| **admin-v1** | [`borradores/admin-v1/`](borradores/admin-v1/) | Borrador del **panel de administración** (tarjeta #32). Aparte de las versiones del sitio público. | `maqueta/borradores/admin-v1/login.html` |

- **v1** es la maqueta de `main` al 15/12/2026, tal como se aprobó (sin el ajuste de contraste del terracota, que
  está aparte en la rama `EmilianoColavita/contraste-terracota`). También quedó marcada con el **tag git `maqueta-v1`**:
  `git checkout maqueta-v1` la muestra en su ubicación original (`maqueta/index.html`).
- **v2** arrancó como copia exacta de la v1. Los cambios nuevos se hacen **sólo** acá: búsqueda predictiva, barra
  superior, sin el filtro «Gratis», categorías con imágenes animadas y el texto del hero reubicado.
- **v3** arrancó como copia exacta de la v2 y es el borrador en curso: logo nuevo (cartel antiguo), barra superior sin lupa con un panel
  crema en ola sobre el video del Home y sólida al hacer scroll; texto del hero a la derecha (para no tapar la catedral);
  categorías con foto como la v2, sin «Infantil»; grano de papel en los fondos lisos. Detalle en [`borradores/v3/README.md`](borradores/v3/README.md).
- El video del hero **no se duplica**: la v2 y la v3 usan el de `v1/assets/video/`. Si se borra la v1, hay que mover el video.

## Cómo sumar una versión nueva

1. Cuando un borrador se aprueba, pasa a ser la vigente: se mueve de `borradores/vN/` a `vN/` y se actualiza
   esta tabla y la portada (`index.html`). Conviene marcarla con un tag `maqueta-vN`.
2. Para un borrador nuevo, copiá la vigente a `borradores/vN+1/` y anotalo acá y en la portada.
3. Una versión vigente anterior no se edita más: si hay que cambiar algo, va en un borrador.

Las convenciones para armar pantallas están en el README de cada versión (por ejemplo, [`v1/README.md`](v1/README.md)).
