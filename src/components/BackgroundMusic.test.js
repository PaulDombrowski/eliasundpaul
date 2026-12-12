import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import BackgroundMusic from './BackgroundMusic';

let play, pause;
beforeEach(() => {
  localStorage.clear();
  play = jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  pause = jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => { play.mockRestore(); pause.mockRestore(); });

test('tries autoplay, loops the song, and remembers an explicit mute', () => {
  const { container } = render(<BackgroundMusic/>);
  const audio = container.querySelector('audio');
  expect(play).toHaveBeenCalledTimes(1);
  expect(audio).toHaveAttribute('loop');
  fireEvent.playing(audio);
  fireEvent.click(screen.getByRole('button', { name: 'Musik ausschalten' }));
  expect(audio.muted).toBe(true);
  expect(localStorage.getItem('christmas-music-enabled')).toBe('false');
  fireEvent.pointerDown(document.body);
  expect(play).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button', { name: 'Musik einschalten' }));
  expect(audio.muted).toBe(false);
  expect(play).toHaveBeenCalledTimes(2);
});

test('blocked autoplay can be started by tapping the speaker', async () => {
  play.mockRejectedValueOnce(new Error('Autoplay blocked'));
  const { container } = render(<BackgroundMusic/>);
  await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
  expect(screen.getByRole('button', { name: 'Musik einschalten' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Musik einschalten' }));
  expect(play).toHaveBeenCalledTimes(2);
  fireEvent.playing(container.querySelector('audio'));
  expect(screen.getByRole('button', { name: 'Musik ausschalten' })).toHaveAttribute('aria-pressed', 'true');
});

test('a remembered mute is respected on the next visit', () => {
  localStorage.setItem('christmas-music-enabled', 'false');
  const { container } = render(<BackgroundMusic/>);
  expect(play).not.toHaveBeenCalled();
  expect(container.querySelector('audio').muted).toBe(true);
});
