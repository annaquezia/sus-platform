import { SUS_SCALE } from "@/lib/config/sus-questionnaire";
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
                5, de “{SUS_SCALE[0].label.toLowerCase()}” a “
                {SUS_SCALE[4].label.toLowerCase()}”.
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
                  De “{SUS_SCALE[0].label.toLowerCase()}” a “
                  {SUS_SCALE[4].label.toLowerCase()}”.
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

      <section
        className="wrap home-accessibility"
        id="acessibilidade"
        aria-labelledby="home-accessibility-title"
      >
        <h2 id="home-accessibility-title" className="section-title">
          Recursos de acessibilidade
        </h2>
        <p>
          Use os controles no cabeçalho para escolher como ler e navegar na
          plataforma.
        </p>
        <div className="home-accessibility-options">
          <div>
            <h3>Libras para pessoas surdas</h3>
            <p>
              O botão <strong>Libras</strong> abre o VLibras, um recurso
              complementar que traduz automaticamente textos selecionados.
            </p>
            <p className="mt-2">
              Na WCAG, o{" "}
              <a href="https://www.w3.org/TR/WCAG22/#sign-language-prerecorded">
                critério 1.2.6 (AAA)
              </a>{" "}
              trata de interpretação em língua de sinais para o áudio de mídia
              pré-gravada.
            </p>
          </div>
          <div>
            <h3>Cores para pessoas com daltonismo</h3>
            <p>
              <strong>Cores acessíveis</strong> ativa uma paleta azul e âmbar.
              Rótulos identificam as situações dos estudos e as opções do
              questionário independentemente da cor.
            </p>
            <p className="mt-2">
              <a href="https://www.w3.org/TR/WCAG22/#use-of-color">
                1.4.1 Uso de cor (A)
              </a>
            </p>
          </div>
          <div>
            <h3>Texto ampliado para baixa visão</h3>
            <p>
              Os botões <strong>A+</strong> e <strong>A−</strong> ajustam o
              texto entre 100% e 200%. Nas telas estreitas, os elementos se
              reorganizam para acomodar o texto ampliado.
            </p>
            <p className="mt-2">
              <a href="https://www.w3.org/TR/WCAG22/#resize-text">
                1.4.4 Redimensionamento de texto (AA)
              </a>
            </p>
          </div>
          <div>
            <h3>Navegação por teclado</h3>
            <p>
              Use o teclado para seguir pelos controles e acompanhar o foco
              visível ao passar de um item para outro.
            </p>
            <ul className="mt-2">
              <li>
                <a href="https://www.w3.org/TR/WCAG22/#keyboard">
                  2.1.1 Teclado (A)
                </a>
              </li>
              <li>
                <a href="https://www.w3.org/TR/WCAG22/#focus-visible">
                  2.4.7 Foco visível (AA)
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3>Atalho para o conteúdo</h3>
            <p>
              Ao pressionar Tab no início da página, aparece o link{" "}
              <strong>Ir para o conteúdo</strong>. Use-o para acessar a área
              principal sem passar pelos itens do cabeçalho.
            </p>
            <p className="mt-2">
              <a href="https://www.w3.org/TR/WCAG22/#bypass-blocks">
                2.4.1 Ignorar blocos (A)
              </a>
            </p>
          </div>
          <div>
            <h3>Estrutura para leitores de tela</h3>
            <p>
              Títulos e subtítulos organizam a página em níveis. Menus, conteúdo
              principal e grupos de respostas estão identificados na estrutura
              da página. O questionário usa rótulos que descrevem cada opção.
            </p>
            <ul className="mt-2">
              <li>
                <a href="https://www.w3.org/TR/WCAG22/#info-and-relationships">
                  1.3.1 Informações e relações (A)
                </a>
              </li>
              <li>
                <a href="https://www.w3.org/TR/WCAG22/#headings-and-labels">
                  2.4.6 Títulos e rótulos (AA)
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p>
          Os critérios acima fazem parte das{" "}
          <a href="https://www.w3.org/TR/WCAG22/">
            Diretrizes de Acessibilidade para Conteúdo Web (WCAG 2.2)
          </a>
          .
        </p>
      </section>

      <footer className="site-footer">
        <div className="wrap site-footer-content">
          <div>
            <strong>SUS Platform</strong>
            <p>Projeto acadêmico de Interação Humano-Computador · PUCPR</p>
          </div>
          <div>
            <h2>Equipe do projeto</h2>
            <ul>
              <li>Anna Quézia dos Santos</li>
              <li>Helton Tessari Brandão</li>
              <li>Luiz Fernando Brasão da Fonseca Martins</li>
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
