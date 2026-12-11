import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { tracks } from './archiveData';

beforeEach(() => {
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

test('video opens the page with a scroll link to the red archive', () => {
  const { container } = render(<App />);
  expect(screen.getByRole('link', { name: 'Zum Postkartenarchiv scrollen' })).toHaveAttribute('href', '#postcard-archive');
  const video = container.querySelector('video');
  expect(video).toHaveAttribute('playsinline');
  expect(video).toHaveAttribute('autoplay');
  expect(video.muted).toBe(true);
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
  expect(video).toHaveAttribute('loop');
  expect(video).toHaveAttribute('poster', '/video-poster.jpg');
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

test('video retries autoplay when loaded and restored without a click', () => {
  const { container } = render(<App />);
  const video = container.querySelector('video');
  HTMLMediaElement.prototype.play.mockClear();
  fireEvent.loadedData(video);
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
  fireEvent(window, new Event('pageshow'));
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
});

test('video retries a rejected autoplay request without user interaction', async () => {
  jest.useFakeTimers();
  HTMLMediaElement.prototype.play.mockRejectedValueOnce(new DOMException('Loading interrupted', 'AbortError'));
  const { unmount } = render(<App />);
  await Promise.resolve();
  HTMLMediaElement.prototype.play.mockClear();
  jest.advanceTimersByTime(750);
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
  unmount();
  HTMLMediaElement.prototype.play.mockClear();
  jest.advanceTimersByTime(1500);
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  jest.useRealTimers();
});
