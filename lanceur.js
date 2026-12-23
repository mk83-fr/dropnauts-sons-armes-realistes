// Version du mod : changer ce numéro force le navigateur à recharger audio.js.
const VERSION = "0.9.0";

export default async function setup(api) {
  const mod = await import(new URL("./audio.js?v=" + VERSION, import.meta.url).href);
  return mod.default(api);
}
