function ResultCard({explanation,recommendation}) {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 border-t-4 border-t-gray-900 shadow-sm p-6">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">AI Analysis</p>
            <p className="text-gray-700 text-sm leading-relaxed mb-4">{explanation}</p>

            {recommendation && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-green-700 text-xs font-semibold mb-1">💡 Recommendation</p>
                    <p className="text-gray-600 text-sm leading-relaxed">{recommendation}</p>
                </div>
            )}
        </div>
    )
}


export default ResultCard