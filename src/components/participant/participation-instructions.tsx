/**
 * Standard participation text (FR-03). It is the same for every study and is
 * defined in docs/REQUISITOS.md: researchers do not write or edit it.
 */
export function ParticipationInstructions() {
  return (
    <section className="flex flex-col gap-4 rounded-md border border-neutral-300 bg-white p-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">Como participar</h2>
        <ol className="list-decimal pl-5">
          <li>Leia a descrição do estudo.</li>
          <li>Use o sistema avaliado conforme as orientações do estudo.</li>
          <li>
            Responda às dez afirmações com base na sua experiência com o
            sistema.
          </li>
          <li>Envie o questionário e aguarde a confirmação.</li>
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
