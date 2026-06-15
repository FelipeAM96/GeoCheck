# GeoCheck 📍

Link: https://felipeam96.github.io/GeoCheck/

Aplicativo PWA para marcar sua localização no mapa com um toque.

## Estrutura

```
geocheck/
├── index.html      ← App principal
├── manifest.json   ← Config PWA (ícone, nome, cores)
├── sw.js           ← Service Worker (offline + cache)
└── img/
    └── GeoCheck.png  ← Logo do app (192×192 ou 512×512 px)
```

## Como usar

1. Coloque os arquivos em um servidor HTTPS (ex: GitHub Pages).
2. Adicione a imagem `img/GeoCheck.png` (logo do app).
3. Acesse pelo celular e toque em **"Adicionar à tela inicial"**.

## Funcionalidades

- 📍 **Check-in** com GPS do celular
- 🗺️ **Mapa** Leaflet / OpenStreetMap com zoom inicial 5
- 📝 **Nome** personalizado para cada check
- 🗓️ **Lista** de checks com data, hora, estado e país
- 🗑️ **Excluir** qualquer check
- 🎯 **Widget "me localizar"** – centraliza o mapa na sua posição
- 🌍 **Widget "zoom out"** – visão do planeta inteiro
- 📴 **Offline** via Service Worker (app shell cacheado)
- 🔄 **Atualização automática** ao trocar a versão em `sw.js`

## Deploy no GitHub Pages

1. Crie um repositório público.
2. Faça upload de todos os arquivos.
3. Em *Settings → Pages*, selecione a branch `main`.
4. Acesse `https://<usuario>.github.io/<repo>/`.

> ⚠️ Geolocalização e Service Worker exigem **HTTPS**.  
> No GitHub Pages isso é automático.

## Atualizar o app

Basta editar a linha no `sw.js`:
```js
const VERSION = 'geocheck-v1.3'; // incrementar versão
```
Na próxima visita o SW detecta a nova versão, limpa o cache antigo e instala o novo.
