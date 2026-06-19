"use client";

import { useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";

const QrScanner = ({ onScan }) => {
  const scannerRef = useRef(null);

  useEffect(() => {
    const scanner = new Html5Qrcode("qr-reader");
    scannerRef.current = scanner;

    scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 250, height: 250 } },
      (text) => {
        scanner.stop().then(() => onScan(text));
      },
      () => {}
    );

    return () => {
      scanner.isScanning && scanner.stop().catch(() => {});
    };
  }, [onScan]);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <p className="text-zinc-400 text-sm">Scanne le QR code de ta case</p>
      <div id="qr-reader" className="w-full max-w-xs rounded-2xl overflow-hidden" />
    </div>
  );
};

export default QrScanner;
