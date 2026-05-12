
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../store';
import { Card, Button, Input, Field } from '../components/admin/AdminUI';

export const Login: React.FC = () => {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const { login, settings } = useAppContext();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(user, pass)) navigate('/admin');
    else alert('Credenciais inválidas!');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <Card className="p-8 w-full max-w-md shadow-xl animate-in zoom-in-95 duration-300">
        <div className="text-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg"
            style={{ backgroundColor: settings.primaryColor || '#1D4ED8' }}
          >
            {settings.logoUrl
              ? <img src={settings.logoUrl} className="w-8 h-8 object-contain brightness-0 invert" alt="Logo" />
              : <span className="text-white font-bold text-xl">{settings.name?.[0] || 'A'}</span>}
          </div>
          <h1 className="text-xl font-bold text-gray-900">{settings.name}</h1>
          <p className="text-sm text-gray-500 mt-1">Painel administrativo</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Usuário">
            <Input required type="text" value={user} onChange={e => setUser(e.target.value)} placeholder="admin" />
          </Field>
          <Field label="Senha">
            <Input required type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" />
          </Field>
          <Button type="submit" className="w-full mt-2">Acessar painel</Button>
        </form>
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/')}
            className="text-xs font-semibold text-gray-400 hover:text-gray-700 transition-colors"
          >
            Voltar para a loja
          </button>
        </div>
      </Card>
    </div>
  );
};
