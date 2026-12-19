if (series.useIter) {
    datasets.push({
      label: "Quick Sort - Iteratif (Stack Eksplisit)",
      data: series.dataIter,
      borderColor: "#141416",
      backgroundColor: "#141416",
      borderWidth: 2.5,
      tension: 0.25
    });
  }

  if (series.useRec) {
    datasets.push({
      label: "Quick Sort - Rekursif (Call Stack)",
      data: series.dataRec,
      borderColor: "#8b5cf6",
      backgroundColor: "#8b5cf6",
      borderWidth: 2.5,
      borderDash: [5, 5],
      tension: 0.25
    });
  }
