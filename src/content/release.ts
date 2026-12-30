import wave from './wave.json';

export const release = {
  title: 'Forma',
  artist: 'Sonara',
  year: 2026,
  released: '30 December 2026',
  catalog: 'SNR — 001',
  genre: 'Electronica',
  audio: '/media/forma.mp3',
  artwork: '/images/forma-cover.jpg',
  duration: wave.duration,
  description:
    'Listen to Forma, an instrumental single by Sonara. Turn the moving cover, follow the beat and save a moment from the performance.',
} as const;
