import { existsSync } from "node:fs";
import path from "node:path";
import { GameBoard } from "@/components/GameBoard";
import { GameProvider } from "@/components/GameProvider";
import { KeyboardArt } from "@/components/KeyboardArt";
import { Lottie } from "@/components/Lottie";
import { ResultPanel } from "@/components/ResultPanel";
import { ScrollReveal } from "@/components/ScrollReveal";

const GITHUB_URL = "https://github.com/shim369/Nextjs-ASP.NET-TypingGame";

const STEPS = [
  { title: "スタート", text: "ボタンを押すと10秒のカウントダウンが始まり、入力欄に自動でフォーカスします。" },
  { title: "タイプ", text: "表示された単語を打つ。正しい文字だけが進み、打ち間違いは入力されません。" },
  { title: "スコア", text: "1単語打ち切るごとに+1。時間切れで結果画面へ。何度でも挑戦できます。" },
];

/** Returns the URL of an animation in public/lottie, or undefined if the file is not there. */
function lottieSrc(file: string): string | undefined {
  return existsSync(path.join(process.cwd(), "public", "lottie", file)) ? `/lottie/${file}` : undefined;
}

function delay(ms: number) {
  return { "--delay": `${ms}ms` } as React.CSSProperties;
}

export default function Home() {
  return (
    <>
      <header className="header" id="top">
        <a href="#top" className="logo">TYPE<span>/10</span></a>
        <nav className="nav" aria-label="メイン">
          <a href="#play">プレイ</a>
          <a href="#how">遊び方</a>
          <a href="#tech">技術</a>
          <a href={GITHUB_URL} className="nav__github">GitHub</a>
        </nav>
      </header>

      <main>
        <section className="hero container">
          <div className="hero__text">
            <p className="eyebrow reveal">&gt; NEXT.JS × ASP.NET CORE<span className="caret">_</span></p>
            <h1 className="hero__title reveal">10秒で、<br /><span className="accent">指先</span>を試せ。</h1>
            <p className="hero__lead reveal">
              APIから届く単語を、制限時間内にいくつ正しく打てるか。シンプルだからこそ熱くなる、10秒間のタイピングゲーム。
            </p>
            <div className="hero__actions reveal">
              <a href="#play" className="btn btn--primary">ゲームを開始 →</a>
              <a href="#how" className="btn btn--ghost">遊び方を見る</a>
            </div>
          </div>
          <div className="hero__visual reveal">
            <Lottie src={lottieSrc("keyboard-glow.json")}><KeyboardArt /></Lottie>
            <span className="hero__timer">10.0<small>s</small></span>
          </div>
        </section>

        <GameProvider>
          <section className="play" id="play">
            <div className="play__inner">
              <div className="section-head section-head--center reveal">
                <p className="eyebrow">01 / PLAY</p>
                <h2>ゲーム画面</h2>
              </div>
              <GameBoard />
            </div>
          </section>

          <section className="container section" id="how">
            <div className="section-head reveal">
              <p className="eyebrow">02 / HOW TO PLAY</p>
              <h2>遊び方は3ステップ</h2>
            </div>
            <div className="steps">
              {STEPS.map(({ title, text }, index) => (
                <article key={title} className="card reveal" style={delay(index * 120)}>
                  <span className="card__num">0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </section>

          <ResultPanel confettiSrc={lottieSrc("confetti-burst.json")} />
        </GameProvider>

        <section className="container section section--tight" id="tech">
          <div className="section-head reveal">
            <p className="eyebrow">03 / TECH</p>
            <h2>しくみ</h2>
          </div>
          <div className="tech">
            <div className="tech__card reveal"><p>Frontend</p><p className="tech__name">Next.js / React / TypeScript</p></div>
            <div className="tech__card reveal" style={delay(120)}><p>Backend</p><p className="tech__name">ASP.NET Core Web API</p></div>
          </div>
          <div className="api reveal">
            <div><span className="api__get">GET </span> /api/game/getword <span className="muted">— ランダムな単語を取得</span></div>
            <div><span className="api__post">POST</span> /api/game/checkword <span className="muted">— 入力単語を判定</span></div>
          </div>
        </section>
      </main>

      <footer className="footer">© shim369 — Next.js × ASP.NET Core Typing Game</footer>
      <ScrollReveal />
    </>
  );
}
