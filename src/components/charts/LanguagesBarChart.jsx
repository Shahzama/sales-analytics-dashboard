import { memo, useMemo } from 'react';
import { Bar } from 'react-chartjs-2';

const OPTIONS = {
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (context) => ` Official in ${context.parsed.x} ${context.parsed.x === 1 ? 'country' : 'countries'}`,
      },
    },
  },
  scales: {
    x: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#f1f5f9' } },
    y: { grid: { display: false } },
  },
};

function LanguagesBarChart({ totals }) {
  const data = useMemo(
    () => ({
      labels: totals.map((item) => item.label),
      datasets: [
        {
          label: 'Countries',
          data: totals.map((item) => item.value),
          backgroundColor: '#8b5cf6',
          borderRadius: 6,
          maxBarThickness: 22,
        },
      ],
    }),
    [totals],
  );

  return (
    <Bar
      data={data}
      options={OPTIONS}
      aria-label="Bar chart of the languages that are official in the most countries"
      role="img"
    />
  );
}

export default memo(LanguagesBarChart);
