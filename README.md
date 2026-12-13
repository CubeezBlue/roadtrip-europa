# Roadtrip Europa 2027

En vivo: https://roadtrip-europa.vercel.app

App para organizar el viaje (11/5 → 11/6/2027): ciudades, traslados, roadtrip por Noruega, presupuesto y gastos.
Cada ciudad tiene mapa real (Leaflet + OpenStreetMap), buscador de lugares (Nominatim), recorridos por día que se abren en Google Maps, notas y gastos.

## Stack
- React + Vite
- Leaflet / react-leaflet con capas de OpenStreetMap con filtro oscuro (sin API key)
- Supabase para guardar y sincronizar entre dispositivos (opcional: sin configurarlo, guarda en el navegador)

## Correr en tu compu
```bash
npm install
cp .env.example .env.local   # completar con los datos de Supabase (opcional)
npm run dev
```

## Supabase
1. Crear un proyecto en https://supabase.com (plan gratis).
2. SQL Editor → pegar `supabase.sql` → Run.
3. Authentication → URL Configuration → Site URL: la URL de Vercel (ej. `https://roadtrip-europa.vercel.app`) y agregarla también en Redirect URLs.
4. Settings → API: copiar **Project URL** y **anon public key** (nunca la `service_role`).

## Deploy en Vercel
1. Vercel → Add New → Project → importar este repo (framework: Vite, se detecta solo).
2. Environment Variables: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. Deploy. En el celular: abrir la URL → compartir → "Agregar a pantalla de inicio".

## Funciona sin internet
Un service worker (`public/sw.js`) guarda la app, los mapas ya vistos y las últimas respuestas de rutas, clima y cotizaciones. Los datos viven en el dispositivo y se sincronizan con Supabase cuando vuelve la conexión.

## Servicios gratuitos que usa
- Mapas: OpenStreetMap · Búsqueda: Nominatim · Rutas: routing.openstreetmap.de (OSRM) · Cercanos: Overpass
- Clima: Open-Meteo · Cotizaciones: Frankfurter (BCE)
- Documentos: Supabase Storage (bucket privado `docs`, una carpeta por usuario)

## Datos
- `src/data.js`: datos iniciales del viaje y lugares recomendados por ciudad. Se usan solo la primera vez; después manda lo guardado.
