import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

import type { Bucket } from './files';
import { supabase } from './supabase';

// Attachments for homework and notices: one PDF or image, at most 5 MB (the storage
// buckets refuse anything else). Photos are compressed by the picker before upload.
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const PHOTO_QUALITY = 0.6; // JPEG quality: a phone photo of a page ends up well under 1 MB

export type PickedFile = { uri: string; name: string; mimeType: string; size: number | null };

export class FileProblem extends Error {}

function check(file: PickedFile): PickedFile {
  if (!ALLOWED_TYPES.includes(file.mimeType)) {
    throw new FileProblem('Only PDF, JPG, PNG or WEBP files can be attached.');
  }
  if (file.size !== null && file.size > MAX_FILE_BYTES) {
    throw new FileProblem('This file is larger than 5 MB. Choose a smaller one.');
  }
  return file;
}

// A PDF or image from the phone's files. null if the teacher cancelled.
export async function pickDocument(): Promise<PickedFile | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ALLOWED_TYPES,
    copyToCacheDirectory: true,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  return check({
    uri: asset.uri,
    name: asset.name,
    mimeType: asset.mimeType ?? 'application/octet-stream',
    size: asset.size ?? null,
  });
}

// A photo from the camera or the gallery, compressed to JPEG. null if cancelled.
export async function pickPhoto(source: 'camera' | 'library'): Promise<PickedFile | null> {
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      throw new FileProblem('Camera permission is off. Allow it in the phone settings.');
    }
  }
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: PHOTO_QUALITY,
  };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled) return null;
  const asset = result.assets[0];
  return check({
    uri: asset.uri,
    name: asset.fileName ?? `photo-${Date.now()}.jpg`,
    mimeType: asset.mimeType ?? 'image/jpeg',
    size: asset.fileSize ?? null,
  });
}

const EXTENSIONS: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// <class_id>/<random>/<file name>: the class folder is what the storage rules check,
// the random folder makes the path impossible to guess, and parents see the file's own
// name (only safe characters kept).
export function storagePath(classId: string, file: Pick<PickedFile, 'name' | 'mimeType'>) {
  const random = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  const extension = EXTENSIONS[file.mimeType] ?? 'bin';
  const base =
    file.name
      .replace(/\.[^.]*$/, '')
      .replace(/[^A-Za-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'file';
  return `${classId}/${random}/${base}.${extension}`;
}

// Uploads the file and returns its storage path.
export async function uploadFile(bucket: Bucket, classId: string, file: PickedFile) {
  const body = await (await fetch(file.uri)).arrayBuffer();
  if (body.byteLength > MAX_FILE_BYTES) {
    throw new FileProblem('This file is larger than 5 MB. Choose a smaller one.');
  }
  const path = storagePath(classId, file);
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, body, { contentType: file.mimeType });
  if (error) throw error;
  return path;
}

// Removing an old attachment is best effort: a leftover file is harmless (nobody can
// open it once no homework or notice points to it).
export async function removeFile(bucket: Bucket, path: string) {
  await supabase.storage.from(bucket).remove([path]);
}

// What the form holds for its one attachment: the file already saved (when editing),
// a newly picked file, and whether the saved one was removed.
export type AttachmentState = {
  existingPath: string | null;
  picked: PickedFile | null;
  removed: boolean;
};

export const NO_ATTACHMENT: AttachmentState = { existingPath: null, picked: null, removed: false };

// Uploads a newly picked file (if any), then saves the record with the right path.
// If saving fails, the new upload is removed again; once saved, a replaced or removed
// old file is deleted.
export async function saveWithAttachment(
  bucket: Bucket,
  classId: string,
  attachment: AttachmentState,
  save: (path: string | null) => Promise<void>,
) {
  const { existingPath, picked, removed } = attachment;
  const uploaded = picked ? await uploadFile(bucket, classId, picked) : null;
  const path = uploaded ?? (removed ? null : existingPath);
  try {
    await save(path);
  } catch (error) {
    if (uploaded) await removeFile(bucket, uploaded);
    throw error;
  }
  if (existingPath && existingPath !== path) await removeFile(bucket, existingPath);
}
