import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { tracks } from './archiveData';

beforeEach(() => {
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  jest.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('Autoplay blocked'));
  jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

test('hero uses a muted inline video loop', () => {
  const { container } = render(<App />);
  expect(screen.getByRole('link', { name: 'Zum Postkartenarchiv scrollen' })).toHaveAttribute('href', '#postcard-archive');
  expect(container.querySelector('.hero-film')).toHaveAttribute('src', '/hero-smooth.mp4');
  expect(container.querySelector('.hero-film').tagName).toBe('VIDEO');
  expect(container.querySelector('video')).toHaveAttribute('autoplay');
  expect(container.querySelector('video')).toHaveAttribute('playsinline');
  expect(container.querySelector('video').muted).toBe(true);
  expect(container.querySelector('video')).toHaveAttribute('loop');
  expect(container.querySelectorAll('.chapter-window video')).toHaveLength(3);
  container.querySelectorAll('.chapter-window video').forEach((video, index) => {
    expect(video).toHaveAttribute('src', `/window-${[2, 4, 3][index]}.mp4`);
    expect(video).toHaveAttribute('poster', `/window-${[2, 4, 3][index]}-poster.jpg`);
    expect(video).toHaveAttribute('preload', 'none');
    expect(video).not.toHaveAttribute('autoplay');
  });
  expect(screen.getByRole('main', { name: 'Unser Weihnachtsarchiv' })).toHaveAttribute('id', 'postcard-archive');
  expect(screen.queryByRole('button', { name: 'Alte Playlists' })).not.toBeInTheDocument();
});

test('each year shows its title, postcard, disclosure and links in order', () => {
  render(<App />);
  for (const year of [2025, 2024, 2023]) {
    const chapter = screen.getByRole('heading', { name: String(year) }).closest('section');
    const card = within(chapter).getByRole('button', { name: `Postkarte ${year}: Drehung anhalten` });
    expect(within(chapter).getByAltText(`Postkarte ${year}, Vorderseite`)).toBeInTheDocument();
    const disclosure = chapter.querySelector('details');
    expect(disclosure).not.toHaveAttribute('open');
    fireEvent.click(within(chapter).getByText('Trackliste', { exact: false, selector: 'summary' }));
    expect(disclosure).toHaveAttribute('open');
    expect(within(disclosure).getAllByRole('listitem', { hidden: true })).toHaveLength(tracks[year].length);
    expect(within(chapter).getByRole('link', { name: `Playlist ${year} auf Spotify öffnen` })).toHaveAttribute('href', expect.stringContaining('open.spotify.com/playlist/'));
    expect(within(chapter).getByRole('link', { name: `Website ${year}` })).toHaveAttribute('href', `/history/${year}/index.html`);
    fireEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'false');
  }
});

test('current edition shows supplied artwork, Spotify link and 26 tracks in order', () => {
  render(<App />);
  expect(screen.getByText('we received these bangers as mary received jesus')).toBeInTheDocument();
  expect(screen.getByAltText('Postkarte 2026, Vorderseite')).toHaveAttribute('src', '/9.png');
  expect(screen.getByAltText('Postkarte 2026, Rückseite')).toHaveAttribute('src', '/10.png');
  expect(screen.getByRole('link', { name: 'Playlist 2026 auf Spotify öffnen' })).toHaveAttribute('href', 'https://open.spotify.com/playlist/6ZflQDAvfWDPdYR4b1sovi');
  const chapter = screen.getByRole('heading', { name: '2026' }).closest('section');
  const songs = within(chapter).getAllByRole('listitem', { hidden: true });
  expect(songs).toHaveLength(26);
  expect(songs[0]).toHaveTextContent('Green Bird – Gabriela Robin');
  expect(songs[25]).toHaveTextContent('Vela Pulsar (Ave Maria by Bach/Gounod) – Lambs and Fish');
});

test('early years keep tracklists and playlist links without fake artwork', () => {
  render(<App />);
  for (const year of [2022, 2021]) {
    const chapter = screen.getByRole('heading', { name: String(year) }).closest('section');
    expect(within(chapter).queryByRole('img')).not.toBeInTheDocument();
    expect(within(chapter).getByRole('link', { name: `Playlist ${year} auf Spotify öffnen` })).toBeInTheDocument();
    expect(chapter.querySelector('details')).not.toHaveAttribute('open');
  }
});
