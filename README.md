# mml.demo

This repository contains a mocked demo backend for testing purpose of the android and ios app of the [mml.project](https://we-kode.github.io/mml.project/). You can use this by running it in a docker container to test the app.

## Prerequites

This project provides a ready to go [docker image](https://hub.docker.com/repository/docker/w3kod3/wekode.mml.demo/general) you can use. If you want to use docker-compose you can [download](https://github.com/we-kode/mml.demo/blob/master/docker-compose.yml) the provided file and configure the [.env](https://github.com/we-kode/mml.demo/blob/master/.env) file. Before you can use the backend you must complete following steps.

### Port

On the host machine you should provide one `SSL_PORT` which can be reached on your needs in your local network or from outside. This port will be mapped to the port 3001 in the docker file.

### SSL/TLS certificates

The [mml.app](https://github.com/we-kode/mml.app) allows only secure backend connections. So we need a certificate for your machine where you run the demo backend. Please provide a `.key` and a `.crt` file.
The `VOL_CERTS` definess the path to the folder, where the cert is on the host machine and the `CERT_NAME` defines the name of the certificate without the extension.

### QR code

On the registration page you can scan the static qr code for the demo environment. Since the domain of the backend will be individual you need to modify the qr code.

1. Change your domain and port in the string on the endpoint key.

```
{"token":"97hPw7RlURec4g48Esxt-H0K-nc6oWMPtf-Ul8Y9oWb8smae5623cGpMTd3yEMnt","endpoint":"172.23.4.74:5050","appKey":"afc78546-2746-46e9-ae4c-10b52bfa9ff4"}
```

2. Encode the above modified string to a base64 string, e.g.

```
eyJ0b2tlbiI6Ijk3aFB3N1JsVVJlYzRnNDhFc3h0LUgwSy1uYzZvV01QdGYtVWw4WTlvV2I4c21hZTU2MjNjR3BNVGQzeUVNbnQiLCJlbmRwb2ludCI6IjE3Mi4yMy40Ljc0OjUwNTAiLCJhcHBLZXkiOiJhZmM3ODU0Ni0yNzQ2LTQ2ZTktYWU0Yy0xMGI1MmJmYTlmZjQifQ==
```

3. Generate a qr code from the string in step 2 and save the code as png on the host machine with filename `qr.png`.
4. Provide the `QR_PATH` in the .env file.

## Run demo

To start the backend run `docker compose up -d`.

If you not registered the device yet, then visit `https://<domain>:<port>` and follow the instructions shown on the page to register your device. 
## Supported features

The demo serves fixed demo data for the following features of the app:

- Registration, login and removing the registration. New devices are approved at once, nonces are issued but not checked.
- Records with search, filters by artist, album, genre, language and date, and the folder view.
- Streaming with next, previous, shuffle and repeat.
- One record with a cover (`public/covers`).
- Newest and common artists and common genres on the Android Auto home screen.
- Loading single records to continue the last playback and checking records by checksum when importing `.mml` files.
- Livestreams: one online with sound, one online with silence, one offline and one with video, see below.

Routes are accepted with and without version segment, e.g. `/api/media/record/list` and `/api/v2.0/media/record/list`. Announcements, sharing and offline-only features are not part of the demo.

### Livestreams

The livestreams are defined in `src/media_data.ts`. Real time with WebRTC is not part of the demo: the WHEP endpoint answers with `503`, so the app falls back to HLS by itself, like a listener outside a network with real time. The HLS playlists play short loops of `public/livestreams` endlessly by the clock, so all devices hear the same part. They lag about three segments behind, 12 seconds with the segments of 4 seconds; a real server lags 1 to 3 seconds. The offline livestream answers with `404`.

The hub `/hub/livestream` speaks SignalR with long polling. It sends the loudness after `SubscribeLevels`: changing values for the livestreams with sound and video, silence for livestreams marked `silent`. It sends no states, the states come with the list.

The loops were created with ffmpeg, e.g. for the loop with sound and the loop with video:

```bash
ffmpeg -ss 60 -t 23.9 -i public/songs/<checksum> -vn -c:a aac -b:a 96k -ar 48000 -ac 2 -f hls -hls_time 4 -hls_list_size 0 -hls_segment_filename "public/livestreams/sound/%d.ts" public/livestreams/sound/index.m3u8
ffmpeg -f lavfi -i testsrc2=size=640x360:rate=25 -f lavfi -i sine=frequency=440:sample_rate=48000 -t 16 -c:v libx264 -profile:v baseline -pix_fmt yuv420p -b:v 400k -g 50 -sc_threshold 0 -c:a aac -b:a 64k -ac 2 -f hls -hls_time 4 -hls_list_size 0 -hls_segment_filename "public/livestreams/video/%d.ts" public/livestreams/video/index.m3u8
```

The server reads the durations from `index.m3u8`. Keep the loops a little shorter than a multiple of `-hls_time`, otherwise ffmpeg adds a last segment of a few milliseconds.

## Development

The demo requires Node.js 24.24 or later.

```bash
npm install
npm run build
npm run dev
```

`npm run dev` compiles the sources to `dist` and restarts the server on changes. The server reads the certificate from `/etc/ssl/certs/<CERT_NAME>.key` and `.crt`, so run it in the container if these paths are not available on your machine.
