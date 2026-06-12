import { useState } from "react";
import { generateGeneralReport, generateIndividualReport } from "../services/psychologyReportService";
import { toastError } from "../utils/notifications";

export function usePsychologyReport() {
  const [generating, setGenerating] = useState(false);

  const generateGeneral = async (evaluations, institution) => {
    setGenerating(true);
    try {
      await generateGeneralReport(evaluations, institution);
    } catch (err) {
      console.error("Error al generar reporte general:", err);
      toastError("Error al generar el reporte general");
    } finally {
      setGenerating(false);
    }
  };

  const generateIndividual = async (evaluation, institution) => {
    setGenerating(true);
    try {
      await generateIndividualReport(evaluation, institution);
    } catch (err) {
      console.error("Error al generar reporte individual:", err);
      toastError("Error al generar la ficha individual");
    } finally {
      setGenerating(false);
    }
  };

  return { generating, generateGeneral, generateIndividual };
}
