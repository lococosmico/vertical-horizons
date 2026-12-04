import test from 'node:test';
import assert from 'node:assert/strict';
import { exportPhotoFiles } from '../src/my-progress/export-photos.js';

const attachment={id:'a1',user_id:'user-1',activity_id:'act-1',object_path:'user-1/act-1/photo.webp',content_type:'image/webp',size_bytes:5};
const client=blob=>({storage:{from:bucket=>({download:async path=>{assert.equal(bucket,'progress-photos');assert.equal(path,attachment.object_path);return {data:blob,error:null};}})}});

test('exports authenticated photo bytes with their size and checksum',async()=>{
  const [row]=await exportPhotoFiles(client(new Blob(['hello'],{type:'image/webp'})),[attachment]);
  assert.equal(row.file.name,'photo.webp');
  assert.equal(row.file.content_type,'image/webp');
  assert.equal(row.file.size_bytes,5);
  assert.equal(row.file.data_base64,'aGVsbG8=');
  assert.equal(row.file.sha256,'2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824');
  assert.equal(row.user_id,'user-1');
});

test('fails the whole export on unreadable or inconsistent photo data',async()=>{
  const failed={storage:{from:()=>({download:async()=>({data:null,error:new Error('denied')})})}};
  await assert.rejects(()=>exportPhotoFiles(failed,[attachment]),/no partial export/);
  await assert.rejects(()=>exportPhotoFiles(client(new Blob(['no'],{type:'image/webp'})),[attachment]),/size does not match/);
});
