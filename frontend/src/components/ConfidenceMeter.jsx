function ConfidenceMeter({verdict,confidence,fakeProb,realProb}) {
    const isReal=verdict==='REAL'
    const isUncertain=confidence<60

    const color=isUncertain ? 'text-yellow-400':isReal ? 'text-green-400' : 'text-red-400'

    const bgColor=isUncertain ? 'bg-yellow-500/10 border-yellow-500/20':
    isReal? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'

    const strokeColor = isUncertain ? '#facc15' : isReal ? '#4ade80' : '#f87171'

    const circumference=2*Math.PI*40
    const offset = circumference - (confidence/100) * circumference


    return (
        <div className={`bg-white rounded-2xl border shadow-sm p-6 border-t-4 ${
            isUncertain ? 'border-t-amber-400' : isReal ? 'border-t-green-600' : 'border-t-red-600'
        } border-gray-200`}>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">Verdict</p>

            <div className="flex items-center gap-6 mb-5">
                <svg width="90" height="90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#f3f4f6" strokeWidth="8"/>
                    <circle cx="50" cy="50" r="40" fill="none" stroke={strokeColor} strokeWidth="8"
                        strokeDasharray={circumference} strokeDashoffset={offset}
                        strokeLinecap="round" transform="rotate(-90 50 50)"
                        style={{ transition: 'stroke-dashoffset 1s ease' }}
                    />
                    <text x="50" y="50" textAnchor="middle" dy="5" fontSize="16" fontWeight="bold" fill="#111827">
                        {Math.round(confidence)}%
                    </text>
                </svg>

                <div>
                    <div className={`text-2xl font-black tracking-widest rotate-[-3deg] inline-block px-3 py-1 rounded border-2 ${
                        isUncertain
                            ? 'bg-amber-400 border-amber-500 text-white'
                            : isReal
                            ? 'bg-green-600 border-green-700 text-white'
                            : 'bg-red-600 border-red-700 text-white'
                    }`}>
                        {isUncertain ? 'UNCLEAR' : verdict}
                    </div>
                    <p className="text-gray-400 text-xs mt-2">{confidence.toFixed(1)}% confidence</p>
                </div>
            </div>

            <div className="space-y-3">
                <div>
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-red-600 font-medium">Fake</span>
                        <span className="text-red-600">{fakeProb?.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full">
                        <div className="h-2 bg-red-500 rounded-full transition-all" style={{ width: `${fakeProb}%` }} />
                    </div>
                </div>
                <div>
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-green-600 font-medium">Real</span>
                        <span className="text-green-600">{realProb?.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full">
                        <div className="h-2 bg-green-500 rounded-full transition-all" style={{ width: `${realProb}%` }} />
                    </div>
                </div>
            </div>
        </div>
    )
}
export default ConfidenceMeter

