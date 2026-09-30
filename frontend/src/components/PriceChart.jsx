import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";


const formatPrice = (price) => {
  return `₹${Number(price).toLocaleString("en-IN")}`;
};


const formatDate = (date) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};


function PriceChart({ history }) {

  const data = history.map((item) => ({
    date: formatDate(item.recordedAt),
    price: item.price,
  }));


  if (data.length === 0) {
    return (
      <p className="chart-message">
        Price history will appear after the first price check.
      </p>
    );
  }


  return (
    <div className="price-chart">

      <ResponsiveContainer width="100%" height={250}>

        <LineChart data={data} margin={{ top: 8, right: 12, left: 12, bottom: 8 }}>

          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="date" />

          <YAxis
            tickFormatter={formatPrice}
          />

          <Tooltip
            formatter={(value) => [
              formatPrice(value),
              "Price",
            ]}
          />

          <Line
            type="monotone"
            dataKey="price"
            stroke="#3156d3"
            strokeWidth={3}
            dot={{ r: 5 }}
            activeDot={{ r: 7 }}
          />

        </LineChart>

      </ResponsiveContainer>

    </div>
  );
}


export default PriceChart;