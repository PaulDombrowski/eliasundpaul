import { fireEvent, render, screen } from '@testing-library/react';
import WeirdVideoBackground from './WeirdVideoBackground';

test('blocked autoplay offers an accessible custom play button and retries on tap', async () => {
  const play = jest.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('Autoplay blocked'));
  try {
    const { container } = render(<WeirdVideoBackground/>);
    const video = container.querySelector('video');
    fireEvent.canPlay(video);
    const button = await screen.findByRole('button', { name: 'Video starten' });
    expect(button.querySelector('svg')).not.toBeNull();
    play.mockResolvedValue();
    fireEvent.click(button);
    expect(play).toHaveBeenCalledTimes(2);
    fireEvent.playing(video);
    expect(screen.queryByRole('button', { name: 'Video starten' })).not.toBeInTheDocument();
  } finally {
    play.mockRestore();
  }
});
