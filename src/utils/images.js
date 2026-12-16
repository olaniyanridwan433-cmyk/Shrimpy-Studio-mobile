import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

// Opens the phone's gallery. Returns the chosen asset, or null when the user cancels.
// Throws when the picker cannot open (for example photo access was denied).
export async function pickImage() {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 1,
    exif: false,
  });
  if (res.canceled || !res.assets || !res.assets.length) return null;
  return res.assets[0];
}

// Shrinks big phone photos BEFORE upload: saves data, server time and memory on 2GB devices.
export async function compressImage(asset, maxWidth, quality = 0.8) {
  const actions = asset.width && asset.width > maxWidth ? [{ resize: { width: maxWidth } }] : [];
  const out = await ImageManipulator.manipulateAsync(asset.uri, actions, {
    compress: quality,
    format: ImageManipulator.SaveFormat.JPEG,
  });
  return out; // { uri, width, height }
}

// React Native's FormData accepts { uri, name, type } for files.
export function appendFile(formData, field, uri, { name = 'image.jpg', type = 'image/jpeg' } = {}) {
  formData.append(field, { uri, name, type });
}
