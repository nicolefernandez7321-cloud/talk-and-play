import { parseBackup } from '@/db/backupFormat';

const backup = (changes: object = {}) =>
  JSON.stringify({
    app: 'talk-and-play',
    version: 1,
    categories: [{ id: 'c1', name: 'Food', emoji: '🍎', color: '#FFF' }],
    tiles: [{ id: 't1', label: 'apple', categoryId: 'c1' }],
    media: {},
    ...changes,
  });

it('fills in the optional fields of a valid backup', () => {
  expect(parseBackup(backup()).tiles[0]).toMatchObject({ emoji: null, imageFile: null, hidden: false, sortOrder: 0 });
});

it.each([
  ['text that is not JSON', 'nope', 'not a Talk & Play backup'],
  ['a newer version', backup({ version: 2 }), 'newer version'],
  ['a word in an unknown group', backup({ tiles: [{ id: 't', label: 'x', categoryId: 'zz' }] }), 'bad word'],
  ['a media path that escapes the folder', backup({ media: { '../evil': '' } }), 'bad file name'],
])('rejects %s', (_, text, message) => {
  expect(() => parseBackup(text)).toThrow(message);
});
