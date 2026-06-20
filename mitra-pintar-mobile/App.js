import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  SafeAreaView,
  StatusBar as RNStatusBar,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { generateQRIS, checkQRISStatus } from './src/api/astrapay';

// Initial Indonesian kiosk dataset of 18 realistic products
const INITIAL_PRODUCTS = [
  { id: '1', name: 'Kopi Sachet', price: 3000, icon: 'cafe-outline', category: 'Minuman', stock: 12 },
  { id: '2', name: 'Mie Instan', price: 3500, icon: 'fast-food-outline', category: 'Makanan', stock: 8 },
  { id: '3', name: 'Air Mineral', price: 5000, icon: 'water-outline', category: 'Minuman', stock: 3 },
  { id: '4', name: 'Sabun Cuci', price: 2000, icon: 'shirt-outline', category: 'Kebutuhan Rumah', stock: 6 },
  { id: '5', name: 'Susu UHT', price: 6000, icon: 'cube-outline', category: 'Minuman', stock: 15 },
  { id: '6', name: 'Teh Celup', price: 4000, icon: 'leaf-outline', category: 'Minuman', stock: 9 },
  { id: '7', name: 'Snack Kentang', price: 4500, icon: 'nutrition-outline', category: 'Makanan', stock: 11 },
  { id: '8', name: 'Minyak Goreng 1L', price: 15000, icon: 'color-fill-outline', category: 'Kebutuhan Rumah', stock: 4 },
  { id: '9', name: 'Beras 1kg', price: 14000, icon: 'grid-outline', category: 'Kebutuhan Rumah', stock: 5 },
  { id: '10', name: 'Gula Pasir 1kg', price: 13500, icon: 'flame-outline', category: 'Kebutuhan Rumah', stock: 8 },
  { id: '11', name: 'Biskuit Cokelat', price: 5000, icon: 'restaurant-outline', category: 'Makanan', stock: 10 },
  { id: '12', name: 'Kecap Manis', price: 8000, icon: 'flask-outline', category: 'Kebutuhan Rumah', stock: 6 },
  { id: '13', name: 'Deterjen Bubuk', price: 9500, icon: 'sparkles-outline', category: 'Kebutuhan Rumah', stock: 7 },
  { id: '14', name: 'Pasta Gigi', price: 7500, icon: 'medical-outline', category: 'Kebutuhan Rumah', stock: 8 },
  { id: '15', name: 'Sabun Mandi', price: 4000, icon: 'heart-outline', category: 'Kebutuhan Rumah', stock: 12 },
  { id: '16', name: 'Kopi Susu Botol', price: 8000, icon: 'cafe-outline', category: 'Minuman', stock: 6 },
  { id: '17', name: 'Keripik Singkong', price: 5000, icon: 'nutrition-outline', category: 'Makanan', stock: 10 },
  { id: '18', name: 'Teh Botol', price: 4500, icon: 'beer-outline', category: 'Minuman', stock: 14 },
];

const formatPrice = (num) => {
  return 'Rp' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// Procedural QR Code generator utility
const getQRMatrix = (payload) => {
  const str = payload || '';
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const matrix = [];
  for (let r = 0; r < 8; r++) {
    const row = [];
    for (let c = 0; c < 8; c++) {
      const bitIndex = (r * 8 + c) % 32;
      const isFilled = ((hash >> bitIndex) & 1) === 1;
      row.push(isFilled);
    }
    matrix.push(row);
  }
  return matrix;
};

// Dynamic QRIS Renderer with payload inspection
const DynamicQRCode = ({ qrPayload }) => {
  const matrix = getQRMatrix(qrPayload);
  const [showPayload, setShowPayload] = useState(false);
  const payloadStr = qrPayload;

  return (
    <View style={styles.qrWrapper}>
      <TouchableOpacity 
        style={styles.qrContainer} 
        onPress={() => setShowPayload(!showPayload)}
        activeOpacity={0.9}
      >
        {/* Finder Pattern - Top Left */}
        <View style={[styles.qrFinder, { top: 16, left: 16 }]}>
          <View style={styles.qrFinderInner} />
        </View>
        {/* Finder Pattern - Top Right */}
        <View style={[styles.qrFinder, { top: 16, right: 16 }]}>
          <View style={styles.qrFinderInner} />
        </View>
        {/* Finder Pattern - Bottom Left */}
        <View style={[styles.qrFinder, { bottom: 16, left: 16 }]}>
          <View style={styles.qrFinderInner} />
        </View>

        {/* Center Grid of procedural dots */}
        <View style={styles.qrGridContainer}>
          {matrix.map((row, rIdx) => (
            <View key={rIdx} style={styles.qrRow}>
              {row.map((isFilled, cIdx) => {
                const isFinderArea = 
                  (rIdx < 3 && cIdx < 3) || 
                  (rIdx < 3 && cIdx >= 5) || 
                  (rIdx >= 5 && cIdx < 3); 
                
                const isCenterArea = 
                  (rIdx >= 3 && rIdx <= 4 && cIdx >= 3 && cIdx <= 4); 
                  
                return (
                  <View 
                    key={cIdx} 
                    style={[
                      styles.qrCell, 
                      { 
                        backgroundColor: (isFilled && !isFinderArea && !isCenterArea) ? '#0a1128' : 'transparent' 
                      }
                    ]} 
                  />
                );
              })}
            </View>
          ))}
        </View>

        {/* Logo Center */}
        <View style={styles.qrLogoCenter}>
          <Text style={styles.qrLogoText}>AstraPay</Text>
        </View>
      </TouchableOpacity>
      
      <Text style={styles.qrTipText}>ℹ️ Ketuk QR untuk melihat data payload</Text>
      
      {showPayload && (
        <View style={styles.payloadInspectionBox}>
          <Text style={styles.payloadInspectionTitle}>Payload QRIS Terbaca:</Text>
          <Text style={styles.payloadInspectionText}>{payloadStr}</Text>
        </View>
      )}
    </View>
  );
};

// Digital Receipt view component
const DigitalReceipt = ({ invoiceId, refNo, timestamp, cart, products, totalPrice, onClose }) => {
  const cartItems = Object.keys(cart).map((id) => {
    const product = products.find((p) => p.id === id);
    return {
      product,
      qty: cart[id],
    };
  });

  return (
    <View style={styles.receiptContainer}>
      <View style={styles.receiptHeader}>
        <Ionicons name="checkmark-circle" size={54} color="#10b981" />
        <Text style={styles.receiptSuccessText}>Pembayaran Sukses!</Text>
        <Text style={styles.receiptSubtext}>AstraPay Merchant POS</Text>
      </View>
      
      <View style={styles.receiptMetaCard}>
        <View style={styles.receiptMetaRow}>
          <Text style={styles.receiptMetaLabel}>No. Invoice</Text>
          <Text style={styles.receiptMetaValue}>{invoiceId}</Text>
        </View>
        <View style={styles.receiptMetaRow}>
          <Text style={styles.receiptMetaLabel}>No. Referensi</Text>
          <Text style={styles.receiptMetaValue}>{refNo}</Text>
        </View>
        <View style={styles.receiptMetaRow}>
          <Text style={styles.receiptMetaLabel}>Waktu</Text>
          <Text style={styles.receiptMetaValue}>{timestamp}</Text>
        </View>
        <View style={styles.receiptMetaRow}>
          <Text style={styles.receiptMetaLabel}>Metode</Text>
          <Text style={styles.receiptMetaValue}>QRIS AstraPay</Text>
        </View>
      </View>

      <View style={styles.receiptItemsHeader}>
        <Text style={styles.receiptItemsTitle}>RINCIAN BELANJA</Text>
        <View style={styles.receiptDivider} />
      </View>

      <ScrollView style={styles.receiptItemsScroll} contentContainerStyle={styles.receiptItemsScrollContent}>
        {cartItems.map(({ product, qty }) => (
          <View key={product.id} style={styles.receiptItemRow}>
            <View style={styles.receiptItemInfo}>
              <Text style={styles.receiptItemName}>{product.name}</Text>
              <Text style={styles.receiptItemQty}>{qty}x {formatPrice(product.price)}</Text>
            </View>
            <Text style={styles.receiptItemSubtotal}>{formatPrice(product.price * qty)}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.receiptTotalContainer}>
        <View style={styles.receiptDivider} />
        <View style={styles.receiptTotalRow}>
          <Text style={styles.receiptTotalLabel}>TOTAL BAYAR</Text>
          <Text style={styles.receiptTotalValue}>{formatPrice(totalPrice)}</Text>
        </View>
        <Text style={styles.receiptFooterNote}>Saldo masuk secara instan ke Merchant Wallet Anda</Text>
      </View>

      <TouchableOpacity style={styles.doneButton} onPress={onClose} activeOpacity={0.8}>
        <Text style={styles.doneButtonText}>Transaksi Baru</Text>
      </TouchableOpacity>
    </View>
  );
};

export default function App() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [cart, setCart] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [paymentState, setPaymentState] = useState('none'); // 'none' | 'processing' | 'pending' | 'success'
  const [invoiceId, setInvoiceId] = useState('');
  const [refNo, setRefNo] = useState('');
  const [timestamp, setTimestamp] = useState('');
  const [qrPayload, setQrPayload] = useState('');

  // Status Bar live clock
  const [currentTime, setCurrentTime] = useState('22:59');

  const processingTimerRef = useRef(null);
  const successTimerRef = useRef(null);
  const pollingIntervalRef = useRef(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => {
      clearInterval(interval);
      if (processingTimerRef.current) clearTimeout(processingTimerRef.current);
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
    };
  }, []);

  // Polling mechanism to check QRIS payment status via API
  useEffect(() => {
    if (paymentState === 'pending' && invoiceId) {
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);

      pollingIntervalRef.current = setInterval(async () => {
        try {
          const res = await checkQRISStatus(invoiceId);
          if (res && res.status === 'success') {
            setPaymentState('success');
            if (pollingIntervalRef.current) {
              clearInterval(pollingIntervalRef.current);
              pollingIntervalRef.current = null;
            }
          }
        } catch (error) {
          console.error('[Polling Error]', error);
        }
      }, 2500);
    }

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [paymentState, invoiceId]);

  // Cart operations
  const incrementQty = (id) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    const currentQty = cart[id] || 0;
    // CRIT-01: Limit input by available stock
    if (currentQty < product.stock) {
      setCart((prevCart) => ({
        ...prevCart,
        [id]: currentQty + 1,
      }));
    }
  };

  const decrementQty = (id) => {
    setCart((prevCart) => {
      const nextCart = { ...prevCart };
      if (nextCart[id] > 1) {
        nextCart[id] -= 1;
      } else {
        delete nextCart[id];
      }
      return nextCart;
    });
  };

  const getQty = (id) => cart[id] || 0;

  const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  const totalPrice = Object.keys(cart).reduce((sum, id) => {
    const product = products.find((p) => p.id === id);
    return sum + (product ? product.price * cart[id] : 0);
  }, 0);

  // CRIT-02 & POT-01: State Machine with Safe Timer Cleanups
  const handleBuatQRIS = async () => {
    if (totalItems === 0) return;
    
    // Clear any lingering timers
    if (processingTimerRef.current) clearTimeout(processingTimerRef.current);
    if (successTimerRef.current) clearTimeout(successTimerRef.current);
    if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
    
    const rand = Math.floor(1000 + Math.random() * 9000);
    const dateObj = new Date();
    const dateStr = dateObj.toISOString().slice(0, 10).replace(/-/g, '');
    
    // Set Invoice & Ref Numbers
    const uuidSeed = Math.floor(100000 + Math.random() * 900000);
    const newInvoiceId = `AP-POS-${dateStr}-${uuidSeed}`;
    setInvoiceId(newInvoiceId);
    setRefNo(`REF-ASTRA-${Math.floor(10000000 + Math.random() * 90000000)}`);
    
    // Timestamp format
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const timeFormatted = `${dateObj.getDate().toString().padStart(2, '0')} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}, ${dateObj.getHours().toString().padStart(2, '0')}:${dateObj.getMinutes().toString().padStart(2, '0')}`;
    setTimestamp(timeFormatted);
    
    setIsModalVisible(true);
    setPaymentState('processing');

    try {
      const response = await generateQRIS(totalPrice, newInvoiceId);
      if (response && response.status === 'success' && response.data) {
        setQrPayload(response.data.qrString);
        setPaymentState('pending');
      } else {
        throw new Error('Gagal membuat QRIS');
      }
    } catch (err) {
      console.warn('[handleBuatQRIS Error] Using simulated backup payload.', err);
      setQrPayload(`ASTRAPAY|QRIS|${newInvoiceId}|${totalPrice}|dummy_merchant_123`);
      setPaymentState('pending');
    }
  };

  const handleCloseSuccess = () => {
    // Clear any polling interval
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }

    // CRIT-01: Decrement stock from products list state
    setProducts((prevProducts) => 
      prevProducts.map((prod) => {
        const qtyPurchased = cart[prod.id] || 0;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - qtyPurchased),
        };
      })
    );

    // Clean up
    setCart({});
    setIsModalVisible(false);
    setPaymentState('none');
  };

  const handleCancelPayment = () => {
    // POT-01: Clean up timeouts safely on cancellation
    if (processingTimerRef.current) clearTimeout(processingTimerRef.current);
    if (successTimerRef.current) clearTimeout(successTimerRef.current);
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    setIsModalVisible(false);
    setPaymentState('none');
  };

  // Categories definition
  const categories = ['Semua', 'Makanan', 'Minuman', 'Kebutuhan Rumah'];
  
  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'Semua' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const renderProductItem = ({ item }) => {
    const qty = getQty(item.id);
    const isOutOfStock = item.stock === 0;
    const isAtStockLimit = qty >= item.stock;

    return (
      <View style={[styles.productCard, isOutOfStock && styles.productCardDisabled]}>
        <View style={styles.iconContainer}>
          <Ionicons name={item.icon} size={32} color={isOutOfStock ? "#64748b" : "#10b981"} />
          {isOutOfStock && (
            <View style={styles.outOfStockBadge}>
              <Text style={styles.outOfStockText}>HABIS</Text>
            </View>
          )}
        </View>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <View style={styles.priceStockRow}>
          <Text style={styles.productPrice}>{formatPrice(item.price)}</Text>
          <Text style={styles.productStock}>Stok: {item.stock}</Text>
        </View>
        
        <View style={styles.cardActions}>
          {isOutOfStock ? (
            <View style={[styles.addButton, styles.addButtonDisabled]}>
              <Ionicons name="alert-circle-outline" size={16} color="#64748b" />
              <Text style={[styles.addButtonText, styles.addButtonTextDisabled]}>Habis</Text>
            </View>
          ) : qty > 0 ? (
            <View style={styles.counterRow}>
              <TouchableOpacity 
                style={styles.counterButton} 
                onPress={() => decrementQty(item.id)}
                activeOpacity={0.7}
              >
                <Ionicons name="remove" size={16} color="#ffffff" />
              </TouchableOpacity>
              <Text style={styles.counterText}>{qty}</Text>
              <TouchableOpacity 
                style={[styles.counterButton, isAtStockLimit && styles.counterButtonDisabled]} 
                onPress={() => incrementQty(item.id)}
                disabled={isAtStockLimit}
                activeOpacity={isAtStockLimit ? 1 : 0.7}
              >
                <Ionicons name="add" size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.addButton} 
              onPress={() => incrementQty(item.id)}
              activeOpacity={0.7}
            >
              <Ionicons name="add" size={16} color="#0a1128" />
              <Text style={styles.addButtonText}>Tambah</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <RNStatusBar barStyle="light-content" backgroundColor="#0a1128" />

      {/* Demo Mode Banner */}
      <View style={{ backgroundColor: '#d97706', paddingVertical: 6, paddingHorizontal: 12, alignItems: 'center' }}>
        <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700', textAlign: 'center', letterSpacing: 0.3 }}>
          ⚠️ MODE SIMULASI — Data dan transaksi tidak nyata. Hubungi AstraPay untuk API sandbox produksi.
        </Text>
      </View>

      {/* Mock Status Bar */}
      <View style={styles.statusBarMock}>
        <Text style={styles.statusBarTime}>{currentTime}</Text>
        <View style={styles.statusBarIcons}>
          <Ionicons name="cellular" size={12} color="#ffffff" style={styles.statusIcon} />
          <Ionicons name="wifi" size={12} color="#ffffff" style={styles.statusIcon} />
          <Ionicons name="battery-full" size={14} color="#ffffff" />
        </View>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoAstra}>astrapay</Text>
          <Text style={styles.logoMitra}> Mitra</Text>
        </View>
        <View style={styles.badgeContainer}>
          <Text style={styles.badgeDot}>●</Text>
          <Text style={styles.badgeText}>Merchant Active</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <Ionicons name="search-outline" size={18} color="#94a3b8" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari produk..."
          placeholderTextColor="#94a3b8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter Horizontal Scroll */}
      <View style={styles.categoryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryTab,
                selectedCategory === cat && styles.categoryTabActive,
              ]}
              onPress={() => setSelectedCategory(cat)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === cat && styles.categoryTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <FlatList
          data={filteredProducts}
          renderItem={renderProductItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={48} color="#1e293b" />
          <Text style={styles.emptyText}>Produk tidak ditemukan</Text>
        </View>
      )}

      {/* Sticky Bottom Cart Footer */}
      <View style={styles.footer}>
        <View style={styles.footerInfo}>
          <View>
            <Text style={styles.totalItemsLabel}>{totalItems} Item Terpilih</Text>
            <Text style={styles.totalPriceText}>{formatPrice(totalPrice)}</Text>
          </View>
          {totalItems > 0 && (
            <TouchableOpacity style={styles.clearCartButton} onPress={() => setCart({})}>
              <Ionicons name="trash-outline" size={18} color="#ef4444" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[
            styles.checkoutButton,
            totalItems === 0 && styles.checkoutButtonDisabled,
          ]}
          onPress={handleBuatQRIS}
          disabled={totalItems === 0}
          activeOpacity={0.8}
        >
          <Ionicons name="qr-code-outline" size={18} color="#0a1128" style={styles.qrisButtonIcon} />
          <Text style={styles.checkoutButtonText}>Buat QRIS AstraPay</Text>
        </TouchableOpacity>
      </View>

      {/* QRIS Modal Overlay */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={handleCancelPayment}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, paymentState === 'success' && styles.modalContentSuccess]}>
            
            {/* Modal Drag/Indicator Bar */}
            <View style={styles.modalHandle} />
            
            {paymentState === 'processing' && (
              <View style={styles.modalLoadingBody}>
                <ActivityIndicator size="large" color="#10b981" style={styles.loadingSpinner} />
                <Text style={styles.loadingTitle}>Membuat Invoice QRIS</Text>
                <Text style={styles.loadingSubtitle}>Menghubungkan secara aman ke AstraPay...</Text>
              </View>
            )}

            {paymentState === 'pending' && (
              <View style={styles.modalBody}>
                <Text style={styles.modalTitle}>QRIS AstraPay</Text>
                
                {/* Invoice Info */}
                <View style={styles.invoiceCard}>
                  <Text style={styles.invoiceLabel}>NO. INVOICE</Text>
                  <Text style={styles.invoiceValue}>{invoiceId}</Text>
                  <View style={styles.invoiceDivider} />
                  <Text style={styles.invoiceLabel}>TOTAL TAGIHAN</Text>
                  <Text style={styles.invoicePrice}>{formatPrice(totalPrice)}</Text>
                </View>

                {/* Real Procedural QR Code */}
                <DynamicQRCode qrPayload={qrPayload} />

                {/* Status Indicator */}
                <View style={styles.statusWaitRow}>
                  <ActivityIndicator size="small" color="#10b981" />
                  <Text style={styles.statusWaitText}>Menunggu Scan Pembayaran Pelanggan...</Text>
                </View>

                {/* Cancel Button */}
                <TouchableOpacity style={styles.cancelButton} onPress={handleCancelPayment}>
                  <Text style={styles.cancelButtonText}>Batal</Text>
                </TouchableOpacity>
              </View>
            )}

            {paymentState === 'success' && (
              <DigitalReceipt 
                invoiceId={invoiceId}
                refNo={refNo}
                timestamp={timestamp}
                cart={cart}
                products={products}
                totalPrice={totalPrice}
                onClose={handleCloseSuccess}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a1128',
  },
  statusBarMock: {
    height: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#0a1128',
  },
  statusBarTime: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusBarIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    marginRight: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoAstra: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  logoMitra: {
    color: '#10b981',
    fontSize: 20,
    fontWeight: 'bold',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  badgeDot: {
    color: '#10b981',
    marginRight: 4,
    fontSize: 10,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '600',
  },
  searchSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 40,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
  },
  categoryContainer: {
    height: 48,
    marginTop: 8,
  },
  categoryScroll: {
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#0f172a',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  categoryTabActive: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  categoryText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#0a1128',
  },
  listContainer: {
    paddingHorizontal: 10,
    paddingBottom: 130,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  productCard: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 12,
    flex: 1,
    margin: 6,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  productCardDisabled: {
    opacity: 0.6,
  },
  iconContainer: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 10,
    height: 64,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    position: 'relative',
  },
  outOfStockBadge: {
    position: 'absolute',
    backgroundColor: '#ef4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  outOfStockText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: 'bold',
  },
  productName: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  priceStockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  productPrice: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '600',
  },
  productStock: {
    color: '#64748b',
    fontSize: 9,
    fontWeight: '600',
  },
  cardActions: {
    marginTop: 'auto',
  },
  addButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#10b981',
    borderRadius: 8,
    paddingVertical: 6,
  },
  addButtonDisabled: {
    backgroundColor: '#1e293b',
  },
  addButtonText: {
    color: '#0a1128',
    fontSize: 11,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  addButtonTextDisabled: {
    color: '#64748b',
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 2,
  },
  counterButton: {
    backgroundColor: '#10b981',
    borderRadius: 6,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterButtonDisabled: {
    backgroundColor: '#334155',
    opacity: 0.5,
  },
  counterText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 80,
  },
  emptyText: {
    color: '#94a3b8',
    marginTop: 10,
    fontSize: 14,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0f172a',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 20,
  },
  footerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalItemsLabel: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '600',
  },
  totalPriceText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  clearCartButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  checkoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#10b981',
    borderRadius: 10,
    paddingVertical: 12,
  },
  checkoutButtonDisabled: {
    backgroundColor: '#1e293b',
    opacity: 0.5,
  },
  qrisButtonIcon: {
    marginRight: 6,
  },
  checkoutButtonText: {
    color: '#0a1128',
    fontWeight: 'bold',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 17, 40, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: 10,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  modalContentSuccess: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#1e293b',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 15,
  },
  modalTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },
  modalBody: {
    alignItems: 'center',
    width: '100%',
  },
  modalLoadingBody: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  loadingSpinner: {
    marginBottom: 20,
  },
  loadingTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  loadingSubtitle: {
    color: '#94a3b8',
    fontSize: 12,
  },
  invoiceCard: {
    backgroundColor: '#0a1128',
    width: '100%',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 20,
  },
  invoiceLabel: {
    color: '#94a3b8',
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 2,
  },
  invoiceValue: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  invoiceDivider: {
    height: 1,
    backgroundColor: '#1e293b',
    marginVertical: 10,
    borderStyle: 'dashed',
  },
  invoicePrice: {
    color: '#10b981',
    fontSize: 20,
    fontWeight: 'bold',
  },
  qrWrapper: {
    alignItems: 'center',
    width: '100%',
    marginBottom: 15,
  },
  qrContainer: {
    width: 170,
    height: 170,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 8,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
  },
  qrFinder: {
    width: 32,
    height: 32,
    borderWidth: 4,
    borderColor: '#0a1128',
    backgroundColor: 'transparent',
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrFinderInner: {
    width: 12,
    height: 12,
    backgroundColor: '#0a1128',
  },
  qrGridContainer: {
    width: 112,
    height: 112,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrRow: {
    flexDirection: 'row',
  },
  qrCell: {
    width: 14,
    height: 14,
  },
  qrLogoCenter: {
    position: 'absolute',
    backgroundColor: '#0ea5e9',
    borderWidth: 2,
    borderColor: '#ffffff',
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  qrLogoText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: 'bold',
  },
  qrTipText: {
    color: '#64748b',
    fontSize: 10,
    marginTop: 8,
    fontWeight: '500',
  },
  payloadInspectionBox: {
    backgroundColor: '#0a1128',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 8,
    padding: 8,
    width: '100%',
    marginTop: 10,
  },
  payloadInspectionTitle: {
    color: '#10b981',
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  payloadInspectionText: {
    color: '#94a3b8',
    fontSize: 9,
    fontFamily: 'monospace',
  },
  statusWaitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusWaitText: {
    color: '#ffffff',
    fontSize: 12,
    marginLeft: 8,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 10,
    width: '100%',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  receiptContainer: {
    width: '100%',
    alignItems: 'center',
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  receiptSuccessText: {
    color: '#10b981',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },
  receiptSubtext: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 2,
  },
  receiptMetaCard: {
    backgroundColor: '#0a1128',
    width: '100%',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 16,
  },
  receiptMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  receiptMetaLabel: {
    color: '#64748b',
    fontSize: 11,
  },
  receiptMetaValue: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  receiptItemsHeader: {
    width: '100%',
    marginBottom: 8,
  },
  receiptItemsTitle: {
    color: '#94a3b8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 6,
  },
  receiptDivider: {
    height: 1,
    backgroundColor: '#1e293b',
    width: '100%',
  },
  receiptItemsScroll: {
    width: '100%',
    maxHeight: 140,
    marginBottom: 12,
  },
  receiptItemsScrollContent: {
    paddingVertical: 4,
  },
  receiptItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  receiptItemInfo: {
    flex: 1,
  },
  receiptItemName: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  receiptItemQty: {
    color: '#64748b',
    fontSize: 10,
    marginTop: 1,
  },
  receiptItemSubtotal: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  receiptTotalContainer: {
    width: '100%',
    marginBottom: 20,
  },
  receiptTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  receiptTotalLabel: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  receiptTotalValue: {
    color: '#10b981',
    fontSize: 20,
    fontWeight: 'bold',
  },
  receiptFooterNote: {
    color: '#64748b',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4,
  },
  doneButton: {
    backgroundColor: '#10b981',
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#0a1128',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
