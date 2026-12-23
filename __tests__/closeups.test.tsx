import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { artUsedBy, validateStory } from '../src/engine/validateStory';
import { STORIES_BY_ID } from '../src/stories';
import { Story } from '../src/engine/types';
import CloseupOverlay from '../src/components/CloseupOverlay';
import { getItem } from '../src/assets';

const part1 = STORIES_BY_ID['owambe-season'];
const part2 = STORIES_BY_ID['owambe-season-2'];

describe('clue close-ups', () => {
  it('Part 1 shows the same bracelet picture when it is spotted again', () => {
    const uses = Object.values(part1.scenes).flatMap(s =>
      s.beats.filter(b => b.closeup?.item === 'coral_bracelet'),
    );
    expect(uses.length).toBeGreaterThanOrEqual(3);
    expect(artUsedBy(part1).items).toEqual(
      expect.arrayContaining(['coral_bracelet', 'red_heel']),
    );
  });

  it('Part 2 lists its own close-ups', () => {
    expect(artUsedBy(part2).items).toEqual(
      expect.arrayContaining(['orchid_card', 'dapo_transfer']),
    );
  });

  it('rejects a close-up with no caption or a badly named item', () => {
    const scene = Object.values(part1.scenes)[0];
    const broken: Story = {
      ...part1,
      scenes: {
        ...part1.scenes,
        [scene.id]: {
          ...scene,
          beats: [
            { ...scene.beats[0], closeup: { item: 'Bad Name', caption: ' ' } },
            ...scene.beats.slice(1),
          ],
        },
      },
    };
    const errors = validateStory(broken).errors.join('\n');
    expect(errors).toMatch(/lower_snake_case/);
    expect(errors).toMatch(/no caption/);
  });

  it('is skipped when the picture has not been made yet', () => {
    expect(getItem('owambe-season', 'not_made_yet')).toBeNull();
  });

  it('closes on "Back to the story"', () => {
    const onClose = jest.fn();
    let tree: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      tree = ReactTestRenderer.create(
        <CloseupOverlay
          image={{ uri: 'x' }}
          caption="Coral beads."
          background={{ uri: 'y' }}
          onClose={onClose}
        />,
      );
    });
    const button = tree!.root.findAll(
      n =>
        n.props.accessibilityLabel === 'Back to the story' && n.props.onPress,
    )[0];
    act(() => button.props.onPress());
    expect(onClose).toHaveBeenCalled();
    act(() => tree!.unmount());
  });
});
