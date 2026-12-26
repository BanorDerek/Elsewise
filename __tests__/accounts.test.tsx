// Guest accounts in the app: linking, loading an existing player, cloud
// saves, deleting, and the reminders to link. Uses a pretend server.
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import appleAuth from '@invertase/react-native-apple-authentication';
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import AccountService from '../src/services/AccountService';
import AccountSection from '../src/components/AccountSection';
import { darkTheme } from '../src/theme/colors';
import UserDataService from '../src/services/UserDataService';

type Acc = {
  id: string;
  playerId: string;
  gems: number;
  linked: string[];
  email: null;
  ownedStories: number;
  cloudSavedAt: string | null;
};

const server = {
  accounts: new Map<string, Acc>(),
  tokens: new Map<string, string>(), // token -> account id
  identities: new Map<string, string>(), // "provider:subject" -> account id
  saves: new Map<string, unknown>(),
  devices: new Map<string, string>(),
  n: 0,
  appleSubject: 'apple-me',
};

function newAccount(): Acc {
  server.n += 1;
  const a: Acc = {
    id: `u${server.n}`,
    playerId: `AAAA-000${server.n}`,
    gems: 100,
    linked: [],
    email: null,
    ownedStories: 0,
    cloudSavedAt: null,
  };
  server.accounts.set(a.id, a);
  return a;
}
function token(id: string) {
  const t = `t-${id}-${Math.random()}`;
  server.tokens.set(t, id);
  return t;
}

beforeAll(() => {
  (NetInfo.fetch as jest.Mock).mockImplementation(async () => ({
    isConnected: true,
  }));
  global.fetch = jest.fn(async (url: string, init: RequestInit = {}) => {
    const path = String(url).replace(/^.*\/api/, '');
    const method = init.method ?? 'GET';
    const body = init.body ? JSON.parse(String(init.body)) : {};
    const auth = (
      init.headers as Record<string, string> | undefined
    )?.Authorization?.split(' ')[1];
    const me = auth
      ? server.accounts.get(server.tokens.get(auth) ?? '')
      : undefined;
    const reply = (status: number, b: unknown) => ({
      ok: status < 400,
      status,
      json: async () => b,
    });
    const ok = (data: unknown) => reply(200, { success: true, data });
    const subjectOf = (p: string) =>
      p === 'apple' ? server.appleSubject : 'other';

    if (path === '/auth/device') {
      let id = server.devices.get(body.deviceId);
      if (!id || !server.accounts.has(id)) {
        id = newAccount().id;
        server.devices.set(body.deviceId, id);
      }
      const a = server.accounts.get(id)!;
      return ok({ token: token(id), user: { id, gems: a.gems } });
    }
    if (path === '/auth/signin') {
      const id = server.identities.get(
        `${body.provider}:${subjectOf(body.provider)}`,
      );
      if (!id)
        return reply(404, {
          success: false,
          error: { code: 'no_account', message: 'none' },
        });
      server.devices.set(body.deviceId, id);
      return ok({ token: token(id), account: server.accounts.get(id) });
    }
    if (!me) return reply(401, { success: false, error: { message: 'no' } });
    if (path === '/auth/account' && method === 'GET')
      return ok({ account: me });
    if (path === '/auth/account' && method === 'DELETE') {
      server.accounts.delete(me.id);
      for (const [k, v] of server.identities)
        if (v === me.id) server.identities.delete(k);
      return ok({ deleted: true });
    }
    if (path === '/auth/link') {
      const key = `${body.provider}:${subjectOf(body.provider)}`;
      const owner = server.identities.get(key);
      if (owner && owner !== me.id) {
        return reply(409, {
          success: false,
          error: { code: 'identity_in_use', message: 'in use' },
          data: { other: server.accounts.get(owner) },
        });
      }
      server.identities.set(key, me.id);
      if (!me.linked.includes(body.provider)) me.linked.push(body.provider);
      return ok({ status: 'linked', account: me });
    }
    if (path === '/auth/save' && method === 'PUT') {
      server.saves.set(me.id, body.data);
      me.cloudSavedAt = new Date().toISOString();
      return ok({ savedAt: me.cloudSavedAt });
    }
    if (path === '/auth/save') {
      const data = server.saves.get(me.id);
      return ok({ save: data ? { data, savedAt: 'x' } : null });
    }
    if (path === '/gems/sync') return ok({ results: [], balance: me.gems });
    return reply(404, { success: false, error: { message: 'not found' } });
  }) as unknown as typeof fetch;
});

const saveKey = (story: string) => `story-save:${story}`;

describe('accounts', () => {
  it('starts as a guest with a Player ID and nothing linked', async () => {
    await UserDataService.initialize();
    await AccountService.initialize();
    const a = await AccountService.refresh();
    expect(a?.playerId).toMatch(/^AAAA-/);
    expect(AccountService.isLinked()).toBe(false);
    // In tests: iPhone with Apple available, no Google ids set, no Game Center module.
    expect(AccountService.availableProviders()).toEqual(['apple']);
  });

  it('suggests linking now and then, but not again within days', async () => {
    const seen: string[] = [];
    const off = AccountService.onNudge(r => seen.push(r));
    await AccountService.maybeNudge('chapter');
    await AccountService.maybeNudge('purchase');
    off();
    expect(seen).toEqual(['chapter']);
  });

  it('a cancelled Apple sign-in does nothing', async () => {
    (appleAuth.performRequest as jest.Mock).mockRejectedValueOnce(
      Object.assign(new Error('cancel'), { code: '1001' }),
    );
    expect(await AccountService.link('apple')).toEqual({ status: 'cancelled' });
    expect(AccountService.isLinked()).toBe(false);
  });

  it('linking keeps the guest and saves their progress to the cloud', async () => {
    await AsyncStorage.setItem(
      saveKey('neon-lagoon'),
      JSON.stringify({ storyId: 'neon-lagoon', sceneId: 'nl2' }),
    );
    await UserDataService.setOwnedItems({
      ownedChoices: ['neon-lagoon/s1/c1'],
      ownedOutfits: [],
    });
    const before = AccountService.getAccount()!.playerId;
    const r = await AccountService.link('apple');
    expect(r.status).toBe('linked');
    expect(AccountService.getAccount()!.playerId).toBe(before);
    expect(AccountService.getAccount()!.linked).toEqual(['apple']);
    const cloud = server.saves.get(AccountService.getAccount()!.id) as {
      stories: Record<string, string>;
      ownedChoices: string[];
    };
    expect(Object.keys(cloud.stories)).toEqual([saveKey('neon-lagoon')]);
    expect(cloud.ownedChoices).toEqual(['neon-lagoon/s1/c1']);
    // No more reminders once linked.
    const seen: string[] = [];
    const off = AccountService.onNudge(r2 => seen.push(r2));
    await AsyncStorage.removeItem('elsewise:account:nudges');
    await AccountService.maybeNudge('chapter');
    off();
    expect(seen).toEqual([]);
  });

  it('an Apple ID that already has a player can be loaded, replacing the guest progress here', async () => {
    // Another player (on another phone) owns this Apple ID, with a cloud save.
    const other = newAccount();
    other.gems = 420;
    other.linked = ['apple'];
    server.appleSubject = 'apple-other';
    server.identities.set('apple:apple-other', other.id);
    server.saves.set(other.id, {
      version: 1,
      savedAt: 'x',
      stories: {
        [saveKey('owambe-season')]: JSON.stringify({
          storyId: 'owambe-season',
          sceneId: 'ow4',
        }),
      },
      settings: { '@elsewise:timedChoices': 'false' },
      ownedChoices: ['owambe-season/a/b'],
      ownedOutfits: ['owambe-season/ada/gold'],
    });

    const r = await AccountService.link('apple');
    expect(r.status).toBe('in_use');
    if (r.status !== 'in_use') return;
    expect(r.other.playerId).toBe(other.playerId);
    expect(await AccountService.guestHasProgress()).toBe(true);

    const switched = await AccountService.switchTo(r.provider, r.credential);
    expect(switched.ok).toBe(true);
    expect(AccountService.getAccount()!.playerId).toBe(other.playerId);
    expect(UserDataService.getGems()).toBe(420);
    const keys = (await AsyncStorage.getAllKeys()).filter(k =>
      k.startsWith('story-save:'),
    );
    expect(keys).toEqual([saveKey('owambe-season')]);
    expect(await AsyncStorage.getItem('@elsewise:timedChoices')).toBe('false');
    expect(UserDataService.getOwnedItems()).toEqual({
      ownedChoices: ['owambe-season/a/b'],
      ownedOutfits: ['owambe-season/ada/gold'],
    });
    // From now on this phone's requests are that player's.
    expect((await AccountService.refresh())!.id).toBe(other.id);
  });

  it('Settings shows the Player ID, link status and Delete account', async () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      r = ReactTestRenderer.create(
        <AccountSection theme={darkTheme} isDarkMode />,
      );
    });
    const text = r.root
      .findAllByType(Text)
      .map(t => [].concat(t.props.children).join(''))
      .join(' | ');
    expect(text).toContain(AccountService.getAccount()!.playerId);
    expect(text).toContain('Linked to Apple');
    expect(text).toContain('Delete account');
    expect(text).not.toContain('Keep your progress safe');
    act(() => r.unmount());
  });

  it('deleting the account wipes progress here and starts a new guest', async () => {
    const old = AccountService.getAccount()!;
    const r = await AccountService.deleteAccount();
    expect(r.ok).toBe(true);
    expect(
      (await AsyncStorage.getAllKeys()).filter(k =>
        k.startsWith('story-save:'),
      ),
    ).toEqual([]);
    expect(UserDataService.getOwnedItems()).toEqual({
      ownedChoices: [],
      ownedOutfits: [],
    });
    const fresh = await AccountService.refresh();
    expect(fresh!.id).not.toBe(old.id);
    expect(fresh!.linked).toEqual([]);
    expect(UserDataService.getGems()).toBe(100);

    // Settings now asks the new guest to keep their progress safe.
    let view!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      view = ReactTestRenderer.create(
        <AccountSection theme={darkTheme} isDarkMode />,
      );
    });
    const text = view.root
      .findAllByType(Text)
      .map(t => [].concat(t.props.children).join(''))
      .join(' | ');
    expect(text).toContain('Keep your progress safe');
    expect(text).toContain(fresh!.playerId);
    act(() => view.unmount());
  });
});
