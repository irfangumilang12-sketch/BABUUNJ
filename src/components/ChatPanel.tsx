import {Send} from 'lucide-react';
import React, {useState} from 'react';
import {useBabunj} from '../services/babunjStore';

interface ChatPanelProps {
  pesananId: string;
  currentUserId: string;
  readOnly?: boolean;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  pesananId,
  currentUserId,
  readOnly = false,
}) => {
  const {state, kirimChat, getCustomerById, getPetugasById} = useBabunj();
  const [text, setText] = useState('');

  const messages = state.chatList.filter((m) => m.pesananId === pesananId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || readOnly) return;
    kirimChat(pesananId, currentUserId, text);
    setText('');
  };

  const getSenderName = (id: string) => {
    const p = getPetugasById(id);
    if (p) return p.nama.split(' ')[0];
    const c = getCustomerById(id);
    if (c) return c.nama.split(' ')[0];
    return 'Pengguna';
  };

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700">
          Chat Pesanan {pesananId}
        </span>
        <span className="font-mono-num text-[11px] text-slate-500">
          {messages.length} pesan
        </span>
      </div>

      <div className="max-h-64 min-h-[150px] overflow-y-auto p-3.5 space-y-2.5 bg-slate-50/40">
        {messages.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500">
            Belum ada pesan. Mulai koordinasi detail titik temu atau pesanan di sini.
          </p>
        ) : (
          messages.map((msg) => {
            const isMine = msg.pengirimId === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    isMine
                      ? 'bg-emerald-800 text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {!isMine && (
                    <p className="mb-0.5 text-[11px] font-semibold text-emerald-700">
                      {getSenderName(msg.pengirimId)}
                    </p>
                  )}
                  <p>{msg.isi}</p>
                </div>
                <span className="mt-1 font-mono-num text-[10px] text-slate-400">
                  {msg.waktu}
                </span>
              </div>
            );
          })
        )}
      </div>

      {!readOnly && (
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Tulis pesan untuk koordinasi..."
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Kirim pesan"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-white transition hover:bg-emerald-900 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      )}
    </div>
  );
};
