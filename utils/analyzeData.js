export const analyzeData = (data) => {
  if (!Array.isArray(data) || data.length === 0) {
    return { charts: [], stats: {} };
  }

  const firstRow = data[0];
  const columns = Object.keys(firstRow);

  const analysis = {
    charts: [],
    stats: {},
  };

  columns.forEach((col) => {
    const values = data.map((row) => row[col]);
    const numericValues = values
      .map((v) => parseFloat(v))
      .filter((v) => !isNaN(v));
    const stringValues = values.filter((v) => typeof v === "string");

    // If numeric column
    if (numericValues.length > data.length * 0.7) {
      const sum = numericValues.reduce((a, b) => a + b, 0);
      const avg = sum / numericValues.length;
      const max = Math.max(...numericValues);
      const min = Math.min(...numericValues);

      analysis.stats[col] = {
        type: "numeric",
        sum,
        average: avg.toFixed(2),
        max,
        min,
        count: numericValues.length,
      };

      // Create bar chart for top values or distribution
      if (numericValues.length <= 10) {
        analysis.charts.push({
          type: "bar",
          title: `${col} - Distribution`,
          labels: data.map((_, i) => `Row ${i + 1}`),
          datasets: [
            {
              label: col,
              data: numericValues,
              backgroundColor: "#3b82f6",
              borderColor: "#1e40af",
              borderWidth: 1,
            },
          ],
        });
      } else {
        // Line chart for numeric trends
        analysis.charts.push({
          type: "line",
          title: `${col} - Trend`,
          labels: data.map((_, i) => `Row ${i + 1}`),
          datasets: [
            {
              label: col,
              data: numericValues,
              borderColor: "#3b82f6",
              backgroundColor: "rgba(59, 130, 246, 0.1)",
              tension: 0.4,
              fill: true,
            },
          ],
        });
      }
    }
    // If categorical column
    else if (stringValues.length > 0) {
      const frequency = {};
      stringValues.forEach((val) => {
        frequency[val] = (frequency[val] || 0) + 1;
      });

      const sortedFreq = Object.entries(frequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10); // Top 10

      if (sortedFreq.length > 0) {
        analysis.charts.push({
          type: "doughnut",
          title: `${col} - Distribution`,
          labels: sortedFreq.map((item) => item[0]),
          datasets: [
            {
              data: sortedFreq.map((item) => item[1]),
              backgroundColor: [
                "#3b82f6",
                "#ef4444",
                "#10b981",
                "#f59e0b",
                "#8b5cf6",
                "#ec4899",
                "#06b6d4",
                "#eab308",
                "#6366f1",
                "#14b8a6",
              ],
            },
          ],
        });

        analysis.stats[col] = {
          type: "categorical",
          uniqueValues: Object.keys(frequency).length,
          distribution: Object.fromEntries(sortedFreq),
        };
      }
    }
  });

  return analysis;
};