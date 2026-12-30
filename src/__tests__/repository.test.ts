import { getDb, writeTransaction } from '@/db/db';
import { deleteMedia } from '@/db/media';
import { deleteCategory, deleteTile, updateTile } from '@/db/repository';

const mockDb = {
  execAsync: jest.fn(),
  runAsync: jest.fn(),
  getFirstAsync: jest.fn(),
  getAllAsync: jest.fn(),
  withTransactionAsync: jest.fn((task: () => Promise<void>) => task()),
  withExclusiveTransactionAsync: jest.fn((task: (txn: unknown) => Promise<void>): Promise<void> => task(mockDb)),
};

jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));
jest.mock('expo-crypto', () => ({}));
jest.mock('@/db/media', () => ({ deleteMedia: jest.fn() }));

const oldRow = { id: 't1', categoryId: 'c1', imageFile: 'old.jpg', audioFile: 'old.m4a' };
const edited = { label: 'Dog', categoryId: 'c1', emoji: null, imageFile: 'new.jpg', audioFile: 'old.m4a' };

beforeEach(() => {
  jest.clearAllMocks();
  mockDb.getFirstAsync.mockImplementation(async (sql: string) =>
    sql === 'PRAGMA user_version' ? { user_version: 0 } : oldRow,
  );
  mockDb.getAllAsync.mockResolvedValue([oldRow]);
  mockDb.runAsync.mockResolvedValue(undefined);
});

it('migrates an unversioned database when it is first opened', async () => {
  await getDb();
  expect(mockDb.execAsync).toHaveBeenCalledWith('PRAGMA user_version = 1');
});

it.each([
  ['updateTile', () => updateTile('t1', edited)],
  ['deleteTile', () => deleteTile('t1')],
  ['deleteCategory', () => deleteCategory('c1')],
])('%s keeps media when the database write fails', async (_, change) => {
  mockDb.runAsync.mockRejectedValue(new Error('disk full'));
  await expect(change()).rejects.toThrow('disk full');
  expect(deleteMedia).not.toHaveBeenCalled();
});

it('deletes only the replaced file after saving a word', async () => {
  await updateTile('t1', edited);
  expect(jest.mocked(deleteMedia).mock.calls).toEqual([['old.jpg']]);
});

it('runs exclusive transactions one at a time, even after one fails', async () => {
  const order: string[] = [];
  const first = writeTransaction(async () => {
    await new Promise<void>((resolve) => setImmediate(() => resolve()));
    order.push('first');
    throw new Error('rolled back');
  });
  const second = writeTransaction(async () => {
    order.push('second');
  });
  await expect(first).rejects.toThrow('rolled back');
  await second;
  expect(order).toEqual(['first', 'second']);
});
