import { SUS_SCALE } from "@/lib/config/sus-questionnaire";

/**
 * Standard participation text (FR-03). It is the same for every study and is
 * defined in docs/REQUISITOS.md: researchers do not write or edit it.
 */
export function ParticipationInstructions() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 className="survey-guide-title">Antes de começar</h2>
        <p>
          Este questionário usa a escala SUS para entender como foi usar o
          sistema. São dez afirmações sobre aspectos como facilidade de uso,
          aprendizado e confiança. Responda com base na sua própria experiência.
          Não há respostas certas ou erradas.
        </p>
        <ol className="survey-steps list-decimal">
          <li>
            <strong>Leia a descrição do estudo acima.</strong> Ela identifica o
            sistema avaliado e explica o que a pesquisa quer entender.
          </li>
          <li>
            <strong>Use o sistema conforme as orientações do estudo.</strong> Ao
            responder, pense no que você conseguiu fazer, no que foi fácil e nos
            momentos em que encontrou dificuldades ou precisou de ajuda.
          </li>
          <li>
            <strong>Escolha uma opção para cada afirmação.</strong> A escala vai
            de 1 ({SUS_SCALE[0].label.toLowerCase()}) a 5 (
            {SUS_SCALE[4].label.toLowerCase()}). Leia cada frase com atenção,
            pois algumas descrevem facilidades e outras descrevem dificuldades.
          </li>
          <li>
            <strong>Use a ajuda se tiver dúvida sobre uma frase.</strong> O
            botão com ponto de interrogação ao lado da afirmação traz uma
            orientação escrita pela equipe.
          </li>
          <li>
            <strong>Revise as dez respostas antes de enviar.</strong> Você pode
            alterar suas escolhas até o envio. Depois, aguarde a mensagem de
            confirmação.
          </li>
        </ol>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">
          Como as respostas serão tratadas
        </h2>
        <p>
          O questionário coleta as dez marcações da escala SUS, sem pedir nome,
          e-mail ou documento. A plataforma atribui um código a cada envio para
          que a equipe do estudo possa consultar a resposta individual sem um
          identificador direto do participante. As respostas são usadas para
          calcular o escore de cada envio e as métricas do estudo. A equipe pode
          consultar e exportar esses resultados na área do pesquisador.
        </p>
      </div>
    </section>
  );
}
