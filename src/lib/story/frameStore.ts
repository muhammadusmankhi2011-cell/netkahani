/**
 * Loads the street's frames and keeps a small number of them ready to draw.
 *
 * Two levels, to keep memory low:
 *  - the downloaded files (compressed, about 300 KB each) are all kept;
 *  - only a window around where you are is decoded into pictures the canvas can
 *    draw (about 21 MB each at 2880 wide; see lib/story/frameSize.ts), and pictures
 *    far away are thrown away again.
 *
 * Download order: where you are, then every 8th frame (so any jump has something
 * close to show), then the rest, nearest first.
 */
export type FrameStoreOptions = {
  urls: string[];
  /** How many decoded pictures to keep. */
  budget: number;
  /** Something new is ready: draw again. */
  onReady: () => void;
};

const KEY_EVERY = 8;

/** How many frame downloads are under way. The quality sampler does not judge the page while it loads. */
let downloading = 0;
export const framesDownloading = () => downloading > 0;

export class FrameStore {
  private blobs: Array<Blob | undefined>;
  private pictures = new Map<number, ImageBitmap>();
  private fetching = new Set<number>();
  private decoding = new Set<number>();
  private failed = new Set<number>();
  private at = 0;
  private ahead = 1;
  private stopped = false;
  private resting = false;
  private pumping: ReturnType<typeof setTimeout> | undefined;
  private abort = new AbortController();

  constructor(private options: FrameStoreOptions) {
    this.blobs = new Array(options.urls.length);
  }

  /** The reader is at frame `index`: fetch and decode around it. */
  moveTo(index: number) {
    if (index !== this.at) this.ahead = index > this.at ? 1 : -1;
    this.at = index;
    this.resting = false;
    // Not now: this is called from inside a drawing frame. Fetching and decoding start right after it.
    this.pumping ??= setTimeout(() => {
      this.pumping = undefined;
      this.pump();
    });
  }

  /** The street is out of sight: give back the memory, keeping only the pictures closest to coming back. */
  trim(keep = 2) {
    clearTimeout(this.pumping);
    this.pumping = undefined;
    this.resting = true;
    this.evict(keep);
  }

  get(index: number): ImageBitmap | undefined {
    return this.pictures.get(index);
  }

  /** The closest decoded picture, preferring one behind (it can be stretched forward without gaps). */
  nearest(index: number): number | null {
    for (let i = index; i >= 0; i--) if (this.pictures.has(i)) return i;
    for (let i = index + 1; i < this.options.urls.length; i++) if (this.pictures.has(i)) return i;
    return null;
  }

  get counts() {
    return { downloaded: this.blobs.filter(Boolean).length, decoded: this.pictures.size, total: this.options.urls.length };
  }

  dispose() {
    this.stopped = true;
    clearTimeout(this.pumping);
    this.abort.abort();
    this.pictures.forEach((picture) => picture.close());
    this.pictures.clear();
  }

  private pump() {
    if (this.stopped) return;
    this.pumpFetch();
    this.pumpDecode();
  }

  private nextToFetch(): number | null {
    const free = (i: number) => !this.blobs[i] && !this.fetching.has(i) && !this.failed.has(i);
    const total = this.options.urls.length;
    if (free(this.at)) return this.at;
    const byDistance = (list: number[]) => list.filter(free).sort((a, b) => Math.abs(a - this.at) - Math.abs(b - this.at))[0];
    const all = Array.from({ length: total }, (_, i) => i);
    return byDistance(all.filter((i) => i % KEY_EVERY === 0 || i === total - 1)) ?? byDistance(all) ?? null;
  }

  private pumpFetch() {
    while (this.fetching.size < 4) {
      const index = this.nextToFetch();
      if (index === null) return;
      this.fetching.add(index);
      downloading++;
      fetch(this.options.urls[index], { signal: this.abort.signal })
        .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(String(response.status)))))
        .then((blob) => {
          this.blobs[index] = blob;
        })
        // A frame that will not load is skipped; its neighbour is shown instead.
        .catch(() => this.failed.add(index))
        .finally(() => {
          this.fetching.delete(index);
          downloading--;
          this.pump();
        });
    }
  }

  /** The frames worth having decoded, most urgent first: here, then ahead, then a little behind. */
  private wanted(): number[] {
    const list = [this.at, this.at + this.ahead, this.at - this.ahead];
    for (let k = 2; k < this.options.budget - 2; k++) list.push(this.at + this.ahead * k);
    return list.filter((i) => i >= 0 && i < this.options.urls.length).slice(0, this.options.budget);
  }

  private pumpDecode() {
    if (this.resting) return;
    const wanted = this.wanted();
    // Before this window is downloaded, the nearest downloaded frame stands in.
    if (this.pictures.size === 0 && !this.blobs[this.at]) {
      const stand = this.blobs.findIndex(Boolean);
      if (stand >= 0) wanted.unshift(stand);
    }
    for (const index of wanted) {
      if (this.decoding.size >= 3) return;
      const blob = this.blobs[index];
      if (!blob || this.pictures.has(index) || this.decoding.has(index)) continue;
      this.decoding.add(index);
      // Always at the file's own size: asking for a smaller picture here makes the processor resize every
      // frame, which measured as far more work than it saved. The canvas shrinks it when drawing.
      createImageBitmap(blob)
        .then((picture) => {
          if (this.stopped) return picture.close();
          this.pictures.set(index, picture);
          this.evict();
          this.options.onReady();
        })
        .catch(() => this.failed.add(index))
        .finally(() => {
          this.decoding.delete(index);
          this.pumpDecode();
        });
    }
  }

  private evict(keep = this.options.budget) {
    while (this.pictures.size > keep) {
      const far = [...this.pictures.keys()].sort((a, b) => Math.abs(b - this.at) - Math.abs(a - this.at))[0];
      this.pictures.get(far)?.close();
      this.pictures.delete(far);
    }
  }
}
