import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

test('only postcards and years appear before opening; a click shows playlist and isolated archive', () => {
  render(<App />);
  expect(screen.queryByRole('iframe')).not.toBeInTheDocument();
  expect(screen.queryByText('Website-Archiv 2025')).not.toBeInTheDocument();
  for (const year of [2025, 2024, 2023]) {
    const heading = screen.getByRole('heading', { name: String(year), level: 2 });
    const entry = heading.closest('section');
    const card = within(entry).getByRole('button');
    fireEvent.click(card);
    expect(card).toHaveAttribute('aria-expanded', 'true');
    expect(within(entry).getByRole('link', { name: `Playlist ${year} auf Spotify öffnen` })).toHaveAttribute('href', expect.stringContaining('open.spotify.com/playlist/'));
    const website = within(entry).getByRole('link', { name: `Alte Website ${year} öffnen` });
    expect(website).toHaveAttribute('href', `/history/${year}/index.html`);
    expect(website).toHaveAttribute('target', '_blank');
    expect(within(entry).queryByTitle(`Vorschau der Website ${year}`)).not.toBeInTheDocument();
    fireEvent.mouseEnter(website.parentElement);
    expect(within(entry).getByTitle(`Vorschau der Website ${year}`)).toHaveAttribute('src', `/history/${year}/index.html`);
    fireEvent.mouseLeave(website.parentElement);
    expect(within(entry).queryByTitle(`Vorschau der Website ${year}`)).not.toBeInTheDocument();
    fireEvent.focus(website);
    expect(within(entry).getByTitle(`Vorschau der Website ${year}`)).toBeInTheDocument();
    fireEvent.keyDown(website, { key: 'Escape' });
    expect(within(entry).queryByTitle(`Vorschau der Website ${year}`)).not.toBeInTheDocument();
    fireEvent.click(card);
    expect(within(entry).queryByTitle(`Archivierte Website ${year}`)).not.toBeInTheDocument();
  }
});

test('earlier years expose their playlists and explain missing historical pages', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: '2022: Archiv öffnen' }));
  expect(screen.getByRole('link', { name: 'Playlist 2022 auf Spotify öffnen' })).toBeInTheDocument();
  expect(screen.getByText(/keine alte Website oder Postkarte/)).toBeInTheDocument();
});
