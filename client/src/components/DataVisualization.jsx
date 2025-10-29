import { useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import './DataVisualization.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c'];

const DataVisualization = ({ data }) => {
  const [chartType, setChartType] = useState('bar');
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [xAxis, setXAxis] = useState('');
  const [yAxis, setYAxis] = useState('');

  const columns = data.data.length > 0 ? Object.keys(data.data[0]) : [];
  const numericColumns = columns.filter(
    (col) => data.analysis.columns[col]?.dataType === 'numeric'
  );
  const textColumns = columns.filter(
    (col) => data.analysis.columns[col]?.dataType === 'text'
  );

  // Prepare data based on selected columns and chart type
  const prepareChartData = () => {
    if (!xAxis) return [];

    if (chartType === 'bar' || chartType === 'line') {
      // Aggregate data by X axis
      const aggregated = {};
      data.data.forEach((row) => {
        const xValue = row[xAxis];
        if (!aggregated[xValue]) {
          aggregated[xValue] = { name: xValue };
          selectedColumns.forEach((col) => {
            aggregated[xValue][col] = 0;
          });
        }
        selectedColumns.forEach((col) => {
          const value = parseFloat(row[col]);
          if (!isNaN(value)) {
            aggregated[xValue][col] += value;
          }
        });
      });
      return Object.values(aggregated).slice(0, 20); // Limit to 20 items
    }

    if (chartType === 'pie') {
      // Count frequency of X axis values
      const frequency = {};
      data.data.forEach((row) => {
        const value = row[xAxis];
        frequency[value] = (frequency[value] || 0) + 1;
      });
      return Object.entries(frequency)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10); // Top 10
    }

    if (chartType === 'scatter') {
      if (!xAxis || !yAxis) return [];
      return data.data
        .map((row) => ({
          x: parseFloat(row[xAxis]),
          y: parseFloat(row[yAxis]),
        }))
        .filter((point) => !isNaN(point.x) && !isNaN(point.y))
        .slice(0, 500); // Limit to 500 points
    }

    return [];
  };

  const chartData = prepareChartData();

  const handleColumnToggle = (col) => {
    setSelectedColumns((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const renderChart = () => {
    if (!xAxis || chartData.length === 0) {
      return (
        <div className="chart-placeholder">
          <p>Select axes and columns to visualize your data</p>
        </div>
      );
    }

    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              {selectedColumns.map((col, idx) => (
                <Bar key={col} dataKey={col} fill={COLORS[idx % COLORS.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              {selectedColumns.map((col, idx) => (
                <Line
                  key={col}
                  type="monotone"
                  dataKey={col}
                  stroke={COLORS[idx % COLORS.length]}
                  strokeWidth={2}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'scatter':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" name={xAxis} />
              <YAxis dataKey="y" name={yAxis} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Legend />
              <Scatter name={`${xAxis} vs ${yAxis}`} data={chartData} fill="#8884d8" />
            </ScatterChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className="data-visualization">
      <div className="visualization-header">
        <h2>Data Visualization</h2>
        <p>Create charts to explore your data</p>
      </div>

      <div className="visualization-controls">
        <div className="control-section">
          <label>Chart Type:</label>
          <div className="chart-type-buttons">
            <button
              className={chartType === 'bar' ? 'active' : ''}
              onClick={() => setChartType('bar')}
            >
              Bar Chart
            </button>
            <button
              className={chartType === 'line' ? 'active' : ''}
              onClick={() => setChartType('line')}
            >
              Line Chart
            </button>
            <button
              className={chartType === 'pie' ? 'active' : ''}
              onClick={() => setChartType('pie')}
            >
              Pie Chart
            </button>
            <button
              className={chartType === 'scatter' ? 'active' : ''}
              onClick={() => setChartType('scatter')}
            >
              Scatter Plot
            </button>
          </div>
        </div>

        <div className="control-section">
          <label>X-Axis:</label>
          <select value={xAxis} onChange={(e) => setXAxis(e.target.value)}>
            <option value="">Select column...</option>
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>

        {chartType === 'scatter' && (
          <div className="control-section">
            <label>Y-Axis:</label>
            <select value={yAxis} onChange={(e) => setYAxis(e.target.value)}>
              <option value="">Select column...</option>
              {numericColumns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>
        )}

        {(chartType === 'bar' || chartType === 'line') && (
          <div className="control-section">
            <label>Y-Axis Columns (select multiple):</label>
            <div className="column-checkboxes">
              {numericColumns.map((col) => (
                <label key={col} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedColumns.includes(col)}
                    onChange={() => handleColumnToggle(col)}
                  />
                  {col}
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="chart-container">{renderChart()}</div>

      {chartData.length === 0 && xAxis && (
        <div className="info-message">
          <svg
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            width="24"
            height="24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p>
            {chartType === 'scatter'
              ? 'Please select both X and Y axes to create a scatter plot'
              : 'Please select at least one column to display'}
          </p>
        </div>
      )}
    </div>
  );
};

export default DataVisualization;
