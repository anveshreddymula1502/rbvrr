import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

import { supabase } from '@/lib/supabase';

import {
  FileProblem,
  NO_ATTACHMENT,
  pickDocument,
  pickPhoto,
  saveWithAttachment,
  storagePath,
} from '../upload';

jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const upload = jest.fn();
const remove = jest.fn();
const photo = { uri: 'file:///photo.jpg', name: 'photo.jpg', mimeType: 'image/jpeg', size: 1000 };

beforeEach(() => {
  jest.clearAllMocks();
  upload.mockResolvedValue({ error: null });
  remove.mockResolvedValue({ error: null });
  (supabase.storage.from as jest.Mock).mockReturnValue({ upload, remove });
  globalThis.fetch = jest
    .fn()
    .mockResolvedValue({ arrayBuffer: async () => new ArrayBuffer(1000) });
});

test('files go in the class folder, in a random folder, keeping a safe file name', () => {
  const pdf = { name: 'Fractions worksheet (1).PDF', mimeType: 'application/pdf' };
  expect(storagePath('c5', pdf)).toMatch(/^c5\/[a-z0-9]+\/Fractions-worksheet-1\.pdf$/);
  expect(storagePath('c5', pdf)).not.toBe(storagePath('c5', pdf));
  expect(storagePath('c5', { name: '???.jpg', mimeType: 'image/jpeg' })).toMatch(/\/file\.jpg$/);
});

test('a file over 5 MB or of another type is refused with a clear message', async () => {
  (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file:///big.pdf', name: 'big.pdf', mimeType: 'application/pdf', size: 6e6 }],
  });
  await expect(pickDocument()).rejects.toThrow('larger than 5 MB');

  (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file:///a.docx', name: 'a.docx', mimeType: 'application/msword', size: 10 }],
  });
  await expect(pickDocument()).rejects.toBeInstanceOf(FileProblem);
});

test('camera asks for permission and compresses the photo', async () => {
  (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValue({ granted: false });
  await expect(pickPhoto('camera')).rejects.toThrow('Camera permission is off');

  (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true });
  (ImagePicker.launchCameraAsync as jest.Mock).mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file:///p.jpg', fileName: null, mimeType: 'image/jpeg', fileSize: 500000 }],
  });
  const file = await pickPhoto('camera');
  expect(file).toMatchObject({ uri: 'file:///p.jpg', mimeType: 'image/jpeg', size: 500000 });
  expect(ImagePicker.launchCameraAsync).toHaveBeenCalledWith(
    expect.objectContaining({ quality: 0.6 }),
  );
});

test('a cancelled pick changes nothing', async () => {
  (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValue({ canceled: true });
  await expect(pickDocument()).resolves.toBeNull();
});

test('a new file is uploaded and its path saved; a replaced file is removed', async () => {
  const save = jest.fn().mockResolvedValue(undefined);
  await saveWithAttachment(
    'homework',
    'c5',
    { existingPath: 'c5/old.pdf', picked: photo, removed: false },
    save,
  );
  expect(upload).toHaveBeenCalledWith(
    expect.stringMatching(/^c5\/[a-z0-9]+\/photo\.jpg$/),
    expect.any(ArrayBuffer),
    {
      contentType: 'image/jpeg',
    },
  );
  expect(save).toHaveBeenCalledWith(upload.mock.calls[0][0]);
  expect(remove).toHaveBeenCalledWith(['c5/old.pdf']);
});

test('if saving fails, the new upload is removed again and the old file kept', async () => {
  const save = jest.fn().mockRejectedValue(new Error('offline'));
  await expect(
    saveWithAttachment(
      'homework',
      'c5',
      { existingPath: 'c5/old.pdf', picked: photo, removed: false },
      save,
    ),
  ).rejects.toThrow('offline');
  expect(remove).toHaveBeenCalledWith([upload.mock.calls[0][0]]);
  expect(remove).not.toHaveBeenCalledWith(['c5/old.pdf']);
});

test('keeping or removing the saved file', async () => {
  const save = jest.fn().mockResolvedValue(undefined);
  await saveWithAttachment('notices', 'c5', { ...NO_ATTACHMENT, existingPath: 'c5/old.pdf' }, save);
  expect(save).toHaveBeenLastCalledWith('c5/old.pdf');
  expect(remove).not.toHaveBeenCalled();

  await saveWithAttachment(
    'notices',
    'c5',
    { existingPath: 'c5/old.pdf', picked: null, removed: true },
    save,
  );
  expect(save).toHaveBeenLastCalledWith(null);
  expect(remove).toHaveBeenCalledWith(['c5/old.pdf']);
  expect(upload).not.toHaveBeenCalled();
});
