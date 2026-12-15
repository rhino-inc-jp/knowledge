/**
 * 「2026 Rhino Creative Works」（年間の制作実績ページ）へのバナー
 *
 * - ロゴの下、記事一覧のいちばん上に置く。記事と一緒にスクロールして流れていく
 *   （上部に固定すると、スマホで記事が見える範囲が狭くなるため）
 * - 画像は幅で出し分ける（900px 以上：横長／それより狭い：スマホ用）
 * - 掲載を終えるときは、page.tsx の <PortfolioBanner /> と public/banner/ の画像を消す
 */
const PORTFOLIO_URL = "https://rhino-creative-works-2026.vercel.app/";

const PortfolioBanner = () => (
  // 左右の余白は、ロゴの下の線（Headline.module.css の .headLine）にそろえる
  <div className="ml-[42px] mr-[15px] md:ml-[143px] md:mr-[107px] py-[12px] md:py-[20px] border-b border-black">
    <a
      href={PORTFOLIO_URL}
      target="_blank"
      rel="noopener"
      className="block overflow-hidden transition-opacity duration-300 hover:opacity-80"
    >
      <picture>
        <source
          media="(min-width: 900px)"
          srcSet="/banner/portfolio-2026_pc.webp"
          width={2380}
          height={360}
        />
        {/* 大きな画面で縦に伸びすぎないよう、高さに上限をつける */}
        <img
          src="/banner/portfolio-2026_sp.webp"
          width={1050}
          height={372}
          alt="2026 Rhino Creative Works　81作品でたどる、1年分の制作実績（別タブで開きます）"
          className="block w-full h-auto min-[900px]:max-h-[min(12.5vw,300px)] min-[900px]:object-cover"
        />
      </picture>
    </a>
  </div>
);

export default PortfolioBanner;
