import { CreateStudyButton } from "./create-study-button";

const reference =
  "https://digital.ahrq.gov/sites/default/files/docs/survey/systemusabilityscale%2528sus%2529_comp%255B1%255D.pdf";

function ScoreExample() {
  return (
    <figure className="sample">
      <figcaption>Exemplo ilustrativo de pontuação</figcaption>
      <p className="score">
        <strong>77,5</strong> <span>pontos SUS</span>
      </p>
      <div className="scale" aria-hidden="true">
        <div className="track">
          <span />
        </div>
        <div className="ticks">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>
      <p className="sample-note">
        Média de três respostas fictícias.
        <br /> Menor escore: 65. Maior escore: 90.
      </p>
    </figure>
  );
}

export function HomeContent() {
  return (
    <>
      <section className="wrap hero" aria-labelledby="titulo">
        <div>
          <h1 id="titulo">Como foi usar o seu sistema?</h1>
          <p className="intro">
            A escala SUS ajuda você a medir a facilidade de uso percebida por
            quem testou o seu sistema.
          </p>
          <div className="actions">
            <CreateStudyButton />
            <a className="button text-link" href="#sobre">
              Como funciona <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <ScoreExample />
      </section>

      <section className="method" id="sobre" aria-labelledby="metodo">
        <div className="wrap">
          <div className="method-heading">
            <h2 id="metodo">O que é o SUS?</h2>
            <div className="method-copy">
              <p>
                A <strong>System Usability Scale (SUS)</strong> é um
                questionário criado por John Brooke para medir a usabilidade
                percebida. Depois de usar um site, aplicativo ou outro sistema,
                cada participante responde a dez afirmações em uma escala de 1 a
                5, de “discordo totalmente” a “concordo totalmente”.
              </p>
              <p>
                As afirmações abordam aspectos como facilidade de uso,
                complexidade e confiança. Juntas, as respostas geram um escore
                de 0 a 100 pontos. Por exemplo, um escore de 75 significa 75
                pontos SUS.
              </p>
              <h3>Por que usar a escala?</h3>
              <p>
                Com um questionário curto e padronizado, você pode acompanhar
                como a percepção de usabilidade muda entre versões avaliadas em
                condições semelhantes. Se a pontuação cair, vale combinar o
                resultado com observações ou entrevistas para descobrir onde as
                pessoas tiveram dificuldade.
              </p>
            </div>
          </div>
          <section className="method-summary" aria-labelledby="sus-em-numeros">
            <h3 id="sus-em-numeros">O SUS em números</h3>
            <dl>
              <div>
                <dt>
                  <strong>10</strong> afirmações
                </dt>
                <dd>
                  Responda depois de usar o sistema.
                  <span
                    className="metric-graphic metric-statements"
                    aria-hidden="true"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((index) => (
                      <span key={index} />
                    ))}
                  </span>
                </dd>
              </div>
              <div>
                <dt>
                  <strong>1 a 5</strong> por afirmação
                </dt>
                <dd>
                  De “discordo totalmente” a “concordo totalmente”.
                  <span
                    className="metric-graphic metric-options"
                    aria-hidden="true"
                  >
                    {[1, 2, 3, 4, 5].map((option) => (
                      <span key={option}>{option}</span>
                    ))}
                  </span>
                </dd>
              </div>
              <div>
                <dt>
                  <strong>0 a 100</strong> pontos SUS
                </dt>
                <dd>
                  As dez respostas formam um escore nessa faixa.
                  <span
                    className="metric-graphic metric-range"
                    aria-hidden="true"
                  >
                    <span className="metric-marker">77,5</span>
                  </span>
                </dd>
              </div>
            </dl>
          </section>
          <a className="reference" href={reference}>
            Leia a referência original de John Brooke (PDF)
          </a>
        </div>
      </section>

      <footer className="wrap site-footer">
        <strong>SUS Platform</strong>
        <p>Projeto acadêmico de Interação Humano-Computador · PUCPR</p>
      </footer>
    </>
  );
}
