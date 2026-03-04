export default function CardResumo({ titulo, valor, cor }) {
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
      <p className="text-sm text-gray-500 mb-2">{titulo}</p>
      <h2 className={`text-2xl font-semibold ${cor}`}>
        {valor}
      </h2>
    </div>
  )
}