import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

interface Summary {
  [key: string]: {
    [key: string]: number;
  };
}

interface Columns {
  [key: string]: string;
}

export default function Dashboard({ filename }: { filename: string }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [columns, setColumns] = useState<Columns | null>(null);
  const [xColumn, setXColumn] = useState<string>("");
  const [yColumn, setYColumn] = useState<string>("");
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const summaryResponse = await axios.get(
          `http://localhost:8000/summary/${filename}`
        );
        setSummary(summaryResponse.data);

        const columnsResponse = await axios.get(
          `http://localhost:8000/columns/${filename}`
        );
        setColumns(columnsResponse.data);
        setXColumn(Object.keys(columnsResponse.data)[0]);
        setYColumn(Object.keys(columnsResponse.data)[1]);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [filename]);

  const handleChartData = async () => {
    try {
      const response = await axios.post("http://localhost:8000/chart-data", {
        filename,
        x_column: xColumn,
        y_column: yColumn,
      });
      setChartData(response.data);
    } catch (error) {
      console.error("Error fetching chart data:", error);
    }
  };

  return (
    <div>
      {summary && (
        <div>
          <h2 className="text-xl font-bold">Summary</h2>
          <pre>{JSON.stringify(summary, null, 2)}</pre>
        </div>
      )}
      {columns && (
        <div>
          <h2 className="text-xl font-bold">Columns</h2>
          <select value={xColumn} onChange={(e) => setXColumn(e.target.value)}>
            {Object.keys(columns).map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
          <select value={yColumn} onChange={(e) => setYColumn(e.target.value)}>
            {Object.keys(columns).map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
          <button onClick={handleChartData}>Generate Chart</button>
        </div>
      )}
      {chartData.length > 0 && (
        <BarChart
          width={500}
          height={300}
          data={chartData}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={xColumn} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey={yColumn} fill="#8884d8" />
        </BarChart>
      )}
    </div>
  );
}
