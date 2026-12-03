// Fail before expensive Windows packaging if the committed JS and Rust bindings diverge.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const manifest = JSON.parse(read('../package.json'));
const npmLock = JSON.parse(read('../package-lock.json'));
const cargoLock = read('../src-tauri/Cargo.lock');
function majorMinor(version) {
  assert.match(version, /^\d+\.\d+\.\d+$/, 'Expected stable exact version');
  return version.split('.').slice(0, 2).join('.');
}
for (const [crate, js] of [['tauri','@tauri-apps/api'],['tauri-plugin-dialog','@tauri-apps/plugin-dialog']]) {
  const versions = [...cargoLock.matchAll(/\[\[package\]\]\s+name = "([^"]+)"\s+version = "([^"]+)"/g)].filter(m => m[1] === crate).map(m => m[2]);
  assert.equal(versions.length, 1, 'Expected one locked Rust version for '+crate);
  const version = npmLock.packages['node_modules/'+js]?.version;
  assert.equal(manifest.dependencies[js], version, 'JS binding must be exactly pinned: '+js);
  assert.equal(majorMinor(versions[0]), majorMinor(version), 'Tauri binding mismatch: '+crate+' / '+js);
  console.log('Tauri alignment PASS: '+crate+' '+versions[0]+' / '+js+' '+version);
}
