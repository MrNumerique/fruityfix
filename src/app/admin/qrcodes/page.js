"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

const QrCodesPage = () => {
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    fetch("/api/questions")
      .then((r) => r.json())
      .then(setQuestions);
  }, []);

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="flex items-center justify-between px-6 py-4 border-b print:hidden">
        <span className="font-bold text-lg">QR Codes — Questions</span>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-700 transition-colors"
        >
          Imprimer
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6 p-6 sm:grid-cols-3 md:grid-cols-4 print:grid-cols-4 print:gap-4 print:p-4">
        {questions.map((q) => (
          <div
            key={q.id}
            className="flex flex-col items-center gap-2 border border-zinc-200 rounded-xl p-4 print:rounded-none print:border-zinc-300"
          >
            <QRCodeSVG value={q.id} size={140} />
            <p className="text-xs font-mono text-center text-zinc-500 break-all">{q.id}</p>
            <p className="text-xs text-center text-zinc-700 line-clamp-2">{q.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QrCodesPage;
