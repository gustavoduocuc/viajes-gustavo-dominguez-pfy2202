import { renderHook, waitFor } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { destinationsEmpty, destinationsFailWith } from '../mocks/scenarios';
import { server } from '../mocks/server';
import { useDestination } from './useDestination';
import { useDestinations } from './useDestinations';

test('the list goes from loading to success', async () => {
  server.use(http.get('/api/destinations', () => HttpResponse.json([{ slug: 'cusco' }])));

  const { result } = renderHook(() => useDestinations());

  expect(result.current.status).toBe('loading');
  await waitFor(() => expect(result.current.status).toBe('success'));
  expect(result.current.data).toEqual([{ slug: 'cusco' }]);
});

test('an empty list is the empty state', async () => {
  server.use(destinationsEmpty());

  const { result } = renderHook(() => useDestinations());

  await waitFor(() => expect(result.current.status).toBe('empty'));
});

test('a failing list is the error state', async () => {
  server.use(destinationsFailWith(500));

  const { result } = renderHook(() => useDestinations());

  await waitFor(() => expect(result.current.status).toBe('error'));
  expect(result.current.error.status).toBe(500);
});

test('leaving before the answer does not update anything', async () => {
  let requestStarted = false;
  let requestAborted = false;
  server.use(
    http.get('/api/destinations', async (info) => {
      requestStarted = true;
      info.request.signal.addEventListener('abort', () => {
        requestAborted = true;
      });
      await delay('infinite');
    })
  );

  const { unmount } = renderHook(() => useDestinations());
  await waitFor(() => expect(requestStarted).toBe(true));
  unmount();

  await waitFor(() => expect(requestAborted).toBe(true));
});

test('changing the slug goes back to loading and loads the new one', async () => {
  server.use(http.get('/api/destinations/:slug', (info) => HttpResponse.json({ slug: info.params.slug })));

  const { result, rerender } = renderHook((props) => useDestination(props.slug), {
    initialProps: { slug: 'cusco' },
  });
  await waitFor(() => expect(result.current.data).toEqual({ slug: 'cusco' }));

  rerender({ slug: 'roma' });

  expect(result.current.status).toBe('loading');
  await waitFor(() => expect(result.current.data).toEqual({ slug: 'roma' }));
});
