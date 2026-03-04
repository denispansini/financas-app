export default function CardResumo({ title, value, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <p className="text-sm text-gray-500 mb-1">
        {title}
      </p>

      <p className={`text-2xl font-semibold ${color}`}>
        {value}
      </p>
    </div>
  )
}