"use client"

interface HistoryEntry {
  prize: string
  date: string
}

interface HistoryModalProps {
  history: HistoryEntry[]
  onClose: () => void
}

export default function HistoryModal({ history, onClose }: HistoryModalProps) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-gradient-to-br from-green-900 to-emerald-900 rounded-3xl p-8 max-w-2xl w-full shadow-2xl border-2 border-green-500/50 max-h-[80vh] overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-500">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-yellow-300 font-bold text-2xl md:text-3xl font-[family-name:var(--font-orbitron)]">
            📜 RIWAYAT HADIAH
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:text-red-400 transition-colors text-3xl leading-none"
          >
            ×
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {history.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎰</div>
              <p className="text-green-300 text-lg">Belum ada riwayat spin</p>
              <p className="text-green-200/70 text-sm mt-2">
                Putar roda untuk mendapatkan hadiah pertama Anda!
              </p>
            </div>
          ) : (
            history.map((entry, index) => (
              <div
                key={index}
                className="bg-black/30 backdrop-blur-sm rounded-xl p-4 border border-green-500/30 hover:border-green-500/50 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-white font-bold text-lg mb-1">
                      {entry.prize}
                    </p>
                    <p className="text-green-300 text-sm">{entry.date}</p>
                  </div>
                  <div className="text-3xl ml-4">🎁</div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary */}
        {history.length > 0 && (
          <div className="mt-6 pt-6 border-t border-green-500/30">
            <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl p-4 text-center">
              <p className="text-green-300 text-sm mb-1">Total Hadiah Dimenangkan</p>
              <p className="text-yellow-300 text-3xl font-bold font-[family-name:var(--font-orbitron)]">
                {history.length}
              </p>
            </div>
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="mt-6 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg w-full text-lg"
        >
          TUTUP
        </button>
      </div>
    </div>
  )
}
