import { act, render } from '@testing-library/react';
import ScrollEffects from './ScrollEffects';

test('cards restart their rotation when they enter the viewport again', () => {
  const original = window.IntersectionObserver;
  const observers = [];
  window.IntersectionObserver = jest.fn(function (callback) {
    this.observe = jest.fn();
    this.unobserve = jest.fn();
    this.disconnect = jest.fn();
    observers.push({ callback, observer: this });
  });
  try {
    const { container, unmount } = render(<><button className="chapter-card"/><ScrollEffects/></>);
    const card = container.querySelector('.chapter-card');
    const visibility = observers[1];
    expect(visibility.observer.observe).toHaveBeenCalledWith(card);
    expect(card).not.toHaveClass('is-visible');
    act(() => visibility.callback([{ target: card, isIntersecting: true }]));
    expect(card).toHaveClass('is-visible');
    act(() => visibility.callback([{ target: card, isIntersecting: false }]));
    expect(card).not.toHaveClass('is-visible');
    act(() => visibility.callback([{ target: card, isIntersecting: true }]));
    expect(card).toHaveClass('is-visible');
    unmount();
    expect(visibility.observer.disconnect).toHaveBeenCalled();
  } finally {
    window.IntersectionObserver = original;
  }
});
