import { randomUUID } from 'crypto';
import express, { Request, Response } from 'express';
import fs from 'fs';
import https from 'https';
import { demoClient, regToken } from './demo_reg_data';
import { albums, artists, genres, languages, livestreams, records, transcripts } from './media_data';

type Record = typeof records[number];

// The app calls most routes without a version segment, e.g. /api/media/record/list.
const identity = (path: string) => `/api{/:version}/identity/${path}`;
const media = (path: string) => `/api{/:version}/media/${path}`;

const credentials = {
    key: fs.readFileSync(`/etc/ssl/certs/${process.env.CERT_NAME}.key`, 'utf8'),
    cert: fs.readFileSync(`/etc/ssl/certs/${process.env.CERT_NAME}.crt`, 'utf8'),
};

const app = express();
app.use(express.static('public'));
app.use(express.json());
https.createServer(credentials, app).listen(process.env.PORT || 3001);

const day = (date: string) => date.split('T')[0];
const flag = (value: unknown) => /^(true|1)$/i.test(value?.toString().trim() ?? '');
const page = <T>(items: T[]) => ({ items, totalCount: items.length });
const byFilter = <T>(items: T[], name: (item: T) => string, filter: unknown) =>
    filter ? items.filter(item => name(item).toLowerCase().includes(filter.toString().toLowerCase())) : items;

function namesOf<T>(source: T[], idOf: (item: T) => string, nameOf: (item: T) => string, ids?: string[], names?: string[]) {
    return [...source.filter(item => ids?.includes(idOf(item))).map(nameOf), ...(names ?? [])];
}

function filterRecords(request: Request): Record[] {
    const data = request.body ?? {};
    let items = byFilter(records, record => `${record.title}\n${transcripts[record.recordId] ?? ''}`, request.query.filter);
    // the last value tells whether records matching none of the names are returned
    const inverted: string[] = Array.isArray(data.inverted) ? data.inverted : [];
    const tags: [keyof Record, string[], boolean][] = [
        ['artist', namesOf(artists, a => a.artistId, a => a.name, data.artists, data.artistNames), inverted.includes('artists')],
        ['album', namesOf(albums, a => a.albumId, a => a.albumName, data.albums, data.albumNames), inverted.includes('albums')],
        ['genre', namesOf(genres, g => g.genreId, g => g.name, data.genres, data.genreNames), inverted.includes('genres')],
        ['language', namesOf(languages, l => l.languageId, l => l.name, data.languages), inverted.includes('languages')],
    ];
    for (const [key, names, invert] of tags) {
        if (names.length > 0) {
            items = items.filter(record => names.includes(record[key] as string) !== invert);
        }
    }

    if (data.startDate && data.endDate) {
        items = items.filter(record => day(data.startDate) <= day(record.date) && day(record.date) <= day(data.endDate));
    }

    return items;
}

function mostCommon(values: (string | undefined)[]) {
    const counts = new Map<string, number>();
    values.forEach(value => value && counts.set(value, (counts.get(value) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([value]) => value);
}

/// identity ///
app.post(identity('client/register/:token'), (request: Request, response: Response) => {
    if (request.params.token === regToken) {
        response.status(200).send(demoClient);
        return;
    }
    response.sendStatus(403);
});

// The demo has no admin, so every registration is approved at once.
app.get(identity('client'), (_request: Request, response: Response) => {
    response.status(200).send({ registered: true, approved: true });
});

// The demo issues nonces, but does not check them.
app.get(identity('client/nonce'), (_request: Request, response: Response) => {
    response.status(200).set('Cache-Control', 'no-store').send({ nonce: randomUUID() });
});

app.post(identity('connect/token'), (_request: Request, response: Response) => {
    response.status(200).send({ access_token: '142e3d7e-d8c3-48b2-b0b6-3e50eca7e704' });
});

// The demo records no consent, but accepts it, so the app does not send it again.
app.post(identity('client/consent'), (_request: Request, response: Response) => {
    response.sendStatus(204);
});

app.post(identity('client/removeRegistration'), (_request: Request, response: Response) => {
    response.sendStatus(200);
});

/// groups ///
// the demo has one group, so the app offers no groups to hide
app.get(media('group/mine'), (_request: Request, response: Response) => {
    response.status(200).send([{ id: '6c0b5a3e-2f4e-4f7c-9a51-0d6f1a3b9e21', name: 'Demo', isDefault: true }]);
});

/// records ///
app.post(media('record/list'), (request: Request, response: Response) => {
    response.status(200).send(page(filterRecords(request)));
});

app.post(media('record/listFolder'), (request: Request, response: Response) => {
    const data = request.body ?? {};
    const items = filterRecords(request);
    const dateFilterSet = data.startDate && data.endDate;
    const isMonthFilter = dateFilterSet && data.startDate.split('-')[0] == data.endDate.split('-')[0] && data.startDate.split('-')[1] != data.endDate.split('-')[1];
    const isDayFilter = dateFilterSet && data.startDate.split('-')[1] == data.endDate.split('-')[1];

    const folder = [...new Set(items.map(item => day(item.date)))].map(item => ({
        year: dateFilterSet ? +(data.startDate.split('-')[0]) : +(item.split('-')[0]),
        month: isMonthFilter ? +(item.split('-')[1]) : isDayFilter ? +(data.startDate.split('-')[1]) : null,
        day: isDayFilter ? +(item.split('-')[2]) : null,
    }));

    response.status(200).send(page(folder));
});

app.post(media('record/check'), (request: Request, response: Response) => {
    const checksums: string[] = Array.isArray(request.body) ? request.body : [];
    response.status(200).send(records.filter(record => checksums.includes(record.checksum)));
});

app.get(media('record/cover/:fileName'), (request: Request, response: Response) => {
    const fileName = request.params.fileName as string;
    if (!/^[A-Za-z0-9_-]{16}\.jpg$/.test(fileName) || !records.some(record => record.cover === fileName)) {
        response.sendStatus(404);
        return;
    }
    response.status(200).contentType('image/jpeg').sendFile(`public/covers/${fileName}`, { root: '.' });
});

app.get(media('record/:recordId/transcript'), (request: Request, response: Response) => {
    const text = transcripts[request.params.recordId as string];
    if (!text) {
        response.sendStatus(404);
        return;
    }
    response.status(200).send({ recordId: request.params.recordId, rawText: text, text });
});

app.get(media('record/:recordId/similar'), (request: Request, response: Response) => {
    const record = records.find(record => record.recordId === request.params.recordId);
    if (!record) {
        response.sendStatus(404);
        return;
    }
    response.status(200).send(page(records.filter(other => other.recordId !== record.recordId && other.genre === record.genre).slice(0, 20)));
});

/// ai ///
app.get(media('ai/status'), (_request: Request, response: Response) => {
    response.status(200).send({ enabled: true, semanticSearch: false, vectorStoreAvailable: false });
});

app.get(media('record/:recordId'), (request: Request, response: Response) => {
    const record = records.find(record => record.recordId === request.params.recordId);
    if (!record) {
        response.sendStatus(404);
        return;
    }
    response.status(200).send(record);
});

/// tags ///
app.get(media('artist/artists'), (request: Request, response: Response) => {
    response.status(200).send(page(byFilter(artists, artist => artist.name, request.query.filter)));
});

app.get(media('artist/newestArtists'), (_request: Request, response: Response) => {
    const newest = [...new Set(records.toSorted((a, b) => b.date.localeCompare(a.date)).map(record => record.artist))];
    response.status(200).send(page(artists.filter(artist => newest.includes(artist.name))
        .sort((a, b) => newest.indexOf(a.name) - newest.indexOf(b.name))));
});

app.get(media('artist/commonArtists'), (_request: Request, response: Response) => {
    const common = mostCommon(records.map(record => record.artist));
    response.status(200).send(page(common.map(name => artists.find(artist => artist.name === name)).filter(artist => artist)));
});

app.get(media('album/albums'), (request: Request, response: Response) => {
    response.status(200).send(page(byFilter(albums, album => album.albumName, request.query.filter)));
});

app.get(media('genre/genres'), (request: Request, response: Response) => {
    response.status(200).send(page(byFilter(genres, genre => genre.name, request.query.filter)));
});

app.get(media('genre/commonGenres'), (_request: Request, response: Response) => {
    const common = mostCommon(records.map(record => record.genre));
    response.status(200).send(page(common.map(name => genres.find(genre => genre.name === name)).filter(genre => genre)));
});

app.get(media('language/languages'), (request: Request, response: Response) => {
    response.status(200).send(page(byFilter(languages, language => language.name, request.query.filter)));
});

/// stream ///
app.get(media('stream/:recordId'), (request: Request, response: Response) => {
    const recordId = (request.params.recordId as string).replace(/\.[^.]*$/, '');
    const hash = records.find(record => record.recordId === recordId)?.checksum;
    if (!hash) {
        response.sendStatus(404);
        return;
    }
    response.status(200).contentType('audio/mpeg').sendFile(`public/songs/${hash}`, { root: '.' });
});

app.post(media('stream/:direction/:recordId'), (request: Request, response: Response) => {
    const next = request.params.direction === 'next';
    if (!next && request.params.direction !== 'previous') {
        response.sendStatus(404);
        return;
    }

    const items = filterRecords(request);
    if (items.length == 0) {
        response.status(200).send(null);
        return;
    }

    if (flag(request.query.shuffle)) {
        response.status(200).send(items[Math.floor(Math.random() * items.length)]);
        return;
    }

    // If the actual record is not in the result, the filter has changed, so start from the beginning.
    const actualIndex = items.findIndex(record => record.recordId === request.params.recordId);
    if (actualIndex === -1) {
        response.status(200).send(items[0]);
        return;
    }

    const index = actualIndex + (next ? 1 : -1);
    if (index < 0 || index >= items.length) {
        const repeat = flag(request.query.repeat);
        response.status(200).send(repeat ? items.at(next ? 0 : -1) : null);
        return;
    }

    response.status(200).send(items[index]);
});

/// livestreams ///
type Livestream = typeof livestreams[number];

const separator = '\x1e';
const liveSegments = 4;
const whepPath = '/livestream/webrtc/live/{id}/whep';
const hlsPath = '/livestream/hls/live/{id}/index.m3u8';
const route = (path: string) => path.replace('{id}', ':id');

// Loops of the livestreams, which are online and send.
const loops = new Map(livestreams.filter(livestream => livestream.loop && livestream.state === 2).map(livestream => {
    const segments = fs.readFileSync(`public/livestreams/${livestream.loop}/index.m3u8`, 'utf8').split(/\r?\n/)
        .filter(line => line.startsWith('#EXTINF:')).map(line => parseFloat(line.slice(8)));
    return [livestream.recordId, {
        folder: livestream.loop!,
        silent: livestream.silent === true,
        segments,
        length: segments.reduce((sum, duration) => sum + duration, 0),
        targetDuration: Math.ceil(Math.max(...segments)),
    }];
}));

const info = ({ loop: _loop, silent: _silent, ...livestream }: Livestream) => livestream;

// Plays the loop endlessly as live playlist with the segments, which were sent last by the wall clock.
function livePlaylist(id: string) {
    const { segments, length, targetDuration } = loops.get(id)!;
    const count = segments.length;
    const now = Date.now() / 1000;
    const wraps = Math.floor(now / length);
    let position = now - wraps * length;
    let index = 0;
    while (index < count - 1 && position >= segments[index]) {
        position -= segments[index++];
    }

    const last = wraps * count + index;
    const first = last - liveSegments + 1;
    const lines = [
        '#EXTM3U',
        '#EXT-X-VERSION:3',
        `#EXT-X-TARGETDURATION:${targetDuration}`,
        `#EXT-X-MEDIA-SEQUENCE:${first}`,
        `#EXT-X-DISCONTINUITY-SEQUENCE:${Math.floor((first - 1) / count)}`,
    ];
    for (let sequence = first; sequence <= last; sequence++) {
        const segment = sequence % count;
        if (segment === 0) {
            lines.push('#EXT-X-DISCONTINUITY');
        }
        lines.push(`#EXTINF:${segments[segment].toFixed(6)},`, `${segment}.ts`);
    }

    return lines.join('\n') + '\n';
}

app.get(media('livestream/capabilities'), (_request: Request, response: Response) => {
    response.status(200).send({ whep: whepPath, hls: hlsPath });
});

app.post(media('livestream/list'), (request: Request, response: Response) => {
    const items = byFilter(livestreams, livestream => livestream.title, request.query.filter).map(info);
    const number = (value: unknown, fallback: number) => {
        const parsed = parseInt(value?.toString() ?? '');
        return Number.isNaN(parsed) ? fallback : Math.max(0, parsed);
    };
    const skip = number(request.query.skip, 0);
    const take = number(request.query.take, 100);
    response.status(200).send({ items: items.slice(skip, skip + take), totalCount: items.length });
});

app.get(media('livestream/:id'), (request: Request, response: Response) => {
    const livestream = livestreams.find(livestream => livestream.recordId === request.params.id);
    if (!livestream) {
        response.sendStatus(404);
        return;
    }
    response.status(200).send(info(livestream));
});

// Real time is not part of the demo: the app falls back to HLS like outside a network with real time.
app.post(route(whepPath), (_request: Request, response: Response) => {
    response.sendStatus(503);
});

app.get(route(hlsPath), (request: Request, response: Response) => {
    const id = request.params.id as string;
    if (!loops.has(id)) {
        response.sendStatus(404);
        return;
    }
    response.status(200).set('Cache-Control', 'no-cache').contentType('application/vnd.apple.mpegurl').send(livePlaylist(id));
});

app.get(route(hlsPath).replace('index.m3u8', ':segment'), (request: Request, response: Response) => {
    const loop = loops.get(request.params.id as string);
    const segment = /^(\d+)\.ts$/.exec(request.params.segment as string);
    if (!loop || !segment || +segment[1] >= loop.segments.length) {
        response.sendStatus(404);
        return;
    }
    response.status(200).contentType('video/mp2t').sendFile(`public/livestreams/${loop.folder}/${+segment[1]}.ts`, { root: '.' });
});

/// livestream hub (SignalR with long polling) ///
interface HubConnection {
    started: boolean,
    queue: string[],
    poll?: Response,
    pollTimer?: NodeJS.Timeout,
    flushTimer?: NodeJS.Timeout,
    lastSeen: number,
    levels: Map<string, NodeJS.Timeout>,
}

const hubConnections = new Map<string, HubConnection>();
const maxQueuedMessages = 200;

// Ends the waiting poll with the queued messages, or without content.
function answerPoll(connection: HubConnection, status = 200) {
    const poll = connection.poll;
    clearTimeout(connection.pollTimer);
    connection.poll = undefined;
    if (poll && connection.queue.length > 0) {
        poll.status(status).contentType('text/plain').send(connection.queue.splice(0).join(''));
    } else {
        poll?.status(status).end();
    }
}

// Answers the waiting poll a moment later, so it carries several messages.
function scheduleFlush(connection: HubConnection) {
    connection.flushTimer ??= setTimeout(() => {
        connection.flushTimer = undefined;
        if (connection.poll) {
            answerPoll(connection);
        }
    }, 500);
}

function sendToHub(connection: HubConnection, message: object) {
    connection.queue.push(JSON.stringify(message) + separator);
    if (connection.queue.length > maxQueuedMessages) {
        connection.queue.shift();
    }
    scheduleFlush(connection);
}

function closeHub(token: string) {
    const connection = hubConnections.get(token);
    if (!connection) {
        return;
    }
    connection.levels.forEach(timer => clearInterval(timer));
    clearTimeout(connection.flushTimer);
    connection.queue = [];
    answerPoll(connection, 204);
    hubConnections.delete(token);
}

// Sends changing loudness for livestreams with sound and silence for the others 20 times per second.
function subscribeLevels(connection: HubConnection, id: string) {
    const loop = loops.get(id);
    if (!loop || connection.levels.has(id)) {
        return;
    }
    connection.levels.set(id, setInterval(() => {
        const level = loop.silent ? 0 : 0.35 + 0.3 * Math.abs(Math.sin(Date.now() / 700)) + 0.1 * Math.random();
        const bands = Array.from({ length: 8 }, (_, band) => level * (0.4 + 0.6 * Math.random()) * (1 - band / 12));
        sendToHub(connection, { type: 1, target: 'LIVESTREAM_LEVELS', arguments: [{ id, level, bands }] });
    }, 50));
}

setInterval(() => {
    hubConnections.forEach((connection, token) => Date.now() - connection.lastSeen > 60000 && closeHub(token));
}, 30000);

app.post('/hub/livestream/negotiate', (_request: Request, response: Response) => {
    const token = randomUUID();
    hubConnections.set(token, { started: false, queue: [], lastSeen: Date.now(), levels: new Map() });
    response.status(200).send({
        negotiateVersion: 1,
        connectionId: randomUUID(),
        connectionToken: token,
        availableTransports: [{ transport: 'LongPolling', transferFormats: ['Text'] }],
    });
});

app.get('/hub/livestream', (request: Request, response: Response) => {
    const connection = hubConnections.get(request.query.id?.toString() ?? '');
    if (!connection) {
        response.sendStatus(404);
        return;
    }
    connection.lastSeen = Date.now();
    if (!connection.started) {
        connection.started = true;
        response.status(200).end();
        return;
    }
    clearTimeout(connection.pollTimer);
    connection.poll?.status(200).end();
    connection.poll = response;
    connection.pollTimer = setTimeout(() => answerPoll(connection), 20000);
    if (connection.queue.length > 0) {
        scheduleFlush(connection);
    }
});

app.post('/hub/livestream', express.text({ type: () => true }), (request: Request, response: Response) => {
    const token = request.query.id?.toString() ?? '';
    const connection = hubConnections.get(token);
    if (!connection) {
        response.sendStatus(404);
        return;
    }
    connection.lastSeen = Date.now();
    for (const frame of (typeof request.body === 'string' ? request.body : '').split(separator).filter(frame => frame)) {
        let message;
        try {
            message = JSON.parse(frame);
        } catch {
            continue;
        }
        // The handshake is the only message without a type.
        if (message.type === undefined) {
            sendToHub(connection, {});
            continue;
        }
        if (message.type === 7) {
            closeHub(token);
            break;
        }
        if (message.type !== 1) {
            continue;
        }
        const id = message.arguments?.[0]?.toString() ?? '';
        if (message.target === 'SubscribeLevels') {
            subscribeLevels(connection, id);
        } else if (message.target === 'UnsubscribeLevels') {
            clearInterval(connection.levels.get(id));
            connection.levels.delete(id);
        }
        if (message.invocationId) {
            sendToHub(connection, { type: 3, invocationId: message.invocationId, result: null });
        }
    }
    response.sendStatus(200);
});

app.delete('/hub/livestream', (request: Request, response: Response) => {
    closeHub(request.query.id?.toString() ?? '');
    response.sendStatus(202);
});

/// client settings ///
// The demo stores no settings: backups are accepted and dropped, so the app always gets an empty copy.
app.get(media('clientSettings'), (_request: Request, response: Response) => {
    response.status(200).send({ payload: null, transferRevision: 0 });
});

app.put(media('clientSettings'), (_request: Request, response: Response) => {
    response.sendStatus(204);
});

app.delete(media('clientSettings'), (_request: Request, response: Response) => {
    response.sendStatus(204);
});

/// register homepage ///
app.get('/register', (_request: Request, response: Response) => {
    response.sendFile('src/static/register.html', { root: '.' });
});
