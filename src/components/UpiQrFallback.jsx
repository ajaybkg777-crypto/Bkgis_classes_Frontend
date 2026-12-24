export default function UpiQrFallback({onPay,disabled}){
  return <aside className="talent-upi-fallback" aria-label="UPI payment help">
    <strong>UPI app not opening?</strong>
    <p>Try UPI QR in this browser. Scan with another phone, or use your UPI app's image scanner if supported. QR availability depends on Razorpay.</p>
    <button type="button" className="talent-button outline" disabled={disabled} onClick={onPay}>Try UPI QR payment</button>
  </aside>;
}
