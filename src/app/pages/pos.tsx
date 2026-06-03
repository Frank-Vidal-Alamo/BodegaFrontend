import { useState, useEffect } from "react";
import { Search, AlertCircle } from "lucide-react";
import { ProductCard } from "../components/ui/product-card";
import { CartItem } from "../components/ui/cart-item";
import { ClientCard } from "../components/ui/client-card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { useCash } from "../context/CashContext";
import { useApp } from "../context/AppContext";
import { apiService } from "../services/api.service";
import type { Product, Client, CartItem as CartItemType, PaymentType } from "../types";
import { toast } from "sonner";

export function POSPage() {
  const { cashSession } = useCash();
  const { agregarVentaLocal, usuario } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [categories, setCategories] = useState<string[]>(["Todos"]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [saleType, setSaleType] = useState<PaymentType>("CONTADO");
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItemType[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Cargar productos y clientes al montar
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsData, clientsData] = await Promise.all([
        apiService.getProducts(),
        apiService.getClients(),
      ]);

      const categoriesData = await apiService.getCategories().catch(() => []);
      const categoriesById = new Map<number, string>(
        categoriesData.map((category: any) => [category.id, category.name])
      );

      const normalizedProducts = productsData.map((product) => {
        const categoryId = product.category_id ?? product.categoria_id;
        const categoryName = categoryId ? categoriesById.get(categoryId) : undefined;

        if (categoryName && product.category?.name !== categoryName) {
          return {
            ...product,
            category: { id: categoryId ?? 0, name: categoryName },
          };
        }

        return product;
      });

      setProducts(normalizedProducts.filter((p) => p.is_active));
      setClients(clientsData.filter((c) => c.is_active));

      // Extraer categorías únicas
      const uniqueCategories = Array.from(
        new Set(normalizedProducts.map((p) => p.category?.name).filter(Boolean))
      ) as string[];
      setCategories(["Todos", ...uniqueCategories]);
    } catch (error) {
      toast.error("Error al cargar los datos");
    }
  };

  const selectedClient = selectedClientId
    ? clients.find((c) => c.id === selectedClientId)
    : null;

  // Validación de crédito disponible
  const creditoDisponible = selectedClient
    ? selectedClient.credit_limit - selectedClient.pending_balance
    : 0;

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const igv = subtotal * 0.18;
  const total = subtotal + igv;

  // Validaciones para confirmar venta
  const canSellOnCredit =
    selectedClient &&
    selectedClient.credit_status === "ACTIVO" &&
    total <= creditoDisponible;

  const canConfirmSale =
    cart.length > 0 &&
    (saleType === "CONTADO" || (saleType === "FIADO" && canSellOnCredit));

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      selectedCategory === "Todos" || p.category?.name === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddToCart = (productId: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product || product.stock_actual === 0) {
      toast.error("Producto sin stock");
      return;
    }

    const existingItem = cart.find((item) => item.product.id === productId);
    const currentQuantity = existingItem ? existingItem.quantity : 0;

    if (currentQuantity + 1 > product.stock_actual) {
      toast.error("Stock insuficiente");
      return;
    }

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.product.id === productId
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * product.price,
              }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          product,
          quantity: 1,
          subtotal: product.price,
        },
      ]);
    }
  };

  const handleIncrement = (productId: number) => {
    const item = cart.find((i) => i.product.id === productId);
    if (!item) return;

    if (item.quantity + 1 > item.product.stock_actual) {
      toast.error("Stock insuficiente");
      return;
    }

    setCart(
      cart.map((i) =>
        i.product.id === productId
          ? {
              ...i,
              quantity: i.quantity + 1,
              subtotal: (i.quantity + 1) * i.product.price,
            }
          : i
      )
    );
  };

  const handleDecrement = (productId: number) => {
    setCart(
      cart
        .map((item) =>
          item.product.id === productId && item.quantity > 1
            ? {
                ...item,
                quantity: item.quantity - 1,
                subtotal: (item.quantity - 1) * item.product.price,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemove = (productId: number) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  const handleConfirmSale = async () => {
    if (!cashSession) {
      toast.error("No hay caja abierta");
      return;
    }

    if (!canConfirmSale) {
      toast.error("No se puede confirmar la venta");
      return;
    }

    setIsLoading(true);

    try {
      const saleData = {
        number: `V${Date.now()}`,
        venta_type: saleType,
        cliente_id: saleType === "FIADO" ? selectedClientId : null,
        caja_session_id: cashSession.id,
        subtotal,
        tax: igv,
        total,
        payment_method: saleType === "CONTADO" ? "EFECTIVO" : null,
        details: cart.map((item) => ({
          producto_id: item.product.id,
          quantity: item.quantity,
          unit_price: item.product.venta_price,
        })),
      };

      const sale = await apiService.createSale(saleData);
      agregarVentaLocal({
        id: sale.id,
        fecha: new Date(),
        tipo: saleType,
        cliente_id: selectedClientId ? String(selectedClientId) : undefined,
        cliente_nombre: selectedClient?.names,
        items: cart,
        subtotal,
        igv,
        total,
        estado: 'COMPLETADA',
        cajero: usuario?.full_name || 'Sistema',
      });

      toast.success(`Venta registrada: ${sale.number}`);
      setCart([]);
      setSaleType("CONTADO");
      setSelectedClientId(null);
      loadData();
    } catch (error) {
      toast.error("Error al registrar la venta");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex">
      {/* Catálogo - Izquierda */}
      <div className="flex-1 flex flex-col bg-slate-50 border-r border-slate-200">
        <div className="p-4 bg-white border-b border-slate-200 space-y-3">
          <Input
            placeholder="Buscar producto o escanear código..."
            icon={<Search className="size-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          
          <div className="flex gap-2 overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`
                  px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors
                  ${selectedCategory === cat
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }
                `}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={product.price}
                stock={product.stock_actual}
                minStock={product.stock_minimo}
                category={product.category?.name || "Sin categoría"}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
          {filteredProducts.length === 0 && (
            <div className="text-center text-sm text-slate-400 py-12">
              No se encontraron productos
            </div>
          )}
        </div>
      </div>

      {/* Carrito - Derecha */}
      <div className="w-96 bg-white flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-900">Venta actual</h3>
            <Badge status="ACTIVO">{cart.length} ítems</Badge>
          </div>

          {/* Tipo de venta */}
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => setSaleType("CONTADO")}
              className={`
                flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors
                ${saleType === "CONTADO"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }
              `}
            >
              CONTADO
            </button>
            <button
              onClick={() => setSaleType("FIADO")}
              className={`
                flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors
                ${saleType === "FIADO"
                  ? "bg-amber-500 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }
              `}
            >
              FIADO
            </button>
          </div>

          {/* Selector de cliente para FIADO */}
          {saleType === "FIADO" && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Seleccionar cliente
              </label>
              <select
                value={selectedClientId || ""}
                onChange={(e) => setSelectedClientId(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="">-- Seleccionar --</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.credit_status === "MOROSO" && "(⚠️ MOROSO)"}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Cliente seleccionado */}
        {saleType === "FIADO" && selectedClient && (
          <div className="p-4 border-b border-slate-200">
            <ClientCard
              name={selectedClient.name}
              status={selectedClient.credit_status}
              creditLimit={selectedClient.credit_limit}
              currentDebt={selectedClient.pending_balance}
            />
          </div>
        )}

        {/* Alerta cliente moroso/bloqueado */}
        {saleType === "FIADO" && selectedClient && selectedClient.credit_status !== "ACTIVO" && (
          <div className="p-4 bg-red-50 border-b border-red-200">
            <div className="flex items-start gap-2 text-sm text-red-800">
              <AlertCircle className="size-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Cliente {selectedClient.credit_status.toLowerCase()}</p>
                <p className="text-xs mt-1">Este cliente no puede comprar al fiado.</p>
              </div>
            </div>
          </div>
        )}

        {/* Alerta límite de crédito excedido */}
        {saleType === "FIADO" && selectedClient && selectedClient.credit_status === "ACTIVO" && total > creditoDisponible && (
          <div className="p-4 bg-red-50 border-b border-red-200">
            <div className="flex items-start gap-2 text-sm text-red-800">
              <AlertCircle className="size-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Límite de crédito excedido</p>
                <p className="text-xs mt-1">
                  Total: S/ {total.toFixed(2)} · Disponible: S/ {creditoDisponible.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Lista de productos en carrito */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          {cart.length === 0 ? (
            <div className="text-center text-sm text-slate-400 py-8">
              Carrito vacío
            </div>
          ) : (
            cart.map((item) => (
              <CartItem
                key={item.product.id}
                id={item.product.id}
                name={item.product.name}
                price={item.product.price}
                quantity={item.quantity}
                onIncrement={handleIncrement}
                onDecrement={handleDecrement}
                onRemove={handleRemove}
              />
            ))
          )}
        </div>

        {/* Totales */}
        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span>S/ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>IGV (18%):</span>
              <span>S/ {igv.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-semibold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total:</span>
              <span>S/ {total.toFixed(2)}</span>
            </div>
          </div>

          <Button
            variant="success"
            size="lg"
            className="w-full"
            disabled={!canConfirmSale || isLoading}
            onClick={handleConfirmSale}
          >
            {isLoading ? "Procesando..." : "Confirmar venta"}
          </Button>
        </div>
      </div>
    </div>
  );
}
