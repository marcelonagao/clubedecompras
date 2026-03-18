import React, { useState, useEffect } from 'react';
import { ShoppingCart, Leaf, User, MapPin, CheckCircle, ClipboardList, Package, DollarSign, Users, CreditCard, QrCode, Plus, Edit2, Trash2, ArrowLeft } from 'lucide-react';

// Dados iniciais
const polos = ['São José dos Campos (Sede)', 'Jacareí', 'Taubaté', 'Caraguatatuba'];

const initialProducts = [
  { id: 1, name: 'Tomate Orgânico (kg)', price: 8.50, image: '🍅' },
  { id: 2, name: 'Alface Crespa (un)', price: 3.00, image: '🥬' },
  { id: 3, name: 'Cenoura Orgânica (kg)', price: 6.20, image: '🥕' },
  { id: 4, name: 'Banana Prata (dz)', price: 7.50, image: '🍌' },
];

export default function App() {
  // --- INJEÇÃO DO TAILWIND (Garante que as cores funcionam no StackBlitz) ---
  useEffect(() => {
    if (!document.getElementById('tailwind-cdn')) {
      const script = document.createElement('script');
      script.id = 'tailwind-cdn';
      script.src = "https://cdn.tailwindcss.com";
      document.head.appendChild(script);
    }
  }, []);

  const [currentScreen, setCurrentScreen] = useState('login');
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState(initialProducts);
  const [orders, setOrders] = useState([]);
  
  // Estado para simular o Gateway
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('pix');

  // Estado para Pedidos Manuais (WhatsApp - Visão do Representante)
  const [isManualOrderModalOpen, setIsManualOrderModalOpen] = useState(false);
  const [manualCustomerName, setManualCustomerName] = useState('');
  const [manualCart, setManualCart] = useState([]);

  // Estado para Gestão de Catálogo (Admin)
  const [adminTab, setAdminTab] = useState('pedidos'); // 'pedidos' ou 'catalogo'
  const [editingProduct, setEditingProduct] = useState(null);

  // Estados para a tela de Login (Simulando o cadastro real)
  const [loginName, setLoginName] = useState('');
  const [selectedPolo, setSelectedPolo] = useState(polos[1]); // Padrão: Jacareí

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, qtd: item.qtd + 1 } : item));
    } else {
      setCart([...cart, { ...product, qtd: 1 }]);
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qtd), 0);

  // --- FUNÇÕES DE CARRINHO MANUAL (REPRESENTANTE) ---
  const addToManualCart = (product) => {
    const existing = manualCart.find(item => item.id === product.id);
    if (existing) {
      setManualCart(manualCart.map(item => item.id === product.id ? { ...item, qtd: item.qtd + 1 } : item));
    } else {
      setManualCart([...manualCart, { ...product, qtd: 1 }]);
    }
  };

  const manualCartTotal = manualCart.reduce((sum, item) => sum + (item.price * item.qtd), 0);

  const confirmManualOrder = (e) => {
    e.preventDefault();
    if(manualCart.length === 0) return alert('Adicione produtos ao pedido!');
    
    const newOrder = {
      id: Math.floor(Math.random() * 10000).toString(),
      customer: `${manualCustomerName} (Via WhatsApp)`,
      polo: user.polo,
      total: manualCartTotal,
      method: 'dinheiro/pix direto',
      status: 'pago', // Como o representante que está lançando, já entra confirmado
      items: manualCart.map(item => ({ id: item.id, name: item.name, qtd: item.qtd }))
    };
    
    setOrders([...orders, newOrder]);
    setIsManualOrderModalOpen(false);
    setManualCustomerName('');
    setManualCart([]);
  };

  // Simula o processamento do Gateway
  const processGatewayPayment = () => {
    setIsProcessingPayment(true);
    
    // Calcula o total com a taxa se for cartão
    const hasFee = paymentMethod === 'credit' || paymentMethod === 'debit';
    const finalTotal = hasFee ? cartTotal * 1.05 : cartTotal;

    // Simula um tempo de carregamento da API de pagamento (ex: Mercado Pago, Stripe)
    setTimeout(() => {
      const newOrder = {
        id: Math.floor(Math.random() * 10000).toString(),
        customer: user.name,
        polo: user.polo,
        total: finalTotal,
        method: paymentMethod,
        status: 'pago', // Como usou gateway, já cai como pago automaticamente!
        items: cart.map(item => ({ id: item.id, name: item.name, qtd: item.qtd }))
      };
      
      setOrders([...orders, newOrder]);
      setCart([]);
      setIsProcessingPayment(false);
      setCurrentScreen('success');
    }, 2000);
  };

  // --- FUNÇÕES DE CATÁLOGO (ADMIN) ---
  const saveProduct = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newProd = {
      id: editingProduct?.id || Date.now(),
      name: formData.get('name'),
      price: parseFloat(formData.get('price')),
      image: formData.get('image') || '📦',
    };

    if (editingProduct?.id) {
      setProducts(products.map(p => p.id === newProd.id ? newProd : p));
    } else {
      setProducts([...products, newProd]);
    }
    setEditingProduct(null);
  };

  const deleteProduct = (id) => {
    if(window.confirm('Remover este produto do catálogo do mês?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };


  // --- TELAS ---
  const renderLogin = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-green-50">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
        <Leaf className="text-green-600 w-16 h-16 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Clube de Compras</h1>
        <p className="text-gray-500 mb-6 text-sm">Simule o cadastro e a segregação por cidades</p>
        
        <div className="text-left mb-6 space-y-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wide">Seu Nome</label>
            <input 
              type="text" 
              value={loginName} 
              onChange={(e) => setLoginName(e.target.value)} 
              placeholder="Ex: João, Maria..." 
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wide">Escolha sua Cidade (Polo)</label>
            <select 
              value={selectedPolo} 
              onChange={(e) => setSelectedPolo(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 outline-none bg-white"
            >
              {polos.map(polo => (
                <option key={polo} value={polo}>{polo}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3">
          <button 
            onClick={() => { 
              if(!loginName) return alert('Digite um nome para testar!');
              setUser({ name: loginName, role: 'cliente', polo: selectedPolo }); 
              setCurrentScreen('shop'); 
            }} 
            className="w-full flex items-center justify-center bg-green-100 text-green-700 font-bold py-3 rounded-xl hover:bg-green-200 transition"
          >
            <User className="mr-2 w-5 h-5" /> Entrar como Cliente
          </button>
          
          <button 
            onClick={() => { 
              if(!loginName) return alert('Digite um nome para testar!');
              setUser({ name: loginName, role: 'representante', polo: selectedPolo }); 
              setCurrentScreen('dashboard_rep'); 
            }} 
            className="w-full flex items-center justify-center bg-blue-100 text-blue-700 font-bold py-3 rounded-xl hover:bg-blue-200 transition"
          >
            <Users className="mr-2 w-5 h-5" /> Entrar como Representante
          </button>
          
          <div className="pt-4 mt-4 border-t border-gray-100">
            <button 
              onClick={() => { 
                setUser({ name: 'Você (Gestor)', role: 'consolidador', polo: 'Todas as Cidades' }); 
                setCurrentScreen('dashboard_admin'); 
              }} 
              className="w-full flex items-center justify-center bg-gray-800 text-white font-bold py-3 rounded-xl hover:bg-gray-900 transition shadow-lg"
            >
              <Package className="mr-2 w-5 h-5" /> Entrar como Gestor Geral
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderShop = () => (
    <div className="pb-24 pt-4 px-4 max-w-4xl mx-auto">
      <div className="bg-green-100 text-green-800 p-4 rounded-xl mb-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center">
          <MapPin className="w-5 h-5 mr-2" />
          <span>Retirada: <strong>{user.polo}</strong></span>
        </div>
      </div>

      <h2 className="text-xl font-bold text-gray-800 mb-4">Catálogo do Mês</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {products.map(product => {
          const cartItem = cart.find(c => c.id === product.id);
          return (
            <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col items-center text-center">
              <span className="text-5xl mb-3">{product.image}</span>
              <h3 className="font-semibold text-gray-800 text-sm h-10">{product.name}</h3>
              <p className="text-green-600 font-bold mb-4">R$ {product.price.toFixed(2).replace('.', ',')}</p>
              
              {cartItem ? (
                 <div className="flex items-center justify-between w-full bg-gray-100 rounded-lg p-1">
                   <button onClick={() => setCart(cart.map(i => i.id === product.id ? {...i, qtd: Math.max(0, i.qtd - 1)} : i).filter(i => i.qtd > 0))} className="w-8 h-8 flex items-center justify-center bg-white rounded shadow text-gray-600 font-bold">-</button>
                   <span className="font-bold">{cartItem.qtd}</span>
                   <button onClick={() => addToCart(product)} className="w-8 h-8 flex items-center justify-center bg-white rounded shadow text-green-600 font-bold">+</button>
                 </div>
              ) : (
                <button onClick={() => addToCart(product)} className="w-full bg-green-50 text-green-700 py-2 rounded-lg font-bold hover:bg-green-100 transition border border-green-200">
                  Comprar
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  );

  const renderCheckout = () => {
    // Lógica para adicionar a taxa de 5% no cartão
    const hasFee = paymentMethod === 'credit' || paymentMethod === 'debit';
    const feeAmount = hasFee ? cartTotal * 0.05 : 0;
    const finalTotal = cartTotal + feeAmount;

    return (
      <div className="p-4 max-w-xl mx-auto pb-24 pt-6">
        <div className="flex items-center mb-6">
          <button onClick={() => setCurrentScreen('shop')} className="mr-3 p-2 bg-gray-100 rounded-full hover:bg-gray-200">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h2 className="text-2xl font-bold text-gray-800">Pagamento Seguro</h2>
        </div>
        
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 mb-6">
          <h3 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wider">Resumo do Pedido</h3>
          {cart.map(item => (
            <div key={item.id} className="flex justify-between text-sm mb-2 text-gray-600">
              <span>{item.qtd}x {item.name}</span>
              <span>R$ {(item.price * item.qtd).toFixed(2).replace('.', ',')}</span>
            </div>
          ))}
          <div className="border-t border-gray-100 mt-4 pt-4">
            <div className="flex justify-between text-gray-600 mb-2 font-medium">
              <span>Subtotal</span>
              <span>R$ {cartTotal.toFixed(2).replace('.', ',')}</span>
            </div>
            {hasFee ? (
              <div className="flex justify-between text-orange-500 mb-2 text-sm font-bold">
                <span>Taxa da Maquininha (5%)</span>
                <span>+ R$ {feeAmount.toFixed(2).replace('.', ',')}</span>
              </div>
            ) : (
              <div className="flex justify-between text-green-500 mb-2 text-sm font-bold bg-green-50 p-2 rounded-lg">
                <span>Desconto PIX</span>
                <span>Aplicado! (Sem taxas)</span>
              </div>
            )}
            <div className="flex justify-between font-black text-xl text-gray-800 border-t border-gray-100 pt-3 mt-2">
              <span>Total a Pagar</span>
              <span className="text-green-600">R$ {finalTotal.toFixed(2).replace('.', ',')}</span>
            </div>
          </div>
        </div>

        <h3 className="font-bold text-gray-700 mb-3">Como deseja pagar?</h3>
        <div className="space-y-3 mb-8">
          {/* Opção PIX */}
          <label className={`flex items-center p-4 border rounded-xl cursor-pointer transition ${paymentMethod === 'pix' ? 'border-green-500 bg-green-50 ring-2 ring-green-200' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
            <input type="radio" name="payment" value="pix" checked={paymentMethod === 'pix'} onChange={() => setPaymentMethod('pix')} className="mr-4 w-5 h-5 text-green-600 focus:ring-green-500" />
            <QrCode className={`w-6 h-6 mr-3 ${paymentMethod === 'pix' ? 'text-green-600' : 'text-gray-400'}`} />
            <div className="flex-1">
              <p className="font-bold text-gray-800">PIX</p>
              <p className="text-xs text-green-600 font-bold">Sem taxas extras (Sua melhor opção)</p>
            </div>
          </label>

          {/* Opção Crédito */}
          <label className={`flex items-center p-4 border rounded-xl cursor-pointer transition ${paymentMethod === 'credit' ? 'border-green-500 bg-green-50 ring-2 ring-green-200' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
            <input type="radio" name="payment" value="credit" checked={paymentMethod === 'credit'} onChange={() => setPaymentMethod('credit')} className="mr-4 w-5 h-5 text-green-600 focus:ring-green-500" />
            <CreditCard className={`w-6 h-6 mr-3 ${paymentMethod === 'credit' ? 'text-green-600' : 'text-gray-400'}`} />
            <div className="flex-1">
              <p className="font-bold text-gray-800">Cartão de Crédito</p>
              <p className="text-xs text-orange-500 font-medium">Possui taxa de 5%</p>
            </div>
          </label>

          {/* Opção Débito */}
          <label className={`flex items-center p-4 border rounded-xl cursor-pointer transition ${paymentMethod === 'debit' ? 'border-green-500 bg-green-50 ring-2 ring-green-200' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
            <input type="radio" name="payment" value="debit" checked={paymentMethod === 'debit'} onChange={() => setPaymentMethod('debit')} className="mr-4 w-5 h-5 text-green-600 focus:ring-green-500" />
            <CreditCard className={`w-6 h-6 mr-3 ${paymentMethod === 'debit' ? 'text-green-600' : 'text-gray-400'}`} />
            <div className="flex-1">
              <p className="font-bold text-gray-800">Cartão de Débito</p>
              <p className="text-xs text-orange-500 font-medium">Possui taxa de 5%</p>
            </div>
          </label>
        </div>

        <button 
          onClick={processGatewayPayment}
          disabled={isProcessingPayment}
          className={`w-full text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center transition ${isProcessingPayment ? 'bg-green-400 cursor-wait' : 'bg-green-600 hover:bg-green-700'}`}
        >
          {isProcessingPayment ? (
            <span className="animate-pulse flex items-center">Processando no Banco...</span>
          ) : (
            `Pagar R$ ${finalTotal.toFixed(2).replace('.', ',')}`
          )}
        </button>
        <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center">
          🔒 Pagamento processado de forma segura via Gateway
        </p>
      </div>
    );
  };

  const renderRepDashboard = () => {
    const myPoloOrders = orders.filter(o => o.polo === user.polo);
    
    return (
      <div className="p-4 max-w-4xl mx-auto pt-6 pb-24">
        <div className="mb-6 bg-blue-600 p-6 rounded-2xl text-white shadow-lg">
          <h2 className="text-2xl font-bold mb-1">Painel Logístico</h2>
          <p className="opacity-90">Polo de Atuação: <strong>{user.polo}</strong></p>
          <div className="mt-4 pt-4 border-t border-blue-500 flex justify-between items-center">
            <span className="text-sm">Total de Pedidos Aprovados:</span>
            <span className="text-2xl font-black">{myPoloOrders.filter(o=>o.status==='pago').length}</span>
          </div>
        </div>

        <button 
          onClick={() => setIsManualOrderModalOpen(true)}
          className="w-full bg-green-100 text-green-700 border-2 border-dashed border-green-300 font-bold py-4 rounded-xl mb-6 flex items-center justify-center hover:bg-green-200 transition"
        >
          <Plus className="w-5 h-5 mr-2" /> Lançar Pedido do WhatsApp (Manual)
        </button>

        <h3 className="font-bold text-gray-700 mb-3 flex items-center"><CheckCircle className="w-5 h-5 mr-2 text-green-500"/> Pedidos Prontos para Entrega</h3>
        <p className="text-sm text-gray-500 mb-4">Como o app possui Gateway, os pedidos já caem aqui pagos e confirmados automaticamente.</p>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-100">
          {myPoloOrders.length === 0 ? <p className="p-6 text-gray-500 text-center">Nenhum cliente comprou ainda.</p> : null}
          {myPoloOrders.map(order => (
            <div key={order.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between hover:bg-gray-50">
              <div>
                <p className="font-bold text-gray-800 text-lg">{order.customer}</p>
                <p className="text-sm text-gray-500 mb-2">Pedido #{order.id} • R$ {order.total.toFixed(2)} ({order.method.toUpperCase()})</p>
                <div className="flex flex-wrap gap-1">
                  {order.items.map((item, idx) => (
                    <span key={idx} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded border border-gray-200">
                      {item.qtd}x {item.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4 md:mt-0 flex flex-col items-end">
                <span className={`px-3 py-1 rounded-full text-xs font-bold mb-2 ${order.method === 'dinheiro/pix direto' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                  {order.method === 'dinheiro/pix direto' ? 'PAGO DIRETAMENTE AO REP' : 'PAGO VIA GATEWAY'}
                </span>
                <button className="text-blue-600 text-sm font-bold hover:underline">Marcar como Entregue</button>
              </div>
            </div>
          ))}
        </div>

        {isManualOrderModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Novo Pedido via WhatsApp</h3>
              <p className="text-sm text-gray-500 mb-4">Lance aqui os pedidos das clientes que preferem comprar direto com você pelo chat.</p>
              
              <form onSubmit={confirmManualOrder}>
                <label className="block text-sm font-bold text-gray-600 mb-1">Nome da Cliente</label>
                <input required value={manualCustomerName} onChange={(e) => setManualCustomerName(e.target.value)} placeholder="Ex: Dona Maria do Centro" className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:ring-2 focus:ring-green-500 outline-none" />
                
                <label className="block text-sm font-bold text-gray-600 mb-2">Adicionar Produtos</label>
                <div className="space-y-2 mb-4 max-h-48 overflow-y-auto border border-gray-100 rounded-lg p-2">
                  {products.map(p => {
                    const mItem = manualCart.find(i => i.id === p.id);
                    return (
                      <div key={p.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <span className="text-2xl mr-2">{p.image}</span>
                          <span className="text-sm font-medium">{p.name}</span>
                        </div>
                        {mItem ? (
                           <div className="flex items-center space-x-2 bg-white rounded border px-2 py-1 shadow-sm">
                             <button type="button" onClick={() => setManualCart(manualCart.map(i => i.id === p.id ? {...i, qtd: Math.max(0, i.qtd - 1)} : i).filter(i => i.qtd > 0))} className="w-6 h-6 flex items-center justify-center font-bold text-gray-500 hover:bg-gray-100 rounded">-</button>
                             <span className="text-sm font-bold w-4 text-center">{mItem.qtd}</span>
                             <button type="button" onClick={() => addToManualCart(p)} className="w-6 h-6 flex items-center justify-center font-bold text-green-600 hover:bg-green-50 rounded">+</button>
                           </div>
                        ) : (
                          <button type="button" onClick={() => addToManualCart(p)} className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-lg font-bold hover:bg-green-200">Add</button>
                        )}
                      </div>
                    )
                  })}
                </div>

                <div className="flex justify-between items-center border-t border-gray-200 pt-4 mb-6">
                  <span className="font-bold text-gray-600">Total a cobrar:</span>
                  <span className="text-xl font-black text-green-600">R$ {manualCartTotal.toFixed(2).replace('.', ',')}</span>
                </div>

                <div className="flex space-x-3">
                  <button type="button" onClick={() => {setIsManualOrderModalOpen(false); setManualCart([]); setManualCustomerName('');}} className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200">Cancelar</button>
                  <button type="submit" className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 shadow-lg">Confirmar e Salvar</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderAdminDashboard = () => {
    // Consolidação de Pedidos
    const paidOrders = orders.filter(o => o.status === 'pago');
    const consolidatedItems = {};
    paidOrders.forEach(order => {
      order.items.forEach(item => {
        if (!consolidatedItems[item.id]) {
          consolidatedItems[item.id] = { ...products.find(p => p.id === item.id) || item, totalQtd: 0, polos: {} };
        }
        consolidatedItems[item.id].totalQtd += item.qtd;
        if (!consolidatedItems[item.id].polos[order.polo]) consolidatedItems[item.id].polos[order.polo] = 0;
        consolidatedItems[item.id].polos[order.polo] += item.qtd;
      });
    });

    return (
      <div className="p-4 max-w-4xl mx-auto pt-6 pb-24">
        <div className="flex space-x-2 mb-6 bg-gray-200 p-1 rounded-xl">
          <button onClick={() => setAdminTab('pedidos')} className={`flex-1 py-2 rounded-lg font-bold text-sm transition ${adminTab === 'pedidos' ? 'bg-white text-gray-800 shadow' : 'text-gray-500'}`}>
            Resumo de Compras
          </button>
          <button onClick={() => setAdminTab('catalogo')} className={`flex-1 py-2 rounded-lg font-bold text-sm transition ${adminTab === 'catalogo' ? 'bg-white text-gray-800 shadow' : 'text-gray-500'}`}>
            Gerenciar Catálogo
          </button>
        </div>

        {adminTab === 'pedidos' ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-green-600 p-4 font-bold text-white flex justify-between items-center">
              <span className="flex items-center"><Package className="w-5 h-5 mr-2" /> Para Comprar do Fornecedor</span>
              <span className="bg-green-800 px-3 py-1 rounded-lg text-sm">Recebido: R$ {paidOrders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}</span>
            </div>
            <div className="divide-y divide-gray-100">
              {Object.values(consolidatedItems).length === 0 && <p className="p-8 text-center text-gray-500">Aguardando clientes realizarem compras.</p>}
              {Object.values(consolidatedItems).map(prod => (
                <div key={prod.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <span className="text-3xl mr-3">{prod.image}</span>
                      <span className="font-bold text-gray-800 text-lg">{prod.name}</span>
                    </div>
                    <div className="bg-green-100 text-green-800 px-4 py-1 rounded-lg font-black text-xl border border-green-200">
                      Total: {prod.totalQtd}
                    </div>
                  </div>
                  <div className="mt-2 pl-12 flex gap-2">
                    {Object.entries(prod.polos).map(([poloName, qtd]) => (
                      <span key={poloName} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded border border-gray-200">{poloName}: <strong>{qtd}</strong></span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                {editingProduct ? <Edit2 className="w-5 h-5 mr-2 text-blue-500"/> : <Plus className="w-5 h-5 mr-2 text-green-500"/>}
                {editingProduct ? 'Editar Produto' : 'Adicionar Novo Produto da Lista'}
              </h3>
              <form onSubmit={saveProduct} className="flex flex-col md:flex-row gap-4 items-end">
                <div className="w-full">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Nome do Produto</label>
                  <input name="name" defaultValue={editingProduct?.name || ''} required className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-green-500 outline-none" placeholder="Ex: Batata Doce (kg)" />
                </div>
                <div className="w-full md:w-32">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Preço (R$)</label>
                  <input name="price" type="number" step="0.01" defaultValue={editingProduct?.price || ''} required className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-green-500 outline-none" placeholder="0.00" />
                </div>
                <div className="w-full md:w-24">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Ícone</label>
                  <input name="image" defaultValue={editingProduct?.image || '🌿'} className="w-full border border-gray-300 rounded-lg p-2 text-center text-xl focus:ring-2 focus:ring-green-500 outline-none" />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  {editingProduct && (
                    <button type="button" onClick={() => setEditingProduct(null)} className="px-4 py-2 bg-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-300">Cancelar</button>
                  )}
                  <button type="submit" className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 whitespace-nowrap">
                    Salvar
                  </button>
                </div>
              </form>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 bg-gray-50 border-b border-gray-200 font-bold text-gray-700">Produtos no App Atual</div>
              <div className="divide-y divide-gray-100">
                {products.map(p => (
                  <div key={p.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center">
                      <span className="text-2xl mr-4">{p.image}</span>
                      <div>
                        <p className="font-bold text-gray-800">{p.name}</p>
                        <p className="text-sm text-green-600 font-medium">R$ {p.price.toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button onClick={() => setEditingProduct(p)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"><Edit2 className="w-5 h-5" /></button>
                      <button onClick={() => deleteProduct(p.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* HEADER */}
      {currentScreen !== 'login' && (
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Leaf className="text-green-600 w-6 h-6" />
              <span className="font-bold text-lg text-gray-800 hidden md:block">Clube de Compras</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500 font-medium">
                {user.name}
              </span>
              <button onClick={() => { setUser(null); setCurrentScreen('login'); setCart([]); }} className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded-full font-bold hover:bg-red-100">
                Sair
              </button>
            </div>
          </div>
        </header>
      )}

      {/* ÁREA PRINCIPAL */}
      <main>
        {currentScreen === 'login' && renderLogin()}
        {currentScreen === 'shop' && renderShop()}
        {currentScreen === 'checkout' && renderCheckout()}
        {currentScreen === 'dashboard_rep' && renderRepDashboard()}
        {currentScreen === 'dashboard_admin' && renderAdminDashboard()}
        {currentScreen === 'success' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] p-4 text-center">
            <CheckCircle className="w-24 h-24 text-green-500 mb-6" />
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Pagamento Aprovado!</h2>
            <p className="text-gray-500 mb-8 max-w-md">Tudo certo! Seu pedido já foi enviado diretamente para o polo de <strong>{user?.polo}</strong> para separação.</p>
            <button onClick={() => setCurrentScreen('shop')} className="bg-green-100 text-green-700 font-bold py-3 px-8 rounded-xl hover:bg-green-200">Voltar para a Loja</button>
          </div>
        )}
      </main>

      {/* MENU INFERIOR (Apenas para o Cliente) */}
      {user?.role === 'cliente' && currentScreen !== 'checkout' && currentScreen !== 'success' && (
        <div className="fixed bottom-0 w-full bg-white border-t border-gray-200 flex justify-around p-3 pb-safe z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <button onClick={() => setCurrentScreen('shop')} className={`flex flex-col items-center ${currentScreen === 'shop' ? 'text-green-600' : 'text-gray-400'}`}>
            <Leaf className="w-6 h-6" />
            <span className="text-[10px] mt-1 font-medium">Cesta</span>
          </button>
          <button onClick={() => cart.length > 0 ? setCurrentScreen('checkout') : alert('Adicione algo na cesta primeiro!')} className={`flex flex-col items-center relative ${currentScreen === 'checkout' ? 'text-green-600' : 'text-gray-400'}`}>
            <ShoppingCart className="w-6 h-6" />
            <span className="text-[10px] mt-1 font-medium">Pagar</span>
            {cart.length > 0 && (
              <span className="absolute -top-1 right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full shadow">
                {cart.reduce((sum, i) => sum + i.qtd, 0)}
              </span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}