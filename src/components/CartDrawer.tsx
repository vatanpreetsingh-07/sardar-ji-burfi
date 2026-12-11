import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { PackWeight } from '../data/sweets';
import { PaymentGatewayModal, type PaymentResult } from './PaymentGatewayModal';

interface OrderReceipt {
  orderId: string;
  customerName: string;
  phone: string;
  fulfillment: 'pickup' | 'delivery';
  villageOrAddress: string;
  slot: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentResult: PaymentResult;
  timestamp: string;
}

const WHATSAPP_NUMBER = '918689000137';

function buildWhatsAppReceiptUrl(receipt: OrderReceipt): string {
  const itemLines = receipt.items
    .map((item, idx) => {
      const lineTotal = item.unitPrice * item.quantity;
      const noteLine = item.note ? `\n   _${item.note}_` : '';
      return `${idx + 1}. ${item.name} (${item.weight}) × ${item.quantity} = ₹${lineTotal}${noteLine}`;
    })
    .join('\n');

  const statusLine =
    receipt.paymentResult.status === 'PAID' ? '✅ PAID ONLINE' : '💵 PAY AT DELIVERY / COUNTER';

  const deliveryLine =
    receipt.fulfillment === 'pickup'
      ? '🏪 Urlana Main Bazaar Counter Pickup'
      : `🚚 Home Delivery: ${receipt.villageOrAddress}`;

  const message = [
    '*SARDARJI BURFI WALE · URLANA*',
    '🧾 *PAYMENT & ORDER RECEIPT*',
    '────────────────────',
    `*Order ID:* ${receipt.orderId}`,
    `*Date & Time:* ${receipt.timestamp}`,
    `*Status:* ${statusLine}`,
    `*Payment Method:* ${receipt.paymentResult.methodLabel}`,
    `*Transaction Ref:* ${receipt.paymentResult.transactionId}`,
    '────────────────────',
    `*Customer:* ${receipt.customerName}`,
    `*Mobile:* +91 ${receipt.phone}`,
    `*Fulfillment:* ${deliveryLine}`,
    `*Fresh Batch Slot:* ${receipt.slot}`,
    '────────────────────',
    '*Ordered Sweets:*',
    itemLines,
    '────────────────────',
    `Subtotal: ₹${receipt.subtotal}`,
    `Delivery: ${receipt.deliveryFee === 0 ? 'FREE' : `₹${receipt.deliveryFee}`}`,
    `*Total ${receipt.paymentResult.status === 'PAID' ? 'Paid' : 'Payable'}: ₹${receipt.total}*`,
    '────────────────────',
    'Please confirm my fresh mithai order. Dhanyawad!',
  ].join('\n');

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
export interface CartItem {
  cartKey: string;
  id: string;
  name: string;
  weight: PackWeight | '1kg Custom Box';
  unitPrice: number;
  quantity: number;
  note?: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [villageOrAddress, setVillageOrAddress] = useState('');
  const [slot, setSlot] = useState('Morning Batch (8:00 AM – 12:00 PM)');
  const [paymentMode, setPaymentMode] = useState<'online' | 'cod'>('online');
  const [orderId, setOrderId] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [isGatewayOpen, setIsGatewayOpen] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (redirectCountdown === null || !receipt) return;
    if (redirectCountdown <= 0) {
      const targetUrl = buildWhatsAppReceiptUrl(receipt);
      setRedirectCountdown(null);
      window.location.assign(targetUrl);
      return;
    }
    const timer = window.setTimeout(() => {
      setRedirectCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [redirectCountdown, receipt]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = fulfillment === 'pickup' || subtotal >= 800 || subtotal === 0 ? 0 : 40;
  const total = subtotal + deliveryFee;

  const finalizeOrder = (generatedId: string, result: PaymentResult) => {
    const newReceipt: OrderReceipt = {
      orderId: generatedId,
      customerName,
      phone,
      fulfillment,
      villageOrAddress,
      slot,
      items: [...items],
      subtotal,
      deliveryFee,
      total,
      paymentResult: result,
      timestamp: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    };

    try {
      sessionStorage.setItem('sbw_last_receipt', JSON.stringify(newReceipt));
    } catch {
      // Ignore storage errors in restricted environments
    }

    setOrderId(generatedId);
    setReceipt(newReceipt);
    setIsGatewayOpen(false);
    setStep('confirmed');
    onClearCart();
    setRedirectCountdown(2);
  };

  const whatsappOrderHref = receipt ? buildWhatsAppReceiptUrl(receipt) : '#';

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const generatedId = `SBW-${Math.floor(100000 + Math.random() * 900000)}`;

    if (paymentMode === 'online') {
      setOrderId(generatedId);
      setIsGatewayOpen(true);
      return;
    }

    finalizeOrder(generatedId, {
      transactionId: 'PAY-ON-DELIVERY',
      methodLabel: fulfillment === 'pickup' ? 'Pay at Urlana Shop Counter' : 'Cash / UPI on Delivery',
      status: 'PENDING_COD',
      paidAmount: total,
    });
  };

  const resetAndClose = () => {
    setRedirectCountdown(null);
    setStep('cart');
    setIsGatewayOpen(false);
    onClose();
  };

  return (
    <>
      <div className="drawer-backdrop" onClick={resetAndClose}>
        <aside className="cart-drawer" onClick={(e) => e.stopPropagation()} aria-label="Shopping cart">
          <div className="drawer-header">
            <div>
              <h2>
                {step === 'cart' && 'Your Mithai Basket'}
                {step === 'checkout' && 'Confirm Order Details'}
                {step === 'confirmed' && 'Order Confirmed!'}
              </h2>
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                Sardarji Burfi Wale · Urlana
              </span>
            </div>
            <button type="button" className="icon-btn" onClick={resetAndClose} aria-label="Close basket">
              <X size={18} />
            </button>
          </div>

          <div className="drawer-body">
            {step === 'confirmed' && receipt ? (
              <div style={{ textAlign: 'center', padding: '1.1rem 0.5rem' }}>
                <CheckCircle2 size={52} color="#3D6B48" style={{ margin: '0 auto 0.65rem' }} />
                <div
                  style={{
                    display: 'inline-block',
                    padding: '0.25rem 0.7rem',
                    borderRadius: '999px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    background: receipt.paymentResult.status === 'PAID' ? '#eaf3ec' : '#fff4d9',
                    color: receipt.paymentResult.status === 'PAID' ? '#3D6B48' : '#8a5200',
                    marginBottom: '0.55rem',
                  }}
                >
                  {receipt.paymentResult.status === 'PAID' ? 'PAID ONLINE' : 'PAY AT DELIVERY / COUNTER'}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', margin: '0 0 0.35rem' }}>
                  Dhanyawad, {receipt.customerName || 'Guest'}!
                </h3>
                <p style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem', margin: '0 0 0.9rem' }}>
                  Order <strong>{receipt.orderId}</strong> is confirmed for{' '}
                  {receipt.fulfillment === 'pickup'
                    ? 'counter pickup at Sardarji Burfi Wale, Urlana Main Bazaar'
                    : `local delivery to ${receipt.villageOrAddress}`}
                  .
                </p>

                {redirectCountdown !== null && (
                  <div
                    style={{
                      background: '#eaf3ec',
                      border: '1px solid rgba(61, 107, 72, 0.35)',
                      color: '#254a2e',
                      borderRadius: '12px',
                      padding: '0.65rem 0.85rem',
                      fontSize: '0.8rem',
                      marginBottom: '0.95rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <span>
                      Redirecting to WhatsApp (+91 86890 00137) with receipt in <strong>{redirectCountdown}s</strong>...
                    </span>
                    <button
                      type="button"
                      onClick={() => setRedirectCountdown(null)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: '#6B1D2F',
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontSize: '0.76rem',
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}

                <div
                  style={{
                    background: 'var(--bg-cream)',
                    border: '1px solid var(--border-warm)',
                    borderRadius: '14px',
                    padding: '0.95rem',
                    textAlign: 'left',
                    fontSize: '0.82rem',
                    display: 'grid',
                    gap: '0.35rem',
                    marginBottom: '1.1rem',
                  }}
                >
                  <div>
                    <strong>Order ID:</strong> {receipt.orderId}
                  </div>
                  <div>
                    <strong>Date &amp; Time:</strong> {receipt.timestamp}
                  </div>
                  <div>
                    <strong>Payment Method:</strong> {receipt.paymentResult.methodLabel}
                  </div>
                  <div>
                    <strong>Transaction Ref:</strong> {receipt.paymentResult.transactionId}
                  </div>
                  <div>
                    <strong>Batch Slot:</strong> {receipt.slot}
                  </div>
                  <div>
                    <strong>Contact:</strong> +91 {receipt.phone}
                  </div>
                  <div style={{ borderTop: '1px dashed var(--border-warm)', paddingTop: '0.45rem', marginTop: '0.2rem' }}>
                    <strong>Items Ordered:</strong>
                    <ul style={{ margin: '0.3rem 0 0', paddingLeft: '1.1rem', display: 'grid', gap: '0.2rem' }}>
                      {receipt.items.map((item) => (
                        <li key={item.cartKey}>
                          {item.name} ({item.weight}) × {item.quantity} — ₹{item.unitPrice * item.quantity}
                          {item.note && (
                            <div style={{ fontSize: '0.74rem', color: 'var(--maroon)' }}>{item.note}</div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div
                    style={{
                      borderTop: '1px dashed var(--border-warm)',
                      paddingTop: '0.45rem',
                      marginTop: '0.2rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: 700,
                      color: 'var(--maroon-dark)',
                      fontSize: '0.92rem',
                    }}
                  >
                    <span>Total {receipt.paymentResult.status === 'PAID' ? 'Paid' : 'Payable'}</span>
                    <span>₹{receipt.total}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '0.6rem' }}>
                  <a
                    href={whatsappOrderHref}
                    className="btn-primary"
                    style={{ width: '100%', background: '#3D6B48', borderColor: '#3D6B48' }}
                  >
                    <MessageCircle size={16} /> Open WhatsApp (+91 86890 00137) Now <ExternalLink size={14} />
                  </a>
                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <button type="button" className="btn-secondary" onClick={() => window.print()}>
                      <Printer size={15} /> Print
                    </button>
                    <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={resetAndClose}>
                      Continue Browsing
                    </button>
                  </div>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--ink-muted)' }}>
                <ShoppingBag size={46} style={{ margin: '0 auto 0.85rem', opacity: 0.45 }} />
                <p style={{ fontWeight: 600, color: 'var(--ink-primary)', margin: '0 0 0.35rem' }}>
                  Your mithai basket is empty
                </p>
                <p style={{ fontSize: '0.86rem', margin: 0 }}>
                  Add Urlana Special Khoya Burfi, Desi Ghee Laddus, or build a custom Shagun Gift Box.
                </p>
              </div>
            ) : step === 'cart' ? (
              <div>
                {items.map((item) => (
                  <div key={item.cartKey} className="cart-item">
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink-primary)' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: '2px' }}>
                        Pack: {item.weight} · ₹{item.unitPrice} each
                      </div>
                      {item.note && (
                        <div
                          style={{
                            fontSize: '0.74rem',
                            color: 'var(--maroon)',
                            marginTop: '4px',
                            background: '#fff5e4',
                            padding: '3px 7px',
                            borderRadius: '6px',
                            display: 'inline-block',
                          }}
                        >
                          {item.note}
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginTop: '0.55rem' }}>
                        <div className="qty-controls">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartKey, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus size={13} />
                          </button>
                          <span style={{ fontSize: '0.84rem', fontWeight: 700, minWidth: '16px', textAlign: 'center' }}>
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartKey, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartKey)}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--ink-muted)',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            fontSize: '0.76rem',
                          }}
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--maroon-dark)', fontSize: '0.98rem' }}>
                      ₹{item.unitPrice * item.quantity}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <form id="checkout-form" onSubmit={handleCheckoutSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '1rem' }}>
                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    style={{
                      padding: '0.7rem',
                      borderRadius: '10px',
                      border: fulfillment === 'delivery' ? '1.5px solid var(--maroon)' : '1px solid var(--border-warm)',
                      background: fulfillment === 'delivery' ? '#fff5e4' : 'var(--bg-cream)',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                    }}
                  >
                    <Truck size={15} /> Local Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillment('pickup')}
                    style={{
                      padding: '0.7rem',
                      borderRadius: '10px',
                      border: fulfillment === 'pickup' ? '1.5px solid var(--maroon)' : '1px solid var(--border-warm)',
                      background: fulfillment === 'pickup' ? '#fff5e4' : 'var(--bg-cream)',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                    }}
                  >
                    <MapPin size={15} /> Urlana Pickup
                  </button>
                </div>

                <div className="form-field">
                  <label htmlFor="chk-name">Full Name</label>
                  <input
                    id="chk-name"
                    required
                    placeholder="e.g. Harpreet Singh / Sunita Devi"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="chk-phone">Mobile / WhatsApp Number</label>
                  <input
                    id="chk-phone"
                    required
                    type="tel"
                    pattern="[0-9]{10}"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                {fulfillment === 'delivery' && (
                  <div className="form-field">
                    <label htmlFor="chk-address">Village / Street / Landmark (Urlana &amp; Nearby)</label>
                    <textarea
                      id="chk-address"
                      required
                      rows={2}
                      placeholder="Urlana Kalan, Urlana Khurd, Madlauda, Panipat Road, House No..."
                      value={villageOrAddress}
                      onChange={(e) => setVillageOrAddress(e.target.value)}
                    />
                  </div>
                )}

                <div className="form-field">
                  <label htmlFor="chk-slot">Preferred Fresh Batch Slot</label>
                  <select id="chk-slot" value={slot} onChange={(e) => setSlot(e.target.value)}>
                    <option>Morning Batch (8:00 AM – 12:00 PM)</option>
                    <option>Afternoon Slot (12:00 PM – 4:30 PM)</option>
                    <option>Evening Fresh Batch (4:30 PM – 8:30 PM)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>Payment Method</label>
                  <div style={{ display: 'grid', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => setPaymentMode('online')}
                      className={`bank-pill ${paymentMode === 'online' ? 'active' : ''}`}
                    >
                      <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <CreditCard size={15} color="#6B1D2F" /> Pay Online Now (UPI QR / GPay / Card / NetBanking)
                      </strong>
                      <span>Instant checkout via secure Indian Payment Gateway</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMode('cod')}
                      className={`bank-pill ${paymentMode === 'cod' ? 'active' : ''}`}
                    >
                      <strong>Cash / UPI on Delivery or Shop Counter</strong>
                      <span>Pay when your sweets arrive or on pickup in Urlana</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

          {items.length > 0 && step !== 'confirmed' && (
            <div className="drawer-footer">
              <div className="summary-row">
                <span>Mithai Subtotal</span>
                <strong>₹{subtotal}</strong>
              </div>
              <div className="summary-row">
                <span>{fulfillment === 'pickup' ? 'Urlana Counter Pickup' : 'Local Delivery (Free above ₹800)'}</span>
                <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
              </div>
              <div className="summary-total">
                <span>Total Payable</span>
                <span>₹{total}</span>
              </div>

              {step === 'cart' ? (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => setStep('checkout')}
                >
                  Proceed to Order · ₹{total}
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <button type="button" className="btn-secondary" onClick={() => setStep('cart')}>
                    Back
                  </button>
                  <button type="submit" form="checkout-form" className="btn-primary" style={{ flex: 1 }}>
                    {paymentMode === 'online' ? `Pay Now · ₹${total}` : `Place Order · ₹${total}`}
                  </button>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      <PaymentGatewayModal
        isOpen={isGatewayOpen}
        amount={total}
        orderRef={orderId}
        customerName={customerName}
        customerPhone={phone}
        onClose={() => setIsGatewayOpen(false)}
        onPaymentSuccess={(result) => finalizeOrder(orderId, result)}
      />
    </>
  );
};
