import type { Metadata } from "next";
import { StudyNavigation } from "@/components/studies/study-navigation";
import { SUS_SCALE, SUS_STATEMENTS } from "@/lib/config/sus-questionnaire";

export const metadata: Metadata = { title: "Sobre a escala SUS" };

export default function AboutSusPage() {
  return (
    <div className="study-workspace">
      <StudyNavigation current="about" />
      <div className="study-content">
        <article className="sus-guide">
          <header className="study-detail-heading">
            <div>
              <h1 className="section-title">Sobre a escala SUS</h1>
              <p>
                Entenda o que o questionário mede, como a pontuação é calculada
                e como interpretar os resultados do seu estudo.
              </p>
            </div>
          </header>

          <section className="study-detail-card" aria-labelledby="sus-purpose">
            <h2 id="sus-purpose">O que a escala mede?</h2>
            <p>
              A System Usability Scale (SUS), criada por John Brooke, mede como
              as pessoas perceberam a usabilidade de um sistema depois de
              usá-lo. O objetivo é resumir essa percepção em um escore geral,
              que pode ajudar a comparar versões avaliadas em condições
              semelhantes.
            </p>
            <p>
              Para investigar por que a nota subiu ou caiu, é útil olhar também
              para o que aconteceu durante as tarefas e para o que as pessoas
              relataram sobre a experiência.
            </p>
          </section>

          <section className="study-detail-card" aria-labelledby="sus-items">
            <h2 id="sus-items">As dez afirmações do questionário</h2>
            <p>
              Cada pessoa responde às afirmações na ordem abaixo e marca uma
              opção de concordância por item.
            </p>
            <p>
              A redação segue a versão brasileira de Lourenço, Carmona e Lopes
              (2022). As explicações abertas pelo botão de ajuda foram escritas
              pela equipe da plataforma. As evidências de validação da tradução
              não abrangem essas explicações nem esta interface.
            </p>
            <ul className="sus-guide-scale">
              {SUS_SCALE.map(({ value, label }) => (
                <li key={value}>
                  <strong>{value}</strong> {label}
                </li>
              ))}
            </ul>
            <ol className="sus-guide-items">
              {SUS_STATEMENTS.map((statement) => (
                <li key={statement}>{statement}</li>
              ))}
            </ol>
          </section>

          <section className="study-detail-card" aria-labelledby="sus-score">
            <h2 id="sus-score">Como a pontuação é calculada?</h2>
            <p>
              Nas afirmações ímpares, subtraímos 1 do valor marcado. Nas pares,
              subtraímos o valor marcado de 5. Depois, somamos as dez
              contribuições e multiplicamos o total por 2,5. O resultado é um
              escore de 0 a 100 pontos SUS.
            </p>
            <p>
              Por exemplo, marcar 3 em todos os itens dá 50 pontos. No painel, a
              média é calculada a partir dos escores individuais.
            </p>
          </section>

          <section className="study-detail-card" aria-labelledby="sus-ranges">
            <h2 id="sus-ranges">O que significam as faixas?</h2>
            <p>
              As faixas aproximadas de aceitabilidade propostas por Bangor,
              Kortum e Miller ajudam a interpretar a média do estudo.
            </p>
            <dl className="sus-guide-ranges">
              <div>
                <dt>Abaixo de 50 pontos</dt>
                <dd>
                  <strong>Baixa aceitabilidade.</strong> Vale investigar as
                  dificuldades mais recorrentes.
                </dd>
              </div>
              <div>
                <dt>De 50 a menos de 70 pontos</dt>
                <dd>
                  <strong>Faixa marginal.</strong> A experiência indica espaço
                  para melhorias e merece uma análise mais detalhada.
                </dd>
              </div>
              <div>
                <dt>De 70 a 100 pontos</dt>
                <dd>
                  <strong>Faixa aceitável.</strong> A percepção geral tende a
                  ser mais favorável. As observações ainda ajudam a localizar
                  dificuldades específicas.
                </dd>
              </div>
            </dl>
            <p>
              Interprete as faixas considerando o número de respostas, o perfil
              dos participantes e as tarefas avaliadas. Uma média de 75
              representa 75 pontos SUS.
            </p>
          </section>

          <section
            className="study-detail-card sus-guide-reference"
            aria-labelledby="sus-benchmark"
          >
            <h2 id="sus-benchmark">Por que o painel usa 68 pontos?</h2>
            <p>
              <strong>68 pontos é uma referência histórica.</strong> O valor
              corresponde à média observada numa compilação de 446 estudos de
              usabilidade. O painel usa esse número para mostrar a distância
              entre a média do seu estudo e a referência.
            </p>
            <p>
              Por exemplo, uma média de 75 está 7 pontos acima de 68. As faixas
              de aceitabilidade vêm de outra análise. Use as duas referências
              para contextualizar o resultado junto com as observações do
              estudo.
            </p>
          </section>

          <section className="study-detail-card" aria-labelledby="sus-sources">
            <h2 id="sus-sources">Referências</h2>
            <ul className="sus-guide-sources">
              <li>
                <a href="https://doi.org/10.5294/aqui.2022.22.2.8">
                  Lourenço, Carmona e Lopes (2022) — versão brasileira das
                  afirmações
                </a>
              </li>
              <li>
                <a href="https://digital.ahrq.gov/sites/default/files/docs/survey/systemusabilityscale%2528sus%2529_comp%255B1%255D.pdf">
                  Brooke (1996) — capítulo original sobre a escala SUS (PDF)
                </a>
              </li>
              <li>
                <a href="https://doi.org/10.1080/10447310802205776">
                  Bangor, Kortum e Miller (2008) — estudo sobre as faixas de
                  aceitabilidade
                </a>
              </li>
              <li>
                <a href="https://doi.org/10.1080/10447318.2018.1455307">
                  Lewis (2018) — revisão da escala SUS e das referências de
                  pontuação
                </a>
              </li>
              <li>
                <a href="https://uxpajournal.org/wp-content/uploads/sites/7/pdf/JUS_Lewis_May2018.pdf">
                  Lewis e Sauro (2018) — referências de pontuação usadas no
                  painel (PDF)
                </a>
              </li>
            </ul>
          </section>
        </article>
      </div>
    </div>
  );
}
