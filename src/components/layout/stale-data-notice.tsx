import { Alert } from "@/components/ui/alert";

/**
 * Shown above data that is still on screen after a background refresh failed.
 * The screen keeps what it has instead of trading it for an error page.
 */
export function StaleDataNotice() {
  return (
    <Alert>
      Não foi possível atualizar os dados agora. Você está vendo a última versão
      carregada.
    </Alert>
  );
}
