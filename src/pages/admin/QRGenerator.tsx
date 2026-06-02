import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Copy, Check, QrCode, Link2, Banknote, Sparkles } from 'lucide-react';
import { useAppContext } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generatePixPayload } from '@/lib/pix';

type Mode = 'link' | 'pix';
type EyeStyle = 'square' | 'rounded' | 'circle';

interface Preset {
  name: string;
  fg: string;
  bg: string;
  eye: string;
}

const PRESETS: Preset[] = [
  { name: 'Clássico', fg: '#000000', bg: '#ffffff', eye: '#000000' },
  { name: 'Tinta', fg: '#0f172a', bg: '#ffffff', eye: '#0f172a' },
  { name: 'Vermelho', fg: '#dc2626', bg: '#ffffff', eye: '#7f1d1d' },
  { name: 'Verde Zap', fg: '#16a34a', bg: '#ffffff', eye: '#14532d' },
  { name: 'Azul', fg: '#2563eb', bg: '#ffffff', eye: '#1e3a8a' },
  { name: 'Roxo', fg: '#7c3aed', bg: '#ffffff', eye: '#4c1d95' },
  { name: 'Dark', fg: '#ffffff', bg: '#0f172a', eye: '#22d3ee' },
  { name: 'Pôr do sol', fg: '#ea580c', bg: '#fff7ed', eye: '#9a3412' },
];

const hex = (h: string) => h.replace('#', '').padStart(6, '0');

const QRGenerator: React.FC = () => {
  const { settings } = useAppContext();
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  const [mode, setMode] = useState<Mode>('link');
  const [linkValue, setLinkValue] = useState<string>(
    `${window.location.origin}/?loja=${settings.slug || ''}`
  );

  const [pixKey, setPixKey] = useState('');
  const [pixName, setPixName] = useState(settings.name || '');
  const [pixCity, setPixCity] = useState('SAO PAULO');
  const [pixAmount, setPixAmount] = useState<string>('');
  const [pixDesc, setPixDesc] = useState('');

  const [fg, setFg] = useState(settings.primaryColor || '#000000');
  const [bg, setBg] = useState('#ffffff');
  const [eyeColor, setEyeColor] = useState(settings.primaryColor || '#000000');
  const [eyeStyle, setEyeStyle] = useState<EyeStyle>('rounded');
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(20);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || '');
  const [showLogo, setShowLogo] = useState(true);
  const [caption, setCaption] = useState('');

  const pixPayload = useMemo(() => {
    if (mode !== 'pix' || !pixKey) return '';
    return generatePixPayload({
      pixKey,
      merchantName: pixName,
      merchantCity: pixCity,
      amount: pixAmount ? parseFloat(pixAmount.replace(',', '.')) : undefined,
      description: pixDesc,
    });
  }, [mode, pixKey, pixName, pixCity, pixAmount, pixDesc]);

  const data = mode === 'link' ? linkValue : pixPayload;

  const qrApiUrl = useMemo(() => {
    if (!data) return '';
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=0&ecc=H&qzone=0&color=${hex(fg)}&bgcolor=${hex(bg)}&data=${encodeURIComponent(data)}`;
  }, [data, size, fg, bg]);

  // Render to canvas with logo overlay + caption
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const cap = caption.trim();
    const W = size + margin * 2;
    const H = W + (cap ? 56 : 0);
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, margin, margin, size, size);

      // Eye style overlay (decorative) — draw rounded/circle frames over the 3 corner eyes
      if (eyeStyle !== 'square') {
        const eyeSize = Math.round(size * 0.18);
        const positions = [
          [margin, margin],
          [margin + size - eyeSize, margin],
          [margin, margin + size - eyeSize],
        ];
        positions.forEach(([x, y]) => {
          ctx.fillStyle = bg;
          ctx.fillRect(x, y, eyeSize, eyeSize);
          ctx.fillStyle = eyeColor;
          const r = eyeStyle === 'circle' ? eyeSize / 2 : eyeSize * 0.25;
          roundRect(ctx, x, y, eyeSize, eyeSize, r);
          ctx.fill();
          ctx.fillStyle = bg;
          const inset = eyeSize * 0.14;
          roundRect(ctx, x + inset, y + inset, eyeSize - inset * 2, eyeSize - inset * 2, Math.max(0, r - inset));
          ctx.fill();
          ctx.fillStyle = eyeColor;
          const inset2 = eyeSize * 0.3;
          roundRect(ctx, x + inset2, y + inset2, eyeSize - inset2 * 2, eyeSize - inset2 * 2, Math.max(0, r - inset2));
          ctx.fill();
        });
      }

      if (cap) {
        ctx.fillStyle = fg;
        ctx.font = 'bold 22px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(cap, W / 2, W + 36);
      }

      if (showLogo && logoUrl) {
        const logo = new Image();
        logo.crossOrigin = 'anonymous';
        logo.onload = () => {
          const ls = Math.round(size * 0.22);
          const lx = margin + (size - ls) / 2;
          const ly = margin + (size - ls) / 2;
          const pad = 8;
          ctx.fillStyle = bg;
          roundRect(ctx, lx - pad, ly - pad, ls + pad * 2, ls + pad * 2, 12);
          ctx.fill();
          ctx.drawImage(logo, lx, ly, ls, ls);
        };
        logo.onerror = () => {};
        logo.src = logoUrl;
      }
    };
    img.onerror = () => {};
    img.src = qrApiUrl;
  }, [qrApiUrl, logoUrl, showLogo, size, margin, bg, fg, eyeColor, eyeStyle, caption, data]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `qrcode-${mode}-${Date.now()}.png`;
    a.click();
  };

  const handleCopyData = async () => {
    if (!data) return;
    await navigator.clipboard.writeText(data);
    setCopied(true);
    toast({ title: mode === 'pix' ? 'Código PIX copiado!' : 'Link copiado!' });
    setTimeout(() => setCopied(false), 2000);
  };

  const applyPreset = (p: Preset) => {
    setFg(p.fg); setBg(p.bg); setEyeColor(p.eye);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-2">
          <Sparkles className="w-7 h-7" style={{ color: settings.primaryColor }} />
          Gerador de QR Code
        </h1>
        <p className="text-gray-500">Crie QR Codes personalizados para o link da sua loja ou pagamentos PIX.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6">
        <Card className="border-none shadow-lg">
          <CardContent className="p-6 space-y-6">
            {/* Mode tabs */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
              <button
                onClick={() => setMode('link')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg font-bold text-sm transition ${
                  mode === 'link' ? 'bg-white shadow text-gray-900' : 'text-gray-500'
                }`}
              >
                <Link2 className="w-4 h-4" /> Link da Loja
              </button>
              <button
                onClick={() => setMode('pix')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg font-bold text-sm transition ${
                  mode === 'pix' ? 'bg-white shadow text-gray-900' : 'text-gray-500'
                }`}
              >
                <Banknote className="w-4 h-4" /> PIX
              </button>
            </div>

            {mode === 'link' ? (
              <div>
                <label className="text-xs font-bold uppercase text-gray-500">URL ou texto</label>
                <Input value={linkValue} onChange={(e) => setLinkValue(e.target.value)} placeholder="https://..." className="mt-1 font-mono" />
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-500">Chave PIX *</label>
                  <Input value={pixKey} onChange={(e) => setPixKey(e.target.value)} placeholder="email, CPF, telefone ou aleatória" className="mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold uppercase text-gray-500">Nome do recebedor</label>
                    <Input value={pixName} onChange={(e) => setPixName(e.target.value)} maxLength={25} className="mt-1" />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-gray-500">Cidade</label>
                    <Input value={pixCity} onChange={(e) => setPixCity(e.target.value)} maxLength={15} className="mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold uppercase text-gray-500">Valor (opcional)</label>
                    <Input value={pixAmount} onChange={(e) => setPixAmount(e.target.value)} placeholder="0.00" inputMode="decimal" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-gray-500">Descrição (opcional)</label>
                    <Input value={pixDesc} onChange={(e) => setPixDesc(e.target.value)} maxLength={40} className="mt-1" />
                  </div>
                </div>
              </div>
            )}

            {/* Presets */}
            <div>
              <label className="text-xs font-bold uppercase text-gray-500 mb-2 block">Estilos prontos</label>
              <div className="grid grid-cols-4 gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    onClick={() => applyPreset(p)}
                    className="group flex flex-col items-center gap-1 p-2 rounded-xl border-2 border-transparent hover:border-gray-300 transition"
                  >
                    <div className="flex gap-0.5">
                      <span className="w-3 h-3 rounded-sm" style={{ background: p.bg, border: '1px solid #e5e7eb' }} />
                      <span className="w-3 h-3 rounded-sm" style={{ background: p.fg }} />
                      <span className="w-3 h-3 rounded-sm" style={{ background: p.eye }} />
                    </div>
                    <span className="text-[10px] font-bold text-gray-600">{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div className="grid grid-cols-3 gap-3">
              <ColorField label="Cor dos pontos" value={fg} onChange={setFg} />
              <ColorField label="Fundo" value={bg} onChange={setBg} />
              <ColorField label="Cor dos olhos" value={eyeColor} onChange={setEyeColor} />
            </div>

            {/* Eye style */}
            <div>
              <label className="text-xs font-bold uppercase text-gray-500 mb-2 block">Formato dos olhos</label>
              <div className="grid grid-cols-3 gap-2">
                {(['square', 'rounded', 'circle'] as EyeStyle[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => setEyeStyle(s)}
                    className={`py-2 rounded-xl font-bold text-xs uppercase border-2 transition ${
                      eyeStyle === s ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {s === 'square' ? 'Quadrado' : s === 'rounded' ? 'Arredondado' : 'Círculo'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold uppercase text-gray-500">Tamanho ({size}px)</label>
                <input type="range" min={256} max={1024} step={32} value={size} onChange={(e) => setSize(+e.target.value)} className="w-full mt-2" />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-500">Margem ({margin}px)</label>
                <input type="range" min={0} max={60} step={4} value={margin} onChange={(e) => setMargin(+e.target.value)} className="w-full mt-2" />
              </div>
            </div>

            {/* Logo */}
            <div>
              <label className="text-xs font-bold uppercase text-gray-500">Logo central (URL)</label>
              <Input value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://..." className="mt-1" />
              <label className="flex items-center gap-2 mt-2 text-sm text-gray-700">
                <input type="checkbox" checked={showLogo} onChange={(e) => setShowLogo(e.target.checked)} />
                Exibir logo no centro
              </label>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-gray-500">Legenda (opcional)</label>
              <Textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={1} maxLength={40} placeholder="Ex: Escaneie para pedir" className="mt-1" />
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card className="border-none shadow-lg">
          <CardContent className="p-6 flex flex-col items-center">
            <div className="flex items-center gap-2 mb-3 text-gray-700">
              <QrCode className="w-5 h-5" />
              <h3 className="font-black uppercase text-sm tracking-wide">Pré-visualização</h3>
            </div>
            <div className="p-4 bg-white border rounded-2xl shadow-inner overflow-hidden">
              {data ? (
                <canvas ref={canvasRef} className="max-w-full h-auto" style={{ maxWidth: 360 }} />
              ) : (
                <div className="w-72 h-72 flex items-center justify-center text-gray-400 text-sm text-center px-6">
                  {mode === 'pix' ? 'Preencha a chave PIX para gerar o código' : 'Informe um link para gerar o QR'}
                </div>
              )}
            </div>

            <div className="w-full mt-5 space-y-2">
              <Button onClick={handleDownload} disabled={!data} className="w-full" style={{ backgroundColor: settings.primaryColor }}>
                <Download className="w-4 h-4 mr-2" /> Baixar PNG
              </Button>
              <Button onClick={handleCopyData} disabled={!data} variant="outline" className="w-full">
                {copied ? <Check className="w-4 h-4 mr-2 text-green-600" /> : <Copy className="w-4 h-4 mr-2" />}
                {mode === 'pix' ? 'Copiar código PIX (copia e cola)' : 'Copiar link'}
              </Button>
            </div>

            {mode === 'pix' && data && (
              <div className="w-full mt-4 p-3 bg-gray-50 rounded-xl">
                <p className="text-[10px] font-bold uppercase text-gray-500 mb-1">PIX copia e cola</p>
                <p className="text-[11px] font-mono break-all text-gray-700">{data}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs font-bold uppercase text-gray-500">{label}</label>
      <div className="mt-1 flex items-center gap-2 p-1 border rounded-lg">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-10 h-9 rounded cursor-pointer border-0" />
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="flex-1 text-xs font-mono outline-none bg-transparent" />
      </div>
    </div>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export default QRGenerator;
