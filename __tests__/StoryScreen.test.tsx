import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import StoryScreen from '../src/screens/StoryScreen';
import { ThemeProvider } from '../src/context/ThemeContext';
import { BUNDLED_STORIES } from '../src/stories';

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
