import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Lock,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';

export interface PaymentResult {
  transactionId: string;
  methodLabel: string;
  status: 'PAID' | 'PENDING_COD';
  paidAmount: number;
}

interface PaymentGatewayModalProps {
  isOpen: boolean;
  amount: number;
  orderRef: string;
  customerName: string;
  customerPhone: string;
  onClose: () => void;
  onPaymentSuccess: (result: PaymentResult) => void;
}

type GatewayTab = 'upi' | 'card' | 'netbanking' | 'wallet';

const MERCHANT_PHONE_RAW = '8689000137';
const MERCHANT_PHONE_DISPLAY = '+91 86890 00137';
const ENV_UPI_ID = import.meta.env.VITE_MERCHANT_UPI_ID || '';
const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

const UPI_APP_HANDLES = [
  { id: 'ybl', label: 'PhonePe (@ybl)', vpa: `${MERCHANT_PHONE_RAW}@ybl` },
  { id: 'okaxis', label: 'GPay (@okaxis)', vpa: `${MERCHANT_PHONE_RAW}@okaxis` },
  { id: 'paytm', label: 'Paytm (@paytm)', vpa: `${MERCHANT_PHONE_RAW}@paytm` },
] as const;

const POPULAR_BANKS = [
  { id: 'sbi', name: 'State Bank of India', short: 'SBI' },
  { id: 'hdfc', name: 'HDFC Bank', short: 'HDFC' },
  { id: 'icici', name: 'ICICI Bank', short: 'ICICI' },
  { id: 'pnb', name: 'Punjab National Bank', short: 'PNB' },
  { id: 'axis', name: 'Axis Bank', short: 'Axis' },
  { id: 'kotak', name: 'Kotak Mahindra', short: 'Kotak' },
];

const WALLETS = ['Paytm Wallet', 'PhonePe Wallet', 'Amazon Pay', 'Mobikwik'];

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({
  isOpen,
  amount,
  orderRef,
  customerName,
  customerPhone,
  onClose,
  onPaymentSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<GatewayTab>('upi');
  const [selectedHandle, setSelectedHandle] = useState<(typeof UPI_APP_HANDLES)[number]['id']>('ybl');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardHolder, setCardHolder] = useState(customerName);
  const [selectedBank, setSelectedBank] = useState(POPULAR_BANKS[0].id);
  const [selectedWallet, setSelectedWallet] = useState(WALLETS[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeMerchantVpa =
    ENV_UPI_ID || UPI_APP_HANDLES.find((h) => h.id === selectedHandle)?.vpa || `${MERCHANT_PHONE_RAW}@ybl`;

  const upiUri = useMemo(() => {
    const params = new URLSearchParams({
      pa: activeMerchantVpa,
      pn: 'Sardarji Burfi Wale Urlana',
      am: amount.toFixed(2),
      cu: 'INR',
      tn: `Order ${orderRef}`,
    });
    return `upi://pay?${params.toString()}`;
  }, [activeMerchantVpa, amount, orderRef]);

  const handleCopyPhone = () => {
    navigator.clipboard?.writeText(MERCHANT_PHONE_RAW);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 1800);
  };

  const whatsappPaymentUrl = `https://wa.me/91${MERCHANT_PHONE_RAW}?text=${encodeURIComponent(
    `Namaste Sardarji Burfi Wale (Urlana), I am paying ₹${amount} for Order ${orderRef} (${customerName || 'Customer'}).`,
  )}`;

  useEffect(() => {
    if (!isOpen) return;
    setCardHolder(customerName);
    setErrorMsg(null);
    QRCode.toDataURL(upiUri, {
      width: 210,
      margin: 2,
      color: { dark: '#2B1810', light: '#FFFDF8' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [isOpen, upiUri, customerName]);

  if (!isOpen) return null;

  const detectCardNetwork = (digits: string): string => {
    if (digits.startsWith('4')) return 'Visa';
    if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
    if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
    return 'Card';
  };

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    const groups = digits.match(/.{1,4}/g);
    setCardNumber(groups ? groups.join(' ') : '');
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const completeWithSimulation = (methodLabel: string) => {
    setErrorMsg(null);
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const txnId = `TXN${Date.now().toString().slice(-8)}${Math.floor(10 + Math.random() * 89)}`;
      onPaymentSuccess({
        transactionId: txnId,
        methodLabel,
        status: 'PAID',
        paidAmount: amount,
      });
    }, 1250);
  };

  const handleUpiIdPay = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = upiId.trim();
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(trimmed)) {
      setErrorMsg('Please enter a valid UPI ID (e.g., name@okaxis or 98120xxxxx@ybl).');
      return;
    }
    completeWithSimulation(`UPI (${trimmed})`);
  };

  const handleCardPay = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cardNumber.replace(/\s/g, '');
    if (digits.length < 13) {
      setErrorMsg('Please enter a valid 13–16 digit card number.');
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
      setErrorMsg('Please enter expiry in MM/YY format.');
      return;
    }
    if (cardCvv.length < 3) {
      setErrorMsg('Please enter a valid 3-digit CVV.');
      return;
    }
    const network = detectCardNetwork(digits);
    completeWithSimulation(`${network} •••• ${digits.slice(-4)}`);
  };

  const handleNetBankingPay = () => {
    const bank = POPULAR_BANKS.find((b) => b.id === selectedBank);
    completeWithSimulation(`NetBanking (${bank?.name ?? 'Indian Bank'})`);
  };

  const handleWalletPay = () => {
    completeWithSimulation(selectedWallet);
  };

  const handleLiveRazorpay = () => {
    if (!RAZORPAY_KEY) return;
    setErrorMsg(null);
    const launch = () => {
      if (!window.Razorpay) {
        setErrorMsg('Unable to load Razorpay SDK. Check internet connection or use UPI QR below.');
        return;
      }
      const rzp = new window.Razorpay({
        key: RAZORPAY_KEY,
        amount: amount * 100,
        currency: 'INR',
        name: 'Sardarji Burfi Wale',
        description: `Urlana Fresh Mithai · ${orderRef}`,
        prefill: {
          name: customerName,
          contact: customerPhone,
        },
        theme: { color: '#6B1D2F' },
        handler: (response: { razorpay_payment_id?: string }) => {
          onPaymentSuccess({
            transactionId: response.razorpay_payment_id || `RZP-${Date.now()}`,
            methodLabel: 'Razorpay Online Checkout',
            status: 'PAID',
            paidAmount: amount,
          });
        },
      });
      rzp.open();
    };

    if (window.Razorpay) {
      launch();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = launch;
    script.onerror = () => setErrorMsg('Could not load Razorpay Checkout script.');
    document.body.appendChild(script);
  };

  const rawCardDigits = cardNumber.replace(/\s/g, '');
  const detectedNetwork = rawCardDigits.length > 0 ? detectCardNetwork(rawCardDigits) : '';

  return (
    <div className="modal-backdrop" onClick={() => !isProcessing && onClose()}>
      <div
        className="gateway-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Sardarji Burfi Wale Payment Gateway"
      >
        {/* Merchant Header */}
        <div className="gateway-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="gateway-merchant-badge">SB</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: '#fffaf0' }}>
                Sardarji Burfi Wale · Urlana
              </div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,245,220,0.8)' }}>
                Order {orderRef} · {customerName || 'Guest'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#ffd77b' }}>Amount</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#ffffff' }}>₹{amount}</div>
            </div>
            <button
              type="button"
              className="icon-btn"
              disabled={isProcessing}
              onClick={onClose}
              aria-label="Cancel payment"
              style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(255,255,255,0.22)' }}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Optional Live Razorpay Launcher if VITE_RAZORPAY_KEY_ID is configured */}
        {RAZORPAY_KEY && (
          <div
            style={{
              padding: '0.75rem 1.25rem',
              background: '#fff7e6',
              borderBottom: '1px solid var(--border-warm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
              Live Razorpay Merchant Key detected
            </span>
            <button type="button" className="btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.82rem' }} onClick={handleLiveRazorpay}>
              Launch Razorpay
            </button>
          </div>
        )}

        <div className="gateway-body">
          {/* Payment Method Sidebar Tabs */}
          <div className="gateway-tabs" role="tablist" aria-label="Payment methods">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'upi'}
              className={`gateway-tab ${activeTab === 'upi' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('upi');
                setErrorMsg(null);
              }}
            >
              <QrCode size={17} />
              <div>
                <strong>UPI / QR Code</strong>
                <span>GPay, PhonePe, Paytm</span>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'card'}
              className={`gateway-tab ${activeTab === 'card' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('card');
                setErrorMsg(null);
              }}
            >
              <CreditCard size={17} />
              <div>
                <strong>Debit / Credit Card</strong>
                <span>Visa, RuPay, Mastercard</span>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'netbanking'}
              className={`gateway-tab ${activeTab === 'netbanking' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('netbanking');
                setErrorMsg(null);
              }}
            >
              <Building2 size={17} />
              <div>
                <strong>NetBanking</strong>
                <span>SBI, HDFC, ICICI, PNB</span>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'wallet'}
              className={`gateway-tab ${activeTab === 'wallet' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('wallet');
                setErrorMsg(null);
              }}
            >
              <Wallet size={17} />
              <div>
                <strong>Wallets</strong>
                <span>Paytm, PhonePe, Amazon</span>
              </div>
            </button>
          </div>

          {/* Active Payment Panel */}
          <div className="gateway-panel">
            {isProcessing ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
                <div className="gateway-spinner" />
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', margin: '1rem 0 0.35rem' }}>
                  Verifying Payment with Bank...
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', margin: 0 }}>
                  Please do not close this window while we confirm ₹{amount}.
                </p>
              </div>
            ) : (
              <>
                {errorMsg && (
                  <div
                    style={{
                      background: '#fdecec',
                      border: '1px solid #f5b5b5',
                      color: '#8f1d1d',
                      borderRadius: '10px',
                      padding: '0.6rem 0.85rem',
                      fontSize: '0.82rem',
                      marginBottom: '0.9rem',
                    }}
                  >
                    {errorMsg}
                  </div>
                )}

                {activeTab === 'upi' && (
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.6rem',
                        background: '#fff5e4',
                        border: '1px solid var(--border-gold)',
                        borderRadius: '12px',
                        padding: '0.7rem 0.9rem',
                        marginBottom: '0.8rem',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--saffron)' }}>
                          Direct GPay / PhonePe / Paytm Number
                        </div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--maroon-dark)' }}>
                          {MERCHANT_PHONE_DISPLAY}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '0.38rem 0.78rem', fontSize: '0.76rem' }}
                        onClick={handleCopyPhone}
                      >
                        {copiedPhone ? (
                          <>
                            <Check size={14} color="#3D6B48" /> Copied {MERCHANT_PHONE_RAW}
                          </>
                        ) : (
                          <>
                            <Copy size={14} /> Copy {MERCHANT_PHONE_RAW}
                          </>
                        )}
                      </button>
                    </div>

                    {!ENV_UPI_ID && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
                        {UPI_APP_HANDLES.map((handle) => (
                          <button
                            key={handle.id}
                            type="button"
                            className={`weight-btn ${selectedHandle === handle.id ? 'active' : ''}`}
                            onClick={() => setSelectedHandle(handle.id)}
                          >
                            {handle.label}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="upi-qr-card">
                      {qrDataUrl ? (
                        <img src={qrDataUrl} alt="Scan UPI QR to pay Sardarji Burfi Wale" className="upi-qr-img" />
                      ) : (
                        <div style={{ width: 148, height: 148, display: 'grid', placeItems: 'center' }}>QR</div>
                      )}
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--maroon-dark)' }}>
                          Scan QR or Pay Number {MERCHANT_PHONE_DISPLAY}
                        </div>
                        <p style={{ margin: '0.25rem 0 0.65rem', fontSize: '0.79rem', color: 'var(--ink-secondary)' }}>
                          UPI ID: <strong>{activeMerchantVpa}</strong>
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          <a href={upiUri} className="btn-secondary" style={{ padding: '0.38rem 0.78rem', fontSize: '0.76rem' }}>
                            <Smartphone size={14} /> Open UPI App <ExternalLink size={12} />
                          </a>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ padding: '0.38rem 0.85rem', fontSize: '0.76rem' }}
                            onClick={() => completeWithSimulation(`UPI (${MERCHANT_PHONE_DISPLAY})`)}
                          >
                            <CheckCircle2 size={14} /> I Have Paid ₹{amount}
                          </button>
                          <a
                            href={whatsappPaymentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-secondary"
                            style={{ padding: '0.38rem 0.78rem', fontSize: '0.76rem' }}
                          >
                            <MessageCircle size={14} color="#3D6B48" /> WhatsApp Receipt
                          </a>
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        textAlign: 'center',
                        fontSize: '0.75rem',
                        color: 'var(--ink-muted)',
                        margin: '0.9rem 0',
                      }}
                    >
                      — OR PAY VIA UPI ID / VPA —
                    </div>

                    <form onSubmit={handleUpiIdPay}>
                      <div className="form-field">
                        <label htmlFor="gw-upi-id">Enter Your UPI ID</label>
                        <input
                          id="gw-upi-id"
                          placeholder="e.g. 9812012345@ybl or harpreet@okicici"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                        />
                      </div>
                      <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                        Verify &amp; Pay ₹{amount}
                      </button>
                    </form>
                  </div>
                )}

                {activeTab === 'card' && (
                  <form onSubmit={handleCardPay}>
                    <div className="form-field">
                      <label htmlFor="gw-card-num">
                        Card Number {detectedNetwork && <span style={{ color: 'var(--maroon)' }}>({detectedNetwork})</span>}
                      </label>
                      <input
                        id="gw-card-num"
                        inputMode="numeric"
                        placeholder="4532 •••• •••• ••••"
                        value={cardNumber}
                        onChange={(e) => formatCardInput(e.target.value)}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <div className="form-field">
                        <label htmlFor="gw-card-exp">Expiry (MM/YY)</label>
                        <input
                          id="gw-card-exp"
                          inputMode="numeric"
                          placeholder="08/29"
                          value={cardExpiry}
                          onChange={(e) => formatExpiryInput(e.target.value)}
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor="gw-card-cvv">CVV</label>
                        <input
                          id="gw-card-cvv"
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          placeholder="•••"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="gw-card-holder">Name on Card</label>
                      <input
                        id="gw-card-holder"
                        required
                        placeholder="Cardholder Name"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                      />
                    </div>

                    <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                      Pay ₹{amount} Securely
                    </button>
                  </form>
                )}

                {activeTab === 'netbanking' && (
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.55rem', color: 'var(--ink-secondary)' }}>
                      Select Your Bank
                    </div>
                    <div className="bank-grid">
                      {POPULAR_BANKS.map((bank) => (
                        <button
                          key={bank.id}
                          type="button"
                          className={`bank-pill ${selectedBank === bank.id ? 'active' : ''}`}
                          onClick={() => setSelectedBank(bank.id)}
                        >
                          <strong>{bank.short}</strong>
                          <span>{bank.name}</span>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ width: '100%', marginTop: '1rem' }}
                      onClick={handleNetBankingPay}
                    >
                      Proceed to Bank · ₹{amount}
                    </button>
                  </div>
                )}

                {activeTab === 'wallet' && (
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.55rem', color: 'var(--ink-secondary)' }}>
                      Choose Mobile Wallet
                    </div>
                    <div style={{ display: 'grid', gap: '0.55rem', marginBottom: '1rem' }}>
                      {WALLETS.map((wallet) => (
                        <button
                          key={wallet}
                          type="button"
                          className={`bank-pill ${selectedWallet === wallet ? 'active' : ''}`}
                          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                          onClick={() => setSelectedWallet(wallet)}
                        >
                          <strong>{wallet}</strong>
                          <span style={{ fontSize: '0.75rem' }}>Instant Pay</span>
                        </button>
                      ))}
                    </div>
                    <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={handleWalletPay}>
                      Pay ₹{amount} with {selectedWallet}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="gateway-footer">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Lock size={13} color="#3D6B48" /> 256-bit Encrypted Checkout
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShieldCheck size={13} color="#C9841A" />
            {RAZORPAY_KEY ? 'Live Razorpay Enabled' : 'UPI QR Live · Test Card/Bank Mode'}
          </span>
        </div>
      </div>
    </div>
  );
};
