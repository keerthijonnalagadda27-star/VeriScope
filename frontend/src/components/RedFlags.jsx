function RedFlags({flags}) {
    if(!flags || flags.length===0) return null


    return (
        <div className="bg-white rounded-2xl border border-gray-200 border-t-4 border-t-orange-500 shadow-sm p-6">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">
                ⚠️ Red Flags Detected ({flags.length})
            </p>
            <div className="flex flex-col gap-3">
                {flags.map((flag, i) => (
                    <div key={i} className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-3">
                        <span className="text-red-500 flex-shrink-0">⚠️</span>
                        <p className="text-gray-700 text-sm">{flag}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}


export default RedFlags