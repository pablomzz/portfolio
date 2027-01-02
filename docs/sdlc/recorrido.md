# Un recorrido de cinco minutos

[In English](tour.md)

Acá una persona tiene 10+ proyectos chicos, y Claude los construye. Esta página muestra cómo avanza el trabajo, etapa por etapa, y dónde comprobarlo. **Es un trabajo en curso.** Las rondas se hicieron en un solo día, el 23 de diciembre de 2026, sobre dos meses de historia. Las etapas y los tres niveles (gatear, caminar, correr) vienen de ["The path to an AI-native SDLC: where and how to start"](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start). Es un trabajo independiente. Anthropic no lo hizo, ni lo revisó, ni lo avala.

Los documentos enlazados están en inglés.

## Lo primero que aprendimos

Medimos antes de cambiar nada. **Entre un pedido en el chat y el cambio listo para revisar pasaban 15 minutos. Un problema conocido esperaba 28 días su arreglo.** El primer número es la mediana de 6 pedidos, y el segundo, la de 5 problemas. Son pocos. Pero la causa era clara: el aviso de un problema iba a un lugar que nadie abría. Por eso empezamos por ahí, y no por escribir más código.

La última lectura es más baja, 14 días para 6 problemas. Todavía no es una mejora. Dos problemas nuevos se encontraron el mismo día en que se anotaron, y bajan la mediana. [La tabla muestra cada uno](stage-map.md).

## Las seis etapas

Muchos de estos pasos son nuevos. Están en `main` desde el 23 de diciembre de 2026, así que todavía no tienen meses de uso.

| Etapa | Qué pasa acá | Dónde verlo |
|---|---|---|
| **Planificar** | Una idea se vuelve una página, y la persona a cargo la acepta. Si la prueba semanal falla, el borrador se escribe solo. | [La página detrás de este trabajo](../intent/261222-ai-native-sdlc-example.md) |
| **Diseñar** | El plan va antes que el código, y un control revisa ese orden. Los archivos que toca un cambio dicen su riesgo: exploración, rutina o crítico. | [Un plan](../plan/261223-sdlc-4-projects.md) · [las reglas de riesgo](../../ops/risk.json) |
| **Construir** | Cada proyecto dice en pocas líneas qué se tiene que cumplir siempre. En una computadora, antes de cambiar una prueba o una protección, un control automático le pide permiso a la persona a cargo. [En una tarea en la nube](../building.md#where-they-run) es una regla escrita. Las revisiones encontraron 64 formas de esquivarlo, y [están cerradas desde el 23 de diciembre](../incidents/261223-same-write-other-words.md). | [Las reglas de un proyecto que divide una cuenta](../../apps/lo-justo/CLAUDE.md) · [el control](../../tools/hook-gate.js) |
| **Probar** | Primero va el resultado correcto, que sale de una fuente o de una cuenta a mano. La cuenta la hace Claude. Después, la página tiene que coincidir. | [Los casos del mismo proyecto](../../apps/lo-justo/cases.json) · [lo que los casos todavía no ven](breaks.md) |
| **Publicar** | Una sesión que no escribió el cambio intenta demostrar que está mal. La persona a cargo decide. | [31 problemas en nuestro propio trabajo](../reviews/261223-rounds-1-to-3.md) · [12 más](../reviews/261223-round-4.md) |
| **Mantener** | Un comando muestra qué está esperando y desde cuándo. Cada problema arreglado deja una prueba. | [Dónde espera un cambio](stage-map.md) · [un incidente](../incidents/261123-weekly-tests-red.md) · [guías para fallas](../../ops/runbooks.md) |

## Un defecto, de principio a fin

1. **Aparece:** un caso decía que una transferencia que cambió no puede seguir marcada como hecha. La página hacía lo contrario. Beto había mandado $ 5.000, su deuda subió a $ 20.000 y la página la mostraba como saldada.
2. **Queda escrito:** el caso que falla entró en [`cases.json`](../../apps/lo-justo/cases.json) como defecto conocido, con su fecha y con quién pierde plata.
3. **Se arregla:** ahora la marca vale para un solo monto. El mismo caso pasó a verde.
4. **Se vuelve a leer:** otra sesión de Claude, que no había visto el arreglo, encontró otra forma de perder la misma plata. Esa también tiene su caso.
5. **Publicado:** la persona a cargo dijo que sí, y la página tuvo el arreglo el 23 de diciembre a las 15:26 de Córdoba. Antes se guardó una copia de la página vieja.

## Lo que no salió bien la primera vez

- Nuestros controles parecían perfectos. Después otra sesión de Claude rompió 30 cosas a propósito, y los controles vieron 5. Ahora una herramienta rompe 60 al azar en cada proyecto, y los controles ven [entre 4 y 38](breaks.md).
- Quien revisa no vio 10 de 17 errores viejos. Con cinco preguntas nuevas se le pasaron 5, y [esa página](../../evals/reviews/README.md) explica por qué el segundo número es demasiado bueno.
- Nuestro propio puntaje era demasiado bueno. Hicimos más difíciles las preguntas tres veces. El promedio de los proyectos bajó de 13,8 a 12,8 mientras hacíamos la ronda 4, y a 12,4 en la ronda 6.
- Una lectura externa y estricta dijo que esto no estaba listo para mostrar, y por qué: [la revisión y lo que hicimos](../reviews/261223-outside-reader.md). También la hizo una sesión de Claude.
- La guía de supervivencia tenía 13 textos con un riesgo, y el primer arreglo quedó en espera. Acá están corregidos desde el 23 de diciembre de 2026, junto con otros que encontró una segunda lectura. [Cada uno tiene su fuente y su caso](../../apps/survival-kit/cases.json). Todavía no la leyó una persona formada en primeros auxilios.

## Lo que no está

- **El último paso.** En el repositorio privado, las pruebas semanales fallaron desde el 23 de noviembre hasta su arreglo, el 21 de diciembre. Acá GitHub muestra cada corrida en la pestaña Actions.
- **Dos personas.** Una sola persona no puede ser la segunda que aprueba. En su lugar lee una sesión que no conoce el cambio, y eso vale menos que la mirada de otra persona del equipo.
- **Una traba en `main`.** GitHub deja entrar un cambio solo por un pull request con tres revisiones en verde, desde el 24 de diciembre de 2026. No pide una aprobación, así que el sí de la persona a cargo es una regla escrita.
- **El último nivel.** Dos reglas todavía solo aconsejan: qué pruebas correr y con cuánto cuidado mirar. La persona a cargo las activa después de diez cambios sin fallas. [Cómo se cuentan](README.md#shadow-mode-and-when-it-ends).
- **La respuesta.** La comparación necesita diez cambios más ya incorporados. Hasta entonces sabemos que cambió la forma de trabajar, y no que el resultado sea más rápido o mejor.

[Todos los números, ronda por ronda](README.md) · [El nivel de cada proyecto](scores.md)
