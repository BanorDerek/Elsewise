import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import StoryScreen from '../src/screens/StoryScreen';
import { ThemeProvider } from '../src/context/ThemeContext';
import { ALL_STORIES as BUNDLED_STORIES } from '../src/stories/all';
import StoryStorageService from '../src/services/StoryStorageService';
import { PAID, startFakeServer } from './helpers/fakeServer';

// Every story but the built-in one is downloaded first, the way readers get it.
beforeAll(async () => {
  const server = startFakeServer({ gems: 1000 });
  await StoryStorageService.initialize();
  await StoryStorageService.unlockWithGems(PAID);
  for (const { story } of BUNDLED_STORIES) {
    if (!StoryStorageService.isBuiltin(story.id)) expect(await StoryStorageService.download(story.id)).toEqual({ ok: true });
  }
  expect(server.calls.filter((c) => c.endsWith('/content'))).toHaveLength(BUNDLED_STORIES.length - 1);
});

const allText = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map((t) => [].concat(t.props.children).join('')).join(' | ');

describe.each(BUNDLED_STORIES.map(({ story }) => [story.id, story] as const))('StoryScreen %s', (id, story) => {
  it('loads and shows the first line, with art missing or not', async () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      r = ReactTestRenderer.create(
        <ThemeProvider>
          <StoryScreen storyId={id} onExit={() => {}} />
        </ThemeProvider>,
      );
    });
    await act(async () => {
      await new Promise<void>((res) => setTimeout(res, 50));
    });
    const first = story.scenes[story.chapters[0].startSceneId].beats[0].text;
    expect(allText(r)).toContain(first);
    expect(allText(r)).toContain(story.title);
    await act(async () => {
      r.unmount();
    });
  });
});
