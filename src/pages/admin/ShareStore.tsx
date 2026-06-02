import React, { useMemo, useState } from 'react';
import { Copy, Check, Download, Share2, QrCode, Link2, MessageCircle, Facebook } from 'lucide-react';
import { useAppContext } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 40);

const ShareStore: React.FC = () => {
  const { settings, updateSettings } = useAppContext();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [slug, setSlug] = useState(settings.slug || slugify(settings.name));
  const [tagline, setTagline] = useState(settings.shareTagline || '');

  const publicUrl = useMemo(() => {
    const base = window.location.origin;
    return slug ? `${base}/?loja=${slug}` : base;
  }, [slug]);

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=10&data=${encodeURIComponent(publicUrl)}`;

  const handleSave = () => {
    updateSettings({ ...settings, slug, shareTagline: tagline });
    toast({ title: 'Link público salvo!' });
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    toast({ title: 'Link copiado!' });
    setTimeout(() => setCopied(false), 2000);
  };

  const shareText = `${tagline || `Conheça ${settings.name}`}\n${publicUrl}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicUrl)}`;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: settings.name, text: tagline, url: publicUrl });
      } catch {}
    } else {
      handleCopy();
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-black text-gray-900">Link Público & QR Code</h1>
        <p className="text-gray-500">Compartilhe sua loja em qualquer lugar — redes sociais, cartão, balcão.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg">
          <CardContent className="p-6 space-y-5">
            <div>
              <label className="text-xs font-bold uppercase text-gray-500">Identificador da loja</label>
              <Input
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="minha-loja"
                className="mt-1 font-mono"
              />
              <p className="text-xs text-gray-400 mt-1">Letras, números e hífens. Aparece na URL.</p>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-gray-500">Frase de divulgação</label>
              <Textarea
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Peça pelo WhatsApp com poucos cliques!"
                rows={3}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-gray-500">Link público</label>
              <div className="mt-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-100 border border-gray-200">
                <Link2 className="w-4 h-4 text-gray-500 shrink-0" />
                <span className="text-sm font-mono text-gray-700 truncate flex-1">{publicUrl}</span>
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg hover:bg-white"
                  aria-label="Copiar"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-gray-600" />}
                </button>
              </div>
            </div>

            <Button
              onClick={handleSave}
              className="w-full"
              style={{ backgroundColor: settings.primaryColor }}
            >
              Salvar configurações
            </Button>

            <div className="pt-4 border-t border-gray-100">
              <p className="text-xs font-bold uppercase text-gray-500 mb-3">Compartilhar em</p>
              <div className="grid grid-cols-3 gap-2">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1 p-3 rounded-xl bg-green-50 text-green-700 hover:bg-green-100 transition"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-xs font-bold">WhatsApp</span>
                </a>
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1 p-3 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                >
                  <Facebook className="w-5 h-5" />
                  <span className="text-xs font-bold">Facebook</span>
                </a>
                <button
                  onClick={handleNativeShare}
                  className="flex flex-col items-center gap-1 p-3 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
                >
                  <Share2 className="w-5 h-5" />
                  <span className="text-xs font-bold">Mais</span>
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <div className="flex items-center gap-2 mb-3 text-gray-700">
              <QrCode className="w-5 h-5" />
              <h3 className="font-black uppercase text-sm tracking-wide">QR Code</h3>
            </div>
            <p className="text-xs text-gray-500 mb-4">Imprima ou exiba para clientes escanearem</p>
            <div className="p-4 bg-white border-4 rounded-2xl" style={{ borderColor: settings.primaryColor }}>
              <img src={qrUrl} alt="QR Code da loja" className="w-64 h-64" />
            </div>
            <p className="mt-4 font-bold text-gray-900">{settings.name}</p>
            {tagline && <p className="text-sm text-gray-500 max-w-xs">{tagline}</p>}
            <a
              href={qrUrl}
              download={`qr-${slug || 'loja'}.png`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white font-bold text-sm"
              style={{ backgroundColor: settings.primaryColor }}
            >
              <Download className="w-4 h-4" /> Baixar QR Code
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ShareStore;
