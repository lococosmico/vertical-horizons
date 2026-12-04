function bytesToBase64(bytes) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  return btoa(binary);
}

export async function exportPhotoFiles(supabase, attachments) {
  const files = [];
  for (const attachment of attachments) {
    const { data, error } = await supabase.storage.from('progress-photos').download(attachment.object_path);
    if (error || !data) throw new Error('A photo file could not be read; no partial export was downloaded.');
    if (data.size !== attachment.size_bytes) throw new Error('A photo size does not match its metadata; export cancelled.');
    const bytes = new Uint8Array(await data.arrayBuffer());
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    files.push({ ...attachment, file: {
      name: attachment.object_path.split('/').at(-1), content_type: attachment.content_type,
      size_bytes: bytes.byteLength,
      sha256: [...digest].map(byte => byte.toString(16).padStart(2, '0')).join(''),
      data_base64: bytesToBase64(bytes),
    } });
  }
  return files;
}
