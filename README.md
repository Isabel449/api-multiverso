# API Multiverso

API REST (Node.js + Express) con autenticación GitHub OAuth, JWT y control de acceso por roles (agente, comandante, director). Contenerizada con Docker.

## Requisitos
- Docker Desktop
- Node.js (solo para generar tokens de prueba y correr Newman)

## Variables de entorno
Copiar `.env.example` a `.env` y llenar los valores reales. **Nunca subir `.env` al repositorio.**

    copy .env.example .env

## Despliegue con Docker

Construir la imagen (con versión y `latest`):

    docker build -t api-multiverso:v1.1 -t api-multiverso:latest .

Ejecutar el contenedor (variables con `--env-file` y puerto con `-p`):

    docker run -d --name api-multiverso --env-file .env -p 3000:3000 api-multiverso:v1.1

Verificar:

    docker ps
    docker logs api-multiverso
    curl http://localhost:3000/health

La aplicación queda disponible en `http://localhost:3000`.

## Pruebas

Las pruebas se ejecutan contra el contenedor en ejecución usando una colección en formato Postman ejecutada con Newman:

    newman run tests/multiverso.postman_collection.json --env-var "baseUrl=http://localhost:3000" --env-var "tokenDirector=<token>" --env-var "tokenComandante=<token>" --env-var "tokenRecluta=<token>"

Los tokens JWT de prueba se generan dentro del contenedor con `generar-tokens.js`, de modo que el secreto nunca se copia ni se escribe en archivos.

## Liberación

**Pruebas ejecutadas (contra el contenedor Docker):**
- Funcionales/integración: 200 (rutas públicas y `/api/me` con token válido), 400 (body inválido en POST de héroes y PATCH de misiones), 401 (sin token y con token falso), 403 (rol insuficiente: recluta y comandante), 404 (recurso inexistente).
- Automatización: colección Newman con 10 casos, 10 de 10 aprobados.
- Carga básica: 30 peticiones repetidas a `/health` con promedio de 40.4 ms (incluye arranque de curl; Newman midió 14 a 17 ms). Además 30 peticiones inválidas repetidas (401 y 400) con respuestas consistentes.
- Logs y recursos: sin errores ni excepciones en `docker logs`; `docker stats` mostró 0% de CPU y unos 20 MiB de memoria.

**Cambio verificado (regresión):** se agregó el endpoint `GET /health`. Antes del cambio respondía 404. Se reconstruyó la imagen como `v1.1`, se recreó el contenedor y `/health` respondió 200. Se volvió a correr la colección Newman completa y las 10 pruebas siguieron pasando, sin romper funciones anteriores.

**Políticas aplicadas:**
- Control de versiones con Git y etiquetas (`v1.1`).
- Imagen versionada (`v1.0`, `v1.1`) y `latest`.
- Secretos fuera del repositorio y de la imagen (`.env` en `.gitignore` y `.dockerignore`); se inyectan en ejecución con `--env-file`.
- `.env.example` sin secretos reales como plantilla.
- Configuración separada por entorno: cada entorno usa su propio `.env` y sus propias credenciales de GitHub OAuth y `SECRET_KEY`.
- Archivos de prueba (`tests`, `generar-tokens.js`) excluidos de la imagen.

**Herramientas:** Docker y Docker Desktop (contenerización), Newman con una colección en formato Postman (pruebas y automatización), curl (pruebas manuales y carga básica), PowerShell (scripts), `docker logs` y `docker stats` (monitoreo), Git y GitHub (control de versiones).

**Publicación:** la aplicación se levanta con `docker run` en el puerto 3000 usando `--env-file`. La imagen puede publicarse en Docker Hub con `docker tag` y `docker push`.

### Generar tokens de prueba

Con el contenedor corriendo, en PowerShell:

    $t = Get-Content generar-tokens.js | docker exec -i api-multiverso node - | ConvertFrom-Json

Los tokens quedan en `$t.director`, `$t.comandante` y `$t.recluta` (duran 2 horas).


