interface Record {
    recordId: string,
    title: string,
    date: string,
    duration: number,
    artist?: string,
    genre?: string,
    language?: string,
    album?: string,
    albumId?: string,
    cover?: string,
    checksum: string,
    hasTranscript?: boolean,
};


export const records: Array<Record> = [
    {
        recordId: 'f32a22cc-ae16-4b12-a5d8-ebb74b24ef1d',
        checksum: '0c86255f4595897f23d86600b0dc7b7c33e4ad0d44cd9249a249b0dfa24aa5ff',
        title: 'Schuberts Ave Maria',
        artist: 'Free Tim',
        genre: 'Classical',
        album: 'Franz Schuberts Ave Maria',
        albumId: '387abe22-5760-49fd-9a38-d2d8baa8ac3f',
        cover: 'demo-cover-avemr.jpg',
        date: '2009-01-01T01:00:00Z',
        duration: 325000.0,
        hasTranscript: true,
    },
    {
        recordId: 'e2f5be1d-edc3-48ad-8cd2-b3bb7bc615d8',
        title: 'Cantate Domino',
        checksum: '3155df7ed616f6ecf848bb0256270bd25abec37e2ddcb332ac9bdf87135bbbf9',
        artist: 'Anonymous Choir',
        genre: 'Classical',
        language: 'Latin',
        album: 'Giovanni Croces Cantato Domino',
        albumId: 'a7c47d39-3240-4fb2-94a6-f3c6fe98ed44',
        date: '2009-01-01T02:00:00Z',
        duration: 134000.0,
        hasTranscript: true,
    },
    {
        recordId: '637a5820-b979-4f68-ac6e-ce242228d9f3',
        title: 'Bach - Aria Variata, BVW. 989 - Variation No. 3',
        checksum: 'd6369294531b59e01d7c7ccb8c1cb9a3d10634cd2484fb55ee2ef06f5212ad43',
        artist: 'Brendan Kinsella',
        genre: 'Classical',
        album: 'Bachs Aria Variata',
        albumId: '62439d8d-abbd-4a03-b835-022f585982da',
        date: '2009-01-01T03:00:00Z',
        duration: 140000.0,
    },
    {
        recordId: '9b8665ae-cb23-474a-8a72-38d8fd49ac48',
        title: 'Mozart - Sonata No. 13 In B Flat Major, K.333 - I. Allegro',
        checksum: '3e1db736e6383fff60c5d8a3b063d42098ef2be7e6d29371e7368352559426ea',
        artist: 'Brendan Kinsella',
        genre: 'Classical',
        album: 'Mozarts Sonata No. 13 in B-flat Major',
        albumId: '458e6210-f75d-4f50-a9a6-45b246db2440',
        date: '2009-01-01T04:00:00Z',
        duration: 333000.0,
    },
    {
        recordId: '5b5aa593-6b21-47b5-81ec-79491e2975dd',
        title: 'Vivaldi - Concerto for Mandolin and Strings',
        checksum: '34abcad1afb03bac22b0a2027001258aa131556027871ae055234b647ce79ad2',
        genre: 'Blues',
        date: '2000-01-01T01:00:00Z',
        duration: 499000.0,
    },
    {
        recordId: '5171034b-b019-4b56-8109-c918118d2540',
        title: 'Symphony No. 40 in G Minor, K. 550 - I. Molto Allegro',
        checksum: '518a45afe624b008b172357c5a3cb88b56f71ce875bfea54dbd5c2306f18f92e',
        artist: 'Czech National Symphony Orchestra',
        genre: 'Classical',
        album: 'Musopen Kickstarter Project',
        albumId: 'bfcc7f7f-5848-4bdc-bbb0-5449a963e6f2',
        date: '2000-01-01T02:00:00Z',
        duration: 358000.0,
    },
    {
        recordId: '9c2284db-60cd-43b5-996a-c303d97c3560',
        title: 'Mozart - Serenade',
        checksum: '422e14084d69d2a424bd1e8a8c54dea63ee5b869750b90aef85f24c05dd387e5',
        date: '2000-01-01T03:00:00Z',
        duration: 252000.0,
    },
];

interface Artist {
    artistId: string,
    name: string,
}

export const artists: Array<Artist> = [
    {
        artistId: '01367048-aa43-423f-a6d0-bd736393cd16',
        name: 'Free Tim'
    },
    {
        artistId: 'a88abe29-472c-4d6d-b87b-439c17de84c2',
        name: 'Anonymous Choir'
    },
    {
        artistId: 'fc12a9d6-aff8-4490-bef5-40031b48b1c9',
        name: 'Brendan Kinsella'
    },
    {
        artistId: '9ef688fa-72b0-40bc-b15e-0d72a430287a',
        name: 'Czech National Symphony Orchestra'
    },
];

interface Album {
    albumId: string,
    albumName: string,
}

export const albums: Array<Album> = [
    {
        albumId: '387abe22-5760-49fd-9a38-d2d8baa8ac3f',
        albumName: 'Franz Schuberts Ave Maria'
    },
    {
        albumId: 'a7c47d39-3240-4fb2-94a6-f3c6fe98ed44',
        albumName: 'Giovanni Croces Cantato Domino'
    },
    {
        albumId: '62439d8d-abbd-4a03-b835-022f585982da',
        albumName: 'Bachs Aria Variata'
    },
    {
        albumId: '458e6210-f75d-4f50-a9a6-45b246db2440',
        albumName: 'Mozarts Sonata No. 13 in B-flat Major'
    },
    {
        albumId: 'bfcc7f7f-5848-4bdc-bbb0-5449a963e6f2',
        albumName: 'Musopen Kickstarter Project'
    },
];

interface Genre {
    genreId: string,
    name: string,
}

export const genres: Array<Genre> = [
    {
        genreId: '6e564963-3975-48b9-b19f-edd36a463abf',
        name: 'Classical'
    },
    {
        genreId: '9ead0172-e0cf-4af8-87fe-31d32f2be564',
        name: 'Blues'
    },
];

interface Language {
    languageId: string,
    name: string,
}

export const languages: Array<Language> = [
    {
        languageId: '6e564963-3975-48b9-b19f-edd36a463ab3',
        name: 'Latin'
    },
];

interface Livestream {
    recordId: string,
    title: string,
    state: number,
    kind: number,
    loop?: string,
    silent?: boolean,
}

/// Livestreams with their state (1 offline, 2 online), kind (0 audio, 1 video), the folder of their HLS loop in `public/livestreams` and whether it is silent.
export const livestreams: Array<Livestream> = [
    {
        recordId: 'b6f3c1d2-7a4e-4f0b-9c3d-1e2f3a4b5c61',
        title: 'Choir live',
        state: 2,
        kind: 0,
        loop: 'sound',
    },
    {
        recordId: 'b6f3c1d2-7a4e-4f0b-9c3d-1e2f3a4b5c62',
        title: 'Break in the hall',
        state: 2,
        kind: 0,
        loop: 'silence',
        silent: true,
    },
    {
        recordId: 'b6f3c1d2-7a4e-4f0b-9c3d-1e2f3a4b5c63',
        title: 'Evening service',
        state: 1,
        kind: 0,
    },
    {
        recordId: 'b6f3c1d2-7a4e-4f0b-9c3d-1e2f3a4b5c64',
        title: 'Camera of the stage',
        state: 2,
        kind: 1,
        loop: 'video',
    },
];

/** Prepared texts of the records with transcript, keyed by record id. */
export const transcripts: { [recordId: string]: string } = {
    'f32a22cc-ae16-4b12-a5d8-ebb74b24ef1d': [
        '[Verse]',
        'Ave Maria, gratia plena,',
        'Dominus tecum.',
        'Benedicta tu in mulieribus,',
        'et benedictus fructus ventris tui, Jesus.',
        '',
        '[Verse]',
        'Sancta Maria, Mater Dei,',
        'ora pro nobis peccatoribus,',
        'nunc et in hora mortis nostrae.',
        'Amen.',
    ].join('\n'),
    'e2f5be1d-edc3-48ad-8cd2-b3bb7bc615d8': [
        '[Verse]',
        'Cantate Domino canticum novum,',
        'cantate Domino omnis terra.',
        '',
        '[Verse]',
        'Cantate Domino et benedicite nomini eius,',
        'annuntiate de die in diem salutare eius.',
    ].join('\n'),
};
