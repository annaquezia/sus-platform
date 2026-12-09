import ExcelJS, { type Cell, type Worksheet } from "exceljs";
import type { Study } from "@/domain/entities/study.entity";
import type { SusResponse } from "@/domain/entities/sus-response.entity";
import { summarizeSusScores } from "@/domain/sus-summary";
import { SUS_SCALE, SUS_STATEMENTS } from "@/lib/config/sus-questionnaire";

const plum = "FF592546";
const pink = "FFFAE4EF";
const cream = "FFFCF7ED";
const ink = "FF342331";
const white = "FFFFFFFF";
const muted = "FF564650";
const rule = "FFE2D7DF";

function paint(cell: Cell, fill: string, color = ink, bold = false, size = 11) {
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fill } };
  cell.font = { name: "Calibri", size, bold, color: { argb: color } };
  cell.alignment = { vertical: "middle", wrapText: true };
}

function band(
  sheet: Worksheet,
  range: `${string}:${string}`,
  text: string,
  size = 11,
) {
  sheet.mergeCells(range);
  const cell = sheet.getCell(range.slice(0, range.indexOf(":")));
  cell.value = text;
  paint(cell, plum, white, true, size);
}

function metadataRow(
  sheet: Worksheet,
  row: number,
  label: string,
  value: string,
) {
  sheet.mergeCells(`B${row}:D${row}`);
  const heading = sheet.getCell(row, 1);
  heading.value = label;
  paint(heading, cream, muted, true);
  const content = sheet.getCell(row, 2);
  content.value = value;
  paint(content, cream);
  const lines = value
    .split("\n")
    .reduce(
      (count, line) => count + Math.max(1, Math.ceil(line.length / 52)),
      0,
    );
  sheet.getRow(row).height = Math.min(400, 15 * lines + 9);
}

function tableHeader(row: ExcelJS.Row) {
  row.eachCell((cell) => paint(cell, pink, plum, true));
  row.height = 25;
}

export function createStudyWorkbook(
  study: Study,
  responses: readonly SusResponse[],
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "SUS Platform";
  const dashboard = workbook.addWorksheet("Dashboard", {
    properties: { tabColor: { argb: plum } },
    views: [{ showGridLines: false }],
  });
  dashboard.columns = Array.from({ length: 4 }, () => ({ width: 23 }));
  dashboard.pageSetup = {
    orientation: "landscape",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 1,
    printArea: "A1:D17",
  };
  band(dashboard, "A1:D1", "SUS Platform | Relatório de resultados", 17);
  dashboard.getRow(1).height = 36;
  metadataRow(dashboard, 3, "Estudo", study.title);
  metadataRow(dashboard, 4, "Sistema avaliado", study.systemName);
  band(dashboard, "A6:D6", "Indicadores do estudo");
  dashboard.getRow(6).height = 23;

  const scores = responses.map(({ score }) => score);
  const { total, mean, min, max } = summarizeSusScores(scores);
  [
    { label: "Respostas", value: total },
    { label: "Escore médio SUS", value: mean, format: "0.00" },
    { label: "Menor escore", value: min },
    { label: "Maior escore", value: max },
  ].forEach(({ label, value, format }, index) => {
    const heading = dashboard.getCell(7, index + 1);
    heading.value = label;
    paint(heading, pink, plum, true);
    const metric = dashboard.getCell(8, index + 1);
    metric.value = value ?? "—";
    if (format) metric.numFmt = format;
    paint(metric, cream, plum, true, 19);
    metric.border = { bottom: { style: "thin", color: { argb: rule } } };
  });
  dashboard.getRow(7).height = 22;
  dashboard.getRow(8).height = 35;

  band(dashboard, "A10:D10", "Distribuição dos escores SUS · 0 a 100");
  dashboard.getRow(10).height = 23;
  if (total === 0) {
    dashboard.mergeCells("A11:D11");
    dashboard.getCell("A11").value = "Este estudo ainda não recebeu respostas.";
    paint(dashboard.getCell("A11"), cream);
    dashboard.getRow(11).height = 24;
  } else {
    const buckets = ["0 a <20", "20 a <40", "40 a <60", "60 a <80", "80 a 100"];
    const counts = buckets.map(() => 0);
    for (const score of scores) {
      const bucket = Math.min(Math.floor(score / 20), 4);
      counts[bucket] = (counts[bucket] ?? 0) + 1;
    }
    const header = dashboard.getRow(11);
    header.values = ["Faixa SUS", "Respostas", "% do total", "Distribuição"];
    tableHeader(header);
    buckets.forEach((label, index) => {
      const row = 12 + index;
      const count = counts[index] ?? 0;
      const interval = dashboard.getCell(row, 1);
      interval.value = label;
      paint(interval, cream);
      const frequency = dashboard.getCell(row, 2);
      frequency.value = count;
      paint(frequency, pink, plum, true);
      const percentage = dashboard.getCell(row, 3);
      percentage.value = count / total;
      percentage.numFmt = "0.0%";
      paint(percentage, cream);
      const bar = dashboard.getCell(row, 4);
      bar.value = count
        ? "■".repeat(Math.max(1, Math.round((12 * count) / total)))
        : "";
      paint(bar, cream, plum);
      dashboard.getRow(row).height = 23;
    });
  }

  const answers = workbook.addWorksheet("Respostas", {
    views: [{ state: "frozen", xSplit: 2, ySplit: 4, showGridLines: false }],
  });
  answers.columns = [
    { width: 16 },
    { width: 18 },
    ...SUS_STATEMENTS.map(() => ({ width: 9 })),
    { width: 14 },
  ];
  band(answers, "A1:M1", "SUS Platform · Respostas individuais", 15);
  answers.getRow(1).height = 30;
  answers.mergeCells("A2:M2");
  const responseNote = answers.getCell("A2");
  responseNote.value =
    "Ordem de recebimento · Consulte a aba Legenda para interpretar Q1 a Q10.";
  paint(responseNote, cream, muted);
  answers.getRow(2).height = 24;
  const headings = answers.getRow(4);
  headings.values = [
    "Resposta nº",
    "Código do envio",
    ...SUS_STATEMENTS.map((_, index) => `Q${index + 1}`),
    "Escore SUS",
  ];
  tableHeader(headings);
  headings.eachCell((cell) => {
    cell.alignment = { ...cell.alignment, horizontal: "center" };
  });
  responses.forEach(({ answers: values, code, score }, index) => {
    const row = answers.addRow([index + 1, code, ...values, score]);
    row.height = 20;
    row.eachCell((cell, column) => {
      paint(
        cell,
        index % 2 === 0 ? cream : white,
        ink,
        column === 1 || column === 13,
      );
      cell.alignment = { ...cell.alignment, horizontal: "center" };
      if (column === 13) cell.numFmt = "0.0";
    });
  });
  answers.autoFilter = `A4:M${4 + total}`;
  answers.pageSetup = {
    orientation: "landscape",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    printTitlesRow: "1:4",
  };

  const guide = workbook.addWorksheet("Legenda", {
    views: [{ showGridLines: false }],
  });
  guide.columns = [{ width: 14 }, { width: 85 }];
  band(guide, "A1:B1", "SUS Platform · Legenda do questionário", 15);
  guide.getRow(1).height = 30;
  band(guide, "A3:B3", "Afirmações");
  guide.getRow(4).values = ["Item", "Afirmação"];
  tableHeader(guide.getRow(4));
  SUS_STATEMENTS.forEach((text, index) => {
    const row = guide.addRow([`Q${index + 1}`, text]);
    row.height = text.length > 73 ? 32 : 22;
    row.eachCell((cell) => paint(cell, index % 2 === 0 ? cream : white));
  });
  band(guide, "A16:B16", "Opções da escala");
  guide.getRow(17).values = ["Valor", "Significado"];
  tableHeader(guide.getRow(17));
  SUS_SCALE.forEach(({ value, label }) => {
    const row = guide.addRow([value, label]);
    row.height = 22;
    row.eachCell((cell) => paint(cell, value % 2 === 0 ? white : cream));
  });
  return workbook;
}
