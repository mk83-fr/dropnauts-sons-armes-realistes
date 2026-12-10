export default async function setup(api) {
  const base = import.meta.url.replace(/[^/]*$/, "");
  const mod = await import(base + "audio.js?v=" + Date.now());
  return mod.default(api);
}
