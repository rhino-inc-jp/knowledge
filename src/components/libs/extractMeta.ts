import { NextResponse } from "next/server";

type CheerioAPI = import("cheerio").CheerioAPI;

// ふだんの取得で送るヘッダー（これまでと同じ）
const DEFAULT_HEADERS = {
  "user-agent":
    "Mozilla/5.0 (compatible; MetaFetcher/1.0; +https://example.com)",
  accept: "text/html,application/xhtml+xml",
};

// 403 で断られたときに 1 回だけ使う、一般的なブラウザ（Chrome）と同じヘッダー
const BROWSER_HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "accept-language": "ja,en-US;q=0.9,en;q=0.8",
};

async function tryYoutubeOEmbed(url: URL) {
  // youtube.com と短縮URL（youtu.be）は、重いHTMLを読まずに oEmbed で取得する
  if (!url.hostname.includes("youtube.com") && url.hostname !== "youtu.be") {
    return null;
  }

  const embedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
    url.toString()
  )}&format=json`;

  const response = await fetch(embedUrl);

  if (!response.ok) return null;

  const data = await response.json();

  return {
    title: data.title,
    description: "",
    image: data.thumbnail_url,
  };
}

/**
 * URLからtitle,desc,image
 */
function pickMeta($: CheerioAPI, base: URL) {
  const get = (sel: string) => $(sel).attr("content") || "";
  const txt = (sel: string) => $(sel).text().trim();
  const firstNonEmpty = (...vals: string[]) => vals.find(Boolean) || "";

  const title = firstNonEmpty(
    get('meta[property="og:title"]'),
    get('meta[name="twitter:title"]'),
    txt("title")
  );

  const description = firstNonEmpty(
    get('meta[property="og:description"]'),
    get('meta[name="twitter:description"]'),
    get('meta[name="description"]')
  );

  const imageRaw = firstNonEmpty(
    get('meta[property="og:image"]'),
    get('meta[name="twitter:image"]')
  );

  let image = "";

  // 相対パスを絶対パスに
  if (imageRaw) image = new URL(imageRaw, base).toString();

  return { title, description, image };
}

export async function extractMetaFromUrl(url: string) {
  const target = new URL(url);

  // httpsのみ許可
  if (!/^https?:$/.test(target.protocol)) {
    return NextResponse.json(
      { error: "only http/https allowed" },
      { status: 400 }
    );
  }

  const youtubeMeta = await tryYoutubeOEmbed(target);
  if (youtubeMeta) {
    return { ok: true, meta: youtubeMeta };
  }

  // タイムアウト付き fetch 8sで中断（abort）
  // ※取り直す場合も、2回合わせて 8 秒まで
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 8000);

  // HTMLからmeta情報を抽出
  const fetchHtml = (headers: Record<string, string>) =>
    fetch(target.toString(), {
      signal: controller.signal,
      headers,
      redirect: "follow",
    });

  let res = await fetchHtml(DEFAULT_HEADERS);

  // サーバーからのボットらしいアクセスを 403（拒否）で返すサイトがある（例：www.goldwin.co.jp）。
  // その場合だけ、一般的なブラウザと同じ名乗りで 1 回だけ取り直す
  if (res.status === 403) {
    await res.body?.cancel(); // 1回目の中身は使わないので読み捨てる
    res = await fetchHtml(BROWSER_HEADERS);
  }

  clearTimeout(id);

  if (!res.ok) {
    return NextResponse.json(
      { error: `fetch failed: ${res.status}` },
      { status: 502 }
    );
  }

  // HTMLパース
  const html = await res.text();
  const { load } = await import("cheerio");
  const $ = load(html);

  const meta = pickMeta($, new URL(res.url));

  return { ok: true, meta };
}
