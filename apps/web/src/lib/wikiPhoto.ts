/**
 * A photo for a place that has none, from the Wikipedia article at the same spot whose title
 * matches its name. Being strict leaves some places without a photo, which beats a wrong one.
 */
const IGNORE = new Set(['the', 'of', 'and', 'shri', 'sri', 'mandir', 'temple']);
const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/\(.*?\)|,.*$|'/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !IGNORE.has(w));

const found = new Map<string, Promise<string | null>>();

export function wikiPhoto(name: string, lat: number, lng: number): Promise<string | null> {
  const key = `${name}|${lat}|${lng}`;
  let photo = found.get(key);
  if (!photo) {
    const query = new URLSearchParams({
      action: 'query',
      format: 'json',
      origin: '*',
      generator: 'geosearch',
      ggscoord: `${lat}|${lng}`,
      ggsradius: '2000',
      ggslimit: '50',
      prop: 'pageimages',
      piprop: 'thumbnail',
      pithumbsize: '640',
      pilimit: '50',
    });
    photo = fetch(`https://en.wikipedia.org/w/api.php?${query}`)
      .then((r) => r.json())
      .then((data: { query?: { pages?: Record<string, Page> } }) => {
        const wanted = words(name);
        const match = Object.values(data.query?.pages ?? {}).find((page) => {
          const title = words(page.title);
          const shared = title.filter((w) => wanted.includes(w)).length;
          return (
            page.thumbnail && shared > 0 && shared / Math.max(title.length, wanted.length) > 0.5
          );
        });
        return match?.thumbnail?.source ?? null;
      })
      .catch(() => {
        found.delete(key);
        return null;
      });
    found.set(key, photo);
  }
  return photo;
}

interface Page {
  title: string;
  thumbnail?: { source: string };
}
