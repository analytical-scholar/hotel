import { useState } from "react";
import { toast } from "sonner";

const FAQS = [
  {
    q: "What are the check-in and check-out times at Skyline Suites?",
    a: "Standard check-in begins at 2:00 PM West Africa Time. Check-out is until 12:00 PM (Noon). Express early check-in or late check-out can be requested through the front desk concierge.",
  },
  {
    q: "How does bank transfer payment verification work?",
    a: "When you select Bank Transfer, you transfer to our Zenith Bank corporate account and upload your payment receipt or enter the reference. Our reception desk verifies transfers within 15–30 minutes to confirm your reservation.",
  },
  {
    q: "Can I cancel or modify my confirmed reservation?",
    a: "Modifications or cancellations must be handled through direct communication with our front desk reception to ensure guest policy compliance and room inventory availability.",
  },
  {
    q: "Is airport shuttle service available from Lagos Airport (LOS)?",
    a: "Yes, Skyline Suites provides executive chauffeured airport transfers from Murtala Muhammed International Airport. Please inform concierge at least 12 hours prior to arrival.",
  },
  {
    q: "Are high-speed Wi-Fi and breakfast included?",
    a: "All guest stays include complimentary high-speed fiber Wi-Fi and complimentary executive gourmet breakfast at our Atlantic Terrace Restaurant.",
  },
];

export function GuestSupportView() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isLiveChatOpen, setIsLiveChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "bot" | "user"; text: string }>>(
    [
      {
        sender: "bot",
        text: "Hello! Welcome to Skyline Suites Concierge AI Assistant. How can we assist your stay in Lekki today?",
      },
    ],
  );
  const [inputMsg, setInputMsg] = useState("");

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userText = inputMsg;
    setChatMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setInputMsg("");

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: `Thank you for reaching out regarding "${userText}". Our front desk team has received your message and will respond shortly. For urgent inquiries, call +234 812 345 6789.`,
        },
      ]);
    }, 1000);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-outline-variant/40 pb-4">
        <h2 className="font-display text-2xl font-bold text-primary">Guest Concierge & Support</h2>
        <p className="text-xs text-on-surface-variant mt-0.5">
          24/7 dedicated support, front desk contact channels, and hotel guidelines.
        </p>
      </div>

      {/* Quick Contact Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 space-y-2 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl">
            📞
          </div>
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest block">
            Direct Line
          </span>
          <p className="font-mono text-xs font-bold text-primary">+234 812 345 6789</p>
          <a
            href="tel:+2348123456789"
            className="text-[11px] font-bold text-secondary hover:underline block pt-1"
          >
            Call Front Desk Now →
          </a>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 space-y-2 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center text-xl">
            💬
          </div>
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest block">
            WhatsApp Concierge
          </span>
          <p className="font-mono text-xs font-bold text-emerald-950">+234 812 345 6789</p>
          <a
            href="https://wa.me/2348123456789"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] font-bold text-emerald-800 hover:underline block pt-1"
          >
            Open WhatsApp Chat →
          </a>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 space-y-2 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center text-xl">
            ✉️
          </div>
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest block">
            Concierge Email
          </span>
          <p className="font-mono text-xs font-bold text-primary truncate">
            concierge@skylinesuites.ng
          </p>
          <a
            href="mailto:concierge@skylinesuites.ng"
            className="text-[11px] font-bold text-secondary hover:underline block pt-1"
          >
            Send Email Inquiry →
          </a>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 space-y-2 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center text-xl">
            🤖
          </div>
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest block">
            Live Support Chat
          </span>
          <p className="text-xs font-bold text-primary">Interactive Assistant</p>
          <button
            type="button"
            onClick={() => setIsLiveChatOpen(true)}
            className="text-[11px] font-bold text-amber-900 hover:underline block pt-1"
          >
            Launch Live Chat →
          </button>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-xs space-y-4">
        <div>
          <h3 className="font-display text-xl font-bold text-primary">
            Frequently Asked Questions
          </h3>
          <p className="text-xs text-on-surface-variant">
            Quick answers to guest inquiries regarding stay policies and amenities.
          </p>
        </div>

        <div className="divide-y divide-outline-variant/40 border border-outline-variant/40 rounded-xl overflow-hidden">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;

            return (
              <div key={idx} className="bg-white">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 text-left font-display font-semibold text-xs md:text-sm text-primary flex items-center justify-between hover:bg-surface-container-low transition-colors"
                >
                  <span>{faq.q}</span>
                  <span className="text-secondary font-bold text-base">{isOpen ? "−" : "+"}</span>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-on-surface-variant leading-relaxed bg-surface-container-low/40 border-t border-outline-variant/20 pt-2">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Chat Modal Placeholder */}
      {isLiveChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-outline-variant/60 w-full max-w-md shadow-2xl flex flex-col h-[500px]">
            <div className="p-4 bg-primary text-white rounded-t-2xl flex items-center justify-between">
              <div>
                <h4 className="font-display font-bold text-sm">Skyline Concierge Live Chat</h4>
                <span className="text-[10px] text-teal-200">Online 24/7 Front Desk Support</span>
              </div>
              <button
                type="button"
                onClick={() => setIsLiveChatOpen(false)}
                className="text-white hover:text-amber-300 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-surface-container-low/50 text-xs">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      msg.sender === "user"
                        ? "bg-primary text-white rounded-br-none"
                        : "bg-white border border-outline-variant/60 text-primary rounded-bl-none shadow-2xs"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSendChat}
              className="p-3 border-t border-outline-variant/40 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 p-2 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-secondary text-primary font-bold text-xs rounded-xl hover:bg-secondary-container"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
